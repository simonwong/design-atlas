import { z } from "zod";

import {
	capturesSchema,
	componentLibrarySchema,
	designSkillSchema,
	githubSnapshotSchema,
	inspirationSourceSchema,
	shareImagesSchema,
	skillCopySchema,
	skillFilesSchema,
} from "../schemas";
import type {
	Captures,
	ComponentLibrary,
	DesignSkill,
	GithubSnapshot,
	InspirationSource,
	ShareImages,
	SkillCopy,
	SkillFiles,
} from "../schemas";
import capturesJson from "./captures.json";
import { componentInputs } from "./components";
import githubSnapshotJson from "./github-snapshot.json";
import { inspirationInputs } from "./inspiration";
import shareImagesJson from "./share-images.json";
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
export const shareImages: ShareImages = import.meta.env.SSR
	? shareImagesSchema.parse(shareImagesJson)
	: shareImagesJson;
export const skillFiles: SkillFiles = import.meta.env.SSR
	? skillFilesSchema.parse(skillFilesJson)
	: skillFilesJson;
export const skillCopy: SkillCopy = import.meta.env.SSR
	? skillCopySchema.parse(skillCopyJson)
	: skillCopyJson;

// Newest first. The files hold them in the order they were added, so a new entry
// goes at the end there.
function latestFirst<Entry>(entries: readonly Entry[]): readonly Entry[] {
	// oxlint-disable-next-line unicorn/no-array-reverse -- reverses a copy; toReversed is not in our lib target
	return [...entries].reverse();
}

export const componentLibraries: readonly ComponentLibrary[] = latestFirst(
	import.meta.env.SSR
		? z.array(componentLibrarySchema).parse(componentInputs)
		: componentInputs
);
export const designSkills: readonly DesignSkill[] = latestFirst(
	import.meta.env.SSR
		? z.array(designSkillSchema).parse(skillInputs)
		: skillInputs
);
export const inspirationSources: readonly InspirationSource[] = latestFirst(
	import.meta.env.SSR
		? z.array(inspirationSourceSchema).parse(inspirationInputs)
		: inspirationInputs
);
