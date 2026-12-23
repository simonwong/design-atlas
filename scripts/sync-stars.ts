// Refreshes the star snapshot shipped in the build (`pnpm sync:stars`). Reads
// the repositories from the catalog, asks GitHub for each one, and rewrites
// src/features/catalog/data/github-snapshot.json. Nothing is written unless
// every request succeeds. Set GITHUB_TOKEN in the shell to raise the rate limit.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { z } from "zod";

import { componentInputs } from "../src/features/catalog/data/components";
import { skillInputs } from "../src/features/catalog/data/skills";
import { githubSnapshotSchema } from "../src/features/catalog/schemas";
import type { GithubSnapshot } from "../src/features/catalog/schemas";

const SNAPSHOT_FILE = path.join(
	import.meta.dirname,
	"../src/features/catalog/data/github-snapshot.json"
);

const repoResponseSchema = z.object({
	full_name: z.string(),
	stargazers_count: z.number().int().nonnegative(),
	license: z.object({ spdx_id: z.string().nullable() }).nullable(),
	pushed_at: z.iso.datetime(),
});

async function fetchRepo(
	repo: string,
	token: string | undefined
): Promise<readonly [string, GithubSnapshot["repos"][string]]> {
	const response = await fetch(`https://api.github.com/repos/${repo}`, {
		headers: {
			Accept: "application/vnd.github+json",
			"User-Agent": "star-sync",
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		signal: AbortSignal.timeout(20_000),
	});
	if (!response.ok) {
		throw new Error(`${repo}: GitHub answered ${response.status}`);
	}
	const data = repoResponseSchema.parse(await response.json());
	if (data.full_name.toLowerCase() !== repo.toLowerCase()) {
		console.warn(`${repo} moved to ${data.full_name}; update the entry.`);
	}
	return [
		repo,
		{
			stars: data.stargazers_count,
			license: data.license?.spdx_id ?? null,
			pushedAt: data.pushed_at,
		},
	];
}

function readPrevious(): GithubSnapshot | undefined {
	try {
		return githubSnapshotSchema.parse(
			JSON.parse(readFileSync(SNAPSHOT_FILE, "utf-8"))
		);
	} catch {
		return undefined;
	}
}

async function main(): Promise<void> {
	const repos = [...componentInputs, ...skillInputs].flatMap(
		({ repo }) => repo ?? []
	);
	const token = process.env.GITHUB_TOKEN?.trim() || undefined;
	const previous = readPrevious();
	const results = await Promise.all(
		repos.map((repo) => fetchRepo(repo, token))
	);

	for (const [repo, { license, stars }] of results) {
		const before = previous?.repos[repo];
		const change = before ? stars - before.stars : 0;
		console.log(
			`${repo}: ${stars} (${change >= 0 ? "+" : ""}${change}), ${license}`
		);
		if (before && before.license !== license) {
			console.warn(
				`  license changed from ${before.license} to ${license}; check the entry.`
			);
		}
	}

	const snapshot: GithubSnapshot = githubSnapshotSchema.parse({
		fetchedAt: new Date().toISOString().slice(0, 10),
		repos: Object.fromEntries(results),
	});
	writeFileSync(SNAPSHOT_FILE, `${JSON.stringify(snapshot, null, "\t")}\n`);
	console.log(`Saved ${results.length} repositories.`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
	await main();
}
