// Lists every skill in the tracked skill packs (`pnpm sync:skills`). Reads the
// file tree of each repository at one commit and rewrites
// src/features/catalog/data/skill-files.json. Nothing is written unless every
// request succeeds. The descriptions in skill-copy.json are written by hand:
// the script reports the ones that are missing or older than their SKILL.md.
// Set GITHUB_TOKEN in the shell to raise the rate limit.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { z } from "zod";

import { skillInputs } from "../src/features/catalog/data/skills";
import {
	skillCopySchema,
	skillFilesSchema,
} from "../src/features/catalog/schemas";
import type { SkillFiles } from "../src/features/catalog/schemas";

const DATA_DIR = path.join(import.meta.dirname, "../src/features/catalog/data");

// Folder with the maintained copy, for a repository that ships its skills
// twice. UI/UX Pro Max generates cli/assets from .claude/skills.
const CANONICAL_ROOTS: Record<string, string> = {
	"nextlevelbuilder/ui-ux-pro-max-skill": ".claude/skills/",
};

const repoSchema = z.object({ default_branch: z.string() });
const commitSchema = z.object({ sha: z.string() });
const treeSchema = z.object({
	truncated: z.literal(false),
	tree: z.array(
		z.object({
			path: z.string(),
			mode: z.string(),
			type: z.string(),
			sha: z.string(),
		})
	),
});
const blobSchema = z.object({
	content: z.string(),
	encoding: z.literal("base64"),
});

type Skill = SkillFiles[string]["skills"][number];

async function github<T>(resource: string, schema: z.ZodType<T>): Promise<T> {
	const token = process.env.GITHUB_TOKEN;
	const response = await fetch(`https://api.github.com/repos/${resource}`, {
		headers: {
			Accept: "application/vnd.github+json",
			"User-Agent": "skill-sync",
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		signal: AbortSignal.timeout(30_000),
	});
	if (!response.ok) {
		throw new Error(`${resource}: GitHub answered ${response.status}`);
	}
	return schema.parse(await response.json());
}

// The `name` field of a SKILL.md. Every tracked file writes it on one line.
export function skillName(source: string): string {
	const frontmatter = /^---\r?\n(?<yaml>[\s\S]*?)\r?\n---/u.exec(source)?.groups
		?.yaml;
	const name = frontmatter
		? /^name:\s*["']?(?<name>[\w.-]+)["']?\s*$/mu.exec(frontmatter)?.groups
				?.name
		: undefined;
	if (!name) {
		throw new Error("no one-line `name` in the frontmatter");
	}
	return name;
}

// Path of the closest skill whose folder contains this one.
export function parentSkill(
	skillPath: string,
	paths: ReadonlySet<string>
): string | null {
	const folders = path.posix.dirname(skillPath).split("/");
	for (let depth = folders.length - 1; depth > 0; depth -= 1) {
		const candidate = `${folders.slice(0, depth).join("/")}/SKILL.md`;
		if (paths.has(candidate)) {
			return candidate;
		}
	}
	return null;
}

// Keeps one of each skill: the copy in the canonical folder, or the shortest
// path. Copies have the same content or the same name.
export function withoutCopies(
	skills: readonly Skill[],
	canonicalRoot = ""
): Skill[] {
	const kept: Skill[] = [];
	// oxlint-disable-next-line unicorn/no-array-sort -- sorts a copy; toSorted is not in our lib target
	const ranked = [...skills].sort(
		(a, b) =>
			Number(b.path.startsWith(canonicalRoot)) -
				Number(a.path.startsWith(canonicalRoot)) ||
			a.path.length - b.path.length
	);
	for (const skill of ranked) {
		if (
			!kept.some(({ name, blob }) => name === skill.name || blob === skill.blob)
		) {
			kept.push(skill);
		}
	}
	// oxlint-disable-next-line unicorn/no-array-sort -- sorts our own array; toSorted is not in our lib target
	return kept.sort((a, b) => (a.path < b.path ? -1 : 1));
}

async function readPack(repo: string): Promise<SkillFiles[string]> {
	const { default_branch: branch } = await github(repo, repoSchema);
	const { sha: commit } = await github(
		`${repo}/commits/${encodeURIComponent(branch)}`,
		commitSchema
	);
	const { tree } = await github(
		`${repo}/git/trees/${commit}?recursive=1`,
		treeSchema
	);
	const files = tree.filter(
		({ mode, path: file, type }) =>
			type === "blob" &&
			mode !== "120000" &&
			path.posix.basename(file) === "SKILL.md"
	);
	const paths = new Set(files.map((file) => file.path));
	const names = new Map(
		await Promise.all(
			[...new Set(files.map(({ sha }) => sha))].map(async (sha) => {
				const { content } = await github(
					`${repo}/git/blobs/${sha}`,
					blobSchema
				);
				return [
					sha,
					skillName(Buffer.from(content, "base64").toString("utf-8")),
				] as const;
			})
		)
	);
	return {
		commit,
		fetchedAt: new Date().toISOString().slice(0, 10),
		skills: withoutCopies(
			files.map(({ path: file, sha }) => ({
				name: names.get(sha) ?? "",
				path: file,
				parent: parentSkill(file, paths),
				blob: sha,
			})),
			CANONICAL_ROOTS[repo]
		),
	};
}

async function main() {
	const packs = await Promise.all(
		skillInputs.map(async ({ repo }) => [repo, await readPack(repo)] as const)
	);
	const files = skillFilesSchema.parse(Object.fromEntries(packs));
	writeFileSync(
		path.join(DATA_DIR, "skill-files.json"),
		`${JSON.stringify(files, null, "\t")}\n`
	);

	const copy = skillCopySchema.parse(
		JSON.parse(readFileSync(path.join(DATA_DIR, "skill-copy.json"), "utf-8"))
	);
	const current = new Set<string>();
	for (const [repo, pack] of packs) {
		console.log(`${repo}: ${pack.skills.length} skills at ${pack.commit}`);
		for (const skill of pack.skills) {
			const key = `${repo}/${skill.path}`;
			current.add(key);
			if (copy[key]?.blob !== skill.blob) {
				console.warn(
					`${copy[key] ? "Outdated" : "Missing"} description: ${key} (blob ${skill.blob})`
				);
			}
		}
	}
	for (const key of Object.keys(copy)) {
		if (!current.has(key)) {
			console.warn(`Skill is gone upstream, remove its description: ${key}`);
		}
	}
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
	await main();
}
