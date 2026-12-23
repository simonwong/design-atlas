// Star counts for the repositories in the catalog. The list comes from the
// registry, never from a request, so this cannot be used as a GitHub proxy.
//
// Layer 0: the snapshot in the build, always available.
// Layer 1: memory for 5 minutes, then the edge cache. A copy younger than an
//          hour is served as is; up to a day old it is served while a refresh
//          runs in the background.
// Layer 2: GitHub, through GraphQL with a token or repository search without.
//          One request per isolate asks at a time. After a failure nobody asks
//          again for 5 minutes.
import { z } from "zod";

import { starredRepos } from "@/features/catalog";
import { waitUntil } from "@/lib/cloudflare.server";
import { getServerEnv } from "@/lib/env.server";
import { absoluteUrl } from "@/lib/seo";

import { githubStarsSchema } from "../schemas";
import type { GithubStars, StarCounts } from "../schemas";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const MEMORY_TTL_MS = 5 * MINUTE;
export const FRESH_MS = HOUR;
export const STALE_MS = 24 * HOUR;
export const COOLDOWN_MS = 5 * MINUTE;
// Longer than a refresh can take, so it only runs out when one was cut off.
export const REFRESH_LOCK_MS = MINUTE / 2;
const UPSTREAM_TIMEOUT_MS = 6000;

// Repository search rejects queries over 256 characters.
const SEARCH_MAX_REPOS = 8;
const SEARCH_MAX_QUERY = 256;
const GRAPHQL_MAX_REPOS = 50;

const USER_AGENT = "github-stars-worker/1.0";
const CACHE_KEY = absoluteUrl("/__cache/github-stars/v1");

export interface StarredRepo {
	repo: string;
	stars: number;
	fetchedAt: string;
}

// The part of the Cache API used here.
export interface EdgeCache {
	match: (key: string) => Promise<Response | undefined>;
	put: (key: string, response: Response) => Promise<void>;
}

export interface GithubStarsDeps {
	repos: readonly StarredRepo[];
	fetch: (url: string, init: RequestInit) => Promise<Response>;
	now: () => number;
	waitUntil: (promise: Promise<unknown>) => void;
	// Absent in Node.
	cache: EdgeCache | undefined;
	token: () => string | undefined;
}

function chunk<T>(items: readonly T[], size: number): T[][] {
	const chunks: T[][] = [];
	for (let start = 0; start < items.length; start += size) {
		chunks.push(items.slice(start, start + size));
	}
	return chunks;
}

// "repo:a/b repo:c/d" queries within both search limits.
export function searchQueries(repos: readonly string[]): string[] {
	const queries: string[][] = [];
	for (const repo of repos) {
		const term = `repo:${repo}`;
		const current = queries.at(-1);
		if (
			current &&
			current.length < SEARCH_MAX_REPOS &&
			[...current, term].join(" ").length <= SEARCH_MAX_QUERY
		) {
			current.push(term);
		} else {
			queries.push([term]);
		}
	}
	return queries.map((terms) => terms.join(" "));
}

const searchResponseSchema = z.object({
	items: z.array(
		z.object({
			full_name: z.string(),
			stargazers_count: z.number().int().nonnegative(),
		})
	),
});

const graphqlRepoSchema = z
	.object({ stargazerCount: z.number().int().nonnegative() })
	.nullable()
	.optional();

const graphqlResponseSchema = z.object({
	// Null when the whole query failed, e.g. RATE_LIMITED. A single missing
	// repository only makes its own alias null and adds an entry to `errors`.
	data: z.record(z.string(), graphqlRepoSchema),
});

type RequestJson = (url: string, init?: RequestInit) => Promise<unknown>;

async function searchCounts(
	repos: readonly string[],
	requestJson: RequestJson
): Promise<StarCounts> {
	const byName = new Map(repos.map((repo) => [repo.toLowerCase(), repo]));
	const responses = await Promise.all(
		searchQueries(repos).map((query) => {
			const params = new URLSearchParams({ q: query, per_page: "100" });
			return requestJson(
				`https://api.github.com/search/repositories?${params}`
			);
		})
	);
	const counts: StarCounts = {};
	for (const response of responses) {
		for (const item of searchResponseSchema.parse(response).items) {
			const repo = byName.get(item.full_name.toLowerCase());
			if (repo) {
				counts[repo] = item.stargazers_count;
			}
		}
	}
	return counts;
}

function graphqlQuery(repos: readonly string[]): string {
	const fields = repos.map((repo, index) => {
		const [owner, name] = repo.split("/");
		return `r${index}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { stargazerCount }`;
	});
	return `query { ${fields.join(" ")} }`;
}

async function graphqlCounts(
	repos: readonly string[],
	requestJson: RequestJson
): Promise<StarCounts> {
	const groups = chunk(repos, GRAPHQL_MAX_REPOS);
	const responses = await Promise.all(
		groups.map((group) =>
			requestJson("https://api.github.com/graphql", {
				method: "POST",
				body: JSON.stringify({ query: graphqlQuery(group) }),
			})
		)
	);
	const counts: StarCounts = {};
	for (const [groupIndex, response] of responses.entries()) {
		const { data } = graphqlResponseSchema.parse(response);
		for (const [index, repo] of (groups[groupIndex] ?? []).entries()) {
			const count = data[`r${index}`]?.stargazerCount;
			if (count !== undefined) {
				counts[repo] = count;
			}
		}
	}
	return counts;
}

export function createGithubStars(deps: GithubStarsDeps) {
	const repos = deps.repos.map(({ repo }) => repo);
	const snapshotCounts: StarCounts = Object.fromEntries(
		deps.repos.map(({ repo, stars }) => [repo, stars])
	);
	const snapshot: GithubStars = {
		source: "snapshot",
		fetchedAt: new Date(deps.repos[0]?.fetchedAt ?? 0).toISOString(),
		counts: snapshotCounts,
	};

	let memory: { stars: GithubStars; readAt: number } | undefined;
	let coolUntil = 0;
	// A time, not a shared promise: a Worker request may not await I/O started by
	// another request. It runs out by itself, because a request the runtime stops
	// never reaches `finally`, and a flag would then block refreshes for good.
	let refreshingUntil = 0;

	function ageOf(stars: GithubStars): number {
		return deps.now() - Date.parse(stars.fetchedAt);
	}

	function remember(stars: GithubStars): GithubStars {
		memory = { stars, readAt: deps.now() };
		return stars;
	}

	async function readCache(): Promise<GithubStars | undefined> {
		try {
			const response = await deps.cache?.match(CACHE_KEY);
			if (!response) {
				return undefined;
			}
			const saved = githubStarsSchema.parse(await response.json());
			// The catalog may have gained a repository since this was saved.
			return { ...saved, counts: { ...snapshotCounts, ...saved.counts } };
		} catch {
			return undefined;
		}
	}

	async function writeCache(stars: GithubStars): Promise<void> {
		try {
			await deps.cache?.put(
				CACHE_KEY,
				Response.json(stars, {
					headers: { "Cache-Control": `public, max-age=${STALE_MS / 1000}` },
				})
			);
		} catch (error) {
			console.warn("github-stars: cache write failed", error);
		}
	}

	async function requestJson(url: string, init: RequestInit = {}) {
		const token = deps.token();
		const response = await deps.fetch(url, {
			...init,
			headers: {
				Accept: "application/vnd.github+json",
				"User-Agent": USER_AGENT,
				...(token ? { Authorization: `Bearer ${token}` } : {}),
			},
			signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
		});
		if (!response.ok) {
			throw new Error(`GitHub answered ${response.status}`);
		}
		return await response.json();
	}

	// Undefined while cooling down, while another request refreshes, or when
	// GitHub fails.
	async function refresh(): Promise<GithubStars | undefined> {
		if (deps.now() < Math.max(coolUntil, refreshingUntil)) {
			return undefined;
		}
		refreshingUntil = deps.now() + REFRESH_LOCK_MS;
		try {
			const counts = deps.token()
				? await graphqlCounts(repos, requestJson)
				: await searchCounts(repos, requestJson);
			if (Object.keys(counts).length === 0) {
				throw new Error("GitHub returned no known repository");
			}
			// Repositories GitHub left out keep their last known count.
			const known = memory?.stars.counts ?? snapshotCounts;
			const stars = remember({
				source: "live",
				fetchedAt: new Date(deps.now()).toISOString(),
				counts: { ...known, ...counts },
			});
			await writeCache(stars);
			return stars;
		} catch (error) {
			coolUntil = deps.now() + COOLDOWN_MS;
			console.warn("github-stars: refresh failed", error);
			return undefined;
		} finally {
			refreshingUntil = 0;
		}
	}

	return async function getGithubStars(): Promise<GithubStars> {
		if (memory && deps.now() - memory.readAt < MEMORY_TTL_MS) {
			return memory.stars;
		}
		const saved = (await readCache()) ?? memory?.stars;
		if (saved && ageOf(saved) < STALE_MS) {
			remember(saved);
			if (ageOf(saved) >= FRESH_MS && deps.now() >= refreshingUntil) {
				deps.waitUntil(refresh());
			}
			return saved;
		}
		// Day-old counts from this isolate are still newer than the build.
		return (await refresh()) ?? memory?.stars ?? snapshot;
	};
}

function edgeCache(): EdgeCache | undefined {
	return typeof caches === "undefined"
		? undefined
		: (caches as unknown as { default?: EdgeCache }).default;
}

export const getGithubStars = createGithubStars({
	repos: starredRepos,
	fetch: (url, init) => fetch(url, init),
	now: () => Date.now(),
	waitUntil,
	cache: edgeCache(),
	token: () => getServerEnv().GITHUB_TOKEN,
});

// Counts from GitHub can be reused for longer than the snapshot fallback, which
// should give way soon after GitHub recovers.
export function cacheControl({ source }: Pick<GithubStars, "source">): string {
	return source === "live"
		? "public, max-age=600, stale-while-revalidate=3600"
		: "public, max-age=300";
}
