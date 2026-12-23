// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

import { starredRepos } from "@/features/catalog";

import {
	cacheControl,
	COOLDOWN_MS,
	createGithubStars,
	FRESH_MS,
	MEMORY_TTL_MS,
	REFRESH_LOCK_MS,
	searchQueries,
	STALE_MS,
} from "./github-stars.server";
import type { EdgeCache, GithubStarsDeps } from "./github-stars.server";

const START = Date.parse("2026-12-23T12:00:00Z");
const repos = [
	{ repo: "shadcn-ui/ui", stars: 100, fetchedAt: "2026-12-22" },
	{ repo: "mui/base-ui", stars: 200, fetchedAt: "2026-12-22" },
	{ repo: "BoardUI/boardui", stars: 300, fetchedAt: "2026-12-22" },
];
const SNAPSHOT = {
	source: "snapshot",
	fetchedAt: "2026-12-22T00:00:00.000Z",
	counts: { "shadcn-ui/ui": 100, "mui/base-ui": 200, "BoardUI/boardui": 300 },
};

function memoryCache(): EdgeCache {
	const saved = new Map<string, Response>();
	return {
		match: (key) => Promise.resolve(saved.get(key)?.clone()),
		put: (key, response) => {
			saved.set(key, response);
			return Promise.resolve();
		},
	};
}

function searchResponse(counts: Record<string, number>) {
	return Response.json({
		total_count: Object.keys(counts).length,
		items: Object.entries(counts).map(([name, stars]) => ({
			full_name: name,
			stargazers_count: stars,
		})),
	});
}

// GitHub's answer, held back until the test gives it.
function pendingResponse() {
	let settle: ((response: Response) => void) | undefined;
	// oxlint-disable-next-line promise/avoid-new -- the test settles this promise itself
	const promise = new Promise<Response>((resolve) => {
		settle = resolve;
	});
	return {
		promise,
		answer: (response: Response) => {
			settle?.(response);
		},
	};
}

function setup(
	overrides: Partial<Pick<GithubStarsDeps, "cache" | "token">> = {}
) {
	const clock = { now: START };
	const background: Promise<unknown>[] = [];
	const deps = {
		repos,
		fetch: vi.fn<GithubStarsDeps["fetch"]>(),
		now: () => clock.now,
		waitUntil: vi.fn<GithubStarsDeps["waitUntil"]>((promise) => {
			background.push(promise);
		}),
		cache: undefined,
		token: (): string | undefined => "",
		...overrides,
	};
	return { clock, background, deps, getStars: createGithubStars(deps) };
}

function requestOf(deps: { fetch: GithubStarsDeps["fetch"] }, call = 0) {
	const args = vi.mocked(deps.fetch).mock.calls[call];
	return {
		url: new URL(args?.[0] ?? ""),
		init: args?.[1] ?? {},
		headers: new Headers(args?.[1].headers),
	};
}

describe(createGithubStars, () => {
	beforeEach(() => {
		vi.spyOn(console, "warn").mockReturnValue();
	});

	describe("without a token", () => {
		it("asks repository search for all repositories at once", async () => {
			const { deps, getStars } = setup();
			deps.fetch.mockResolvedValue(
				// GitHub may answer with different capitals.
				searchResponse({
					"Shadcn-UI/ui": 111,
					"boardui/BoardUI": 333,
					"x/y": 9,
				})
			);
			await expect(getStars()).resolves.toStrictEqual({
				source: "live",
				fetchedAt: new Date(START).toISOString(),
				// mui/base-ui was left out of the answer and keeps its snapshot count.
				counts: {
					"shadcn-ui/ui": 111,
					"mui/base-ui": 200,
					"BoardUI/boardui": 333,
				},
			});
			expect(deps.fetch).toHaveBeenCalledOnce();
			const { headers, url } = requestOf(deps);
			expect(url.href).toBe(
				"https://api.github.com/search/repositories?q=repo%3Ashadcn-ui%2Fui+repo%3Amui%2Fbase-ui+repo%3ABoardUI%2Fboardui&per_page=100"
			);
			expect(headers.get("User-Agent")).toBe("github-stars-worker/1.0");
			expect(headers.has("Authorization")).toBeFalsy();
		});

		it("splits the catalog into queries within GitHub's limits", () => {
			const names = starredRepos.map(({ repo }) => repo);
			const queries = searchQueries(names);
			expect(queries.length).toBeGreaterThan(1);
			for (const query of queries) {
				expect(query.length).toBeLessThanOrEqual(256);
				expect(query.split(" ").length).toBeLessThanOrEqual(8);
			}
			expect(queries.join(" ")).toBe(
				names.map((name) => `repo:${name}`).join(" ")
			);
		});
	});

	describe("with a token", () => {
		it("keeps the good part of a GraphQL answer with a missing repository", async () => {
			const { deps, getStars } = setup({ token: () => "secret" });
			deps.fetch.mockResolvedValue(
				Response.json({
					data: {
						r0: { stargazerCount: 111 },
						r1: null,
						r2: { stargazerCount: 333 },
					},
					errors: [{ type: "NOT_FOUND", path: ["r1"], message: "Not found" }],
				})
			);
			await expect(getStars()).resolves.toMatchObject({
				source: "live",
				counts: {
					"shadcn-ui/ui": 111,
					"mui/base-ui": 200,
					"BoardUI/boardui": 333,
				},
			});
			const { headers, init, url } = requestOf(deps);
			expect(url.href).toBe("https://api.github.com/graphql");
			expect(init.method).toBe("POST");
			expect(headers.get("Authorization")).toBe("Bearer secret");
			expect(JSON.parse(String(init.body)).query).toContain(
				'r1: repository(owner: "mui", name: "base-ui") { stargazerCount }'
			);
		});

		it("treats an answer without data as a failure", async () => {
			const { deps, getStars } = setup({ token: () => "secret" });
			deps.fetch.mockResolvedValue(
				Response.json({ data: null, errors: [{ type: "RATE_LIMITED" }] })
			);
			await expect(getStars()).resolves.toStrictEqual(SNAPSHOT);
		});
	});

	describe("when GitHub fails", () => {
		it.each([
			["403", () => Promise.resolve(new Response("", { status: 403 }))],
			["429", () => Promise.resolve(new Response("", { status: 429 }))],
			["bad JSON", () => Promise.resolve(Response.json({ items: "no" }))],
			["network", () => Promise.reject(new Error("offline"))],
		])(
			"serves the snapshot and waits before retrying (%s)",
			async (_name, answer) => {
				const { clock, deps, getStars } = setup({ cache: memoryCache() });
				deps.fetch.mockImplementation(answer);
				await expect(getStars()).resolves.toStrictEqual(SNAPSHOT);
				await expect(getStars()).resolves.toStrictEqual(SNAPSHOT);
				clock.now += COOLDOWN_MS - 1;
				await getStars();
				expect(deps.fetch).toHaveBeenCalledOnce();

				clock.now += 1;
				deps.fetch.mockResolvedValue(searchResponse({ "mui/base-ui": 222 }));
				await expect(getStars()).resolves.toMatchObject({
					source: "live",
					counts: { "mui/base-ui": 222 },
				});
				expect(deps.fetch).toHaveBeenCalledTimes(2);
			}
		);

		it("prefers day-old counts from memory to the snapshot", async () => {
			const { clock, deps, getStars } = setup();
			deps.fetch.mockResolvedValueOnce(searchResponse({ "mui/base-ui": 222 }));
			await getStars();
			clock.now += STALE_MS + 1;
			deps.fetch.mockRejectedValue(new Error("offline"));
			await expect(getStars()).resolves.toMatchObject({
				source: "live",
				counts: { "mui/base-ui": 222 },
			});
			expect(deps.fetch).toHaveBeenCalledTimes(2);
		});

		it("tells browsers to ask again soon", () => {
			expect(cacheControl({ source: "snapshot" })).toBe("public, max-age=300");
			expect(cacheControl({ source: "live" })).toContain("max-age=600");
		});
	});

	describe("concurrent requests", () => {
		it("asks GitHub once while the cache is cold", async () => {
			const { deps, getStars } = setup({ cache: memoryCache() });
			const github = pendingResponse();
			deps.fetch.mockReturnValue(github.promise);
			const first = getStars();
			await vi.waitFor(() => {
				expect(deps.fetch).toHaveBeenCalledOnce();
			});
			// The others do not wait for the first one.
			await expect(
				Promise.all([getStars(), getStars(), getStars()])
			).resolves.toStrictEqual([SNAPSHOT, SNAPSHOT, SNAPSHOT]);
			github.answer(searchResponse({ "mui/base-ui": 222 }));
			await expect(first).resolves.toMatchObject({
				counts: { "mui/base-ui": 222 },
			});
			await expect(getStars()).resolves.toMatchObject({ source: "live" });
			expect(deps.fetch).toHaveBeenCalledOnce();
		});

		it("recovers when a refresh was cut off", async () => {
			const { clock, deps, getStars } = setup();
			// The runtime stopped this request: it never settles.
			deps.fetch.mockReturnValueOnce(pendingResponse().promise);
			void getStars();
			await vi.waitFor(() => {
				expect(deps.fetch).toHaveBeenCalledOnce();
			});
			clock.now += REFRESH_LOCK_MS - 1;
			await expect(getStars()).resolves.toStrictEqual(SNAPSHOT);
			expect(deps.fetch).toHaveBeenCalledOnce();

			clock.now += 1;
			deps.fetch.mockResolvedValue(searchResponse({ "mui/base-ui": 222 }));
			await expect(getStars()).resolves.toMatchObject({
				source: "live",
				counts: { "mui/base-ui": 222 },
			});
		});
	});

	describe("caching", () => {
		it("answers from memory, then from the edge cache while fresh", async () => {
			const cache = memoryCache();
			const match = vi.spyOn(cache, "match");
			const { clock, deps, getStars } = setup({ cache });
			deps.fetch.mockResolvedValue(searchResponse({ "mui/base-ui": 222 }));
			const first = await getStars();
			await getStars();
			expect(match).toHaveBeenCalledOnce();

			clock.now += MEMORY_TTL_MS;
			await expect(getStars()).resolves.toStrictEqual(first);
			expect(match).toHaveBeenCalledTimes(2);
			expect(deps.fetch).toHaveBeenCalledOnce();
		});

		it("shares the edge cache with a new isolate", async () => {
			const cache = memoryCache();
			const first = setup({ cache });
			first.deps.fetch.mockResolvedValue(
				searchResponse({ "mui/base-ui": 222 })
			);
			await first.getStars();
			const second = setup({ cache });
			await expect(second.getStars()).resolves.toMatchObject({
				counts: { "mui/base-ui": 222 },
			});
			expect(second.deps.fetch).not.toHaveBeenCalled();
		});

		it.each([
			["with", true],
			["without", false],
		])(
			"serves a stale copy and refreshes behind it, %s an edge cache",
			async (_name, hasCache) => {
				const { background, clock, deps, getStars } = setup({
					cache: hasCache ? memoryCache() : undefined,
				});
				deps.fetch.mockResolvedValueOnce(
					searchResponse({ "mui/base-ui": 222 })
				);
				await getStars();

				clock.now += FRESH_MS;
				deps.fetch.mockResolvedValueOnce(
					searchResponse({ "mui/base-ui": 223 })
				);
				await expect(getStars()).resolves.toMatchObject({
					counts: { "mui/base-ui": 222 },
				});
				expect(deps.waitUntil).toHaveBeenCalledOnce();
				await Promise.all(background);
				await expect(getStars()).resolves.toMatchObject({
					counts: { "mui/base-ui": 223 },
				});
				expect(deps.fetch).toHaveBeenCalledTimes(2);
			}
		);

		it("does not serve a copy older than a day", async () => {
			const { clock, deps, getStars } = setup({ cache: memoryCache() });
			deps.fetch.mockResolvedValueOnce(searchResponse({ "mui/base-ui": 222 }));
			await getStars();
			clock.now += STALE_MS;
			deps.fetch.mockResolvedValueOnce(searchResponse({ "mui/base-ui": 230 }));
			await expect(getStars()).resolves.toMatchObject({
				counts: { "mui/base-ui": 230 },
			});
		});

		it("survives a broken edge cache", async () => {
			const { deps, getStars } = setup({
				cache: {
					match: () => Promise.reject(new Error("no cache")),
					put: () => Promise.reject(new Error("no cache")),
				},
			});
			deps.fetch.mockResolvedValue(searchResponse({ "mui/base-ui": 222 }));
			await expect(getStars()).resolves.toMatchObject({ source: "live" });
		});
	});
});
