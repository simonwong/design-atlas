import { z } from "zod";

import {
	capturesSchema,
	componentLibrarySchema,
	designSkillSchema,
	githubSnapshotSchema,
	inspirationSourceSchema,
	skillCopySchema,
	skillFilesSchema,
} from "../schemas";
import type {
	Captures,
	ComponentLibrary,
	DesignSkill,
	GithubSnapshot,
	InspirationSource,
	SkillCopy,
	SkillFiles,
} from "../schemas";
import capturesJson from "./captures.json";
import { componentInputs } from "./components";
import githubSnapshotJson from "./github-snapshot.json";
import { inspirationInputs } from "./inspiration";
import skillCopyJson from "./skill-copy.json";
import skillFilesJson from "./skill-files.json";
import { skillInputs } from "./skills";

// Parsed where the server loads it, so a bad entry fails the build, and again in
// catalog.test.ts. The browser gets the same literals and skips Zod.
export const githubSnapshot: GithubSnapshot = import.meta.env.SSR
	? githubSnapshotSchema.parse(githubSnapshotJson)
	: githubSnapshotJson;
export const captures: Captures = import.meta.env.SSR
	? capturesSchema.parse(capturesJson)
	: capturesJson;
export const skillFiles: SkillFiles = import.meta.env.SSR
	? skillFilesSchema.parse(skillFilesJson)
	: skillFilesJson;
export const skillCopy: SkillCopy = import.meta.env.SSR
	? skillCopySchema.parse(skillCopyJson)
	: skillCopyJson;

// Lists show the most starred first. The order comes from the snapshot, so a
// live count never moves a card. An entry without a repository goes last.
function byStars<T extends { repo?: string }>(entries: readonly T[]): T[] {
	const starsOf = ({ repo }: T) =>
		repo ? (githubSnapshot.repos[repo]?.stars ?? 0) : -1;
	// oxlint-disable-next-line unicorn/no-array-sort -- sorts a copy; toSorted is not in our lib target
	return [...entries].sort((a, b) => starsOf(b) - starsOf(a));
}

export const componentLibraries: readonly ComponentLibrary[] = byStars(
	import.meta.env.SSR
		? z.array(componentLibrarySchema).parse(componentInputs)
		: componentInputs
);
export const designSkills: readonly DesignSkill[] = byStars(
	import.meta.env.SSR
		? z.array(designSkillSchema).parse(skillInputs)
		: skillInputs
);
export const inspirationSources: readonly InspirationSource[] = import.meta.env
	.SSR
	? z.array(inspirationSourceSchema).parse(inspirationInputs)
	: inspirationInputs;
