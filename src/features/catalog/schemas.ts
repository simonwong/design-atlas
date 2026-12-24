import { z } from "zod";

import {
	deliveryModels,
	inspirationFormats,
	libraryKinds,
	licenseKinds,
	pricingModels,
	primitiveBases,
	skillUseCases,
} from "./constants";

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u);

export const repoSchema = z.string().regex(/^[\w.-]+\/[\w.-]+$/u, "owner/repo");

const licenseSchema = z.object({
	kind: z.enum(licenseKinds),
	// Short name for cards, e.g. "MIT + Commons Clause". Versions go in the note.
	label: z.string().min(1),
	url: z.url(),
	// What the license leaves out or restricts, in plain words.
	note: z.string().min(1).optional(),
});

const pricingSchema = z.object({
	// "freemium": a useful free part next to a paid one.
	model: z.enum(pricingModels),
	label: z.string().min(1),
});

const aiReadinessSchema = z.object({
	// Installs through `npx shadcn add`.
	shadcnCli: z.boolean(),
	// How an agent reaches it over MCP; null when there is no server.
	mcp: z.string().min(1).nullable(),
	llmsTxt: z.url().nullable(),
	skillInstallCmd: z.string().min(1).optional(),
	// An agent skill without a public install command, e.g. one sold with a paid
	// tier. Set `skillInstallCmd` instead when there is a command to copy.
	skill: z.string().min(1).nullable().optional(),
});

const baseShape = {
	slug: slugSchema,
	name: z.string().min(1),
	tagline: z.string().min(1).max(95),
	summary: z.string().min(120).max(320),
	verdict: z.string().min(90).max(260),
	// Short enough for the narrow column next to the picture.
	bestFor: z.array(z.string().min(1).max(80)).min(2).max(3),
	notIdealFor: z.array(z.string().min(1).max(80)).min(2).max(3),
	homepageUrl: z.url(),
	// The upstream source the facts were read from.
	sourceUrl: z.url(),
	aiReadiness: aiReadinessSchema,
	pricing: pricingSchema,
	// Referral program the upstream runs. `referralUrl` is set only while
	// DesignAtlas has its own code: the link then goes there, marked
	// rel="sponsored". The disclosure is shown next to the link either way.
	affiliate: z
		.object({
			program: z.string().min(1),
			url: z.url(),
			referralUrl: z.url().optional(),
			disclosure: z.string().min(1),
		})
		.optional(),
	// Extra search terms.
	tags: z.array(z.string().min(1)).min(3),
	// Day the facts were last compared with the source.
	checkedAt: z.iso.date(),
	seoTitle: z.string().min(25).max(60),
	seoDescription: z.string().min(110).max(160),
};

export const componentLibrarySchema = z.object({
	...baseShape,
	type: z.literal("component"),
	id: z.string().regex(/^C-\d{3}$/u),
	// Left out when the source is not in a public repository.
	repo: repoSchema.optional(),
	kinds: z.array(z.enum(libraryKinds)).min(1),
	delivery: z.enum(deliveryModels),
	frameworks: z.array(z.enum(["React", "React Native", "Vue", "HTML"])).min(1),
	styling: z
		.array(
			z.enum(["Tailwind CSS", "Plain CSS", "CSS-in-JS", "Bring your own CSS"])
		)
		.min(1),
	// Unstyled libraries it is built on; empty when it uses none.
	primitiveBase: z.array(z.enum(primitiveBases)),
	installCommand: z.string().min(1),
	// What the command brings in, e.g. "one component, here SplitText".
	installNote: z.string().min(1).max(45),
	componentCountLabel: z.string().min(1),
	license: licenseSchema,
	// Upstream pages that back the three facts people choose by.
	evidence: z.object({
		delivery: z.url(),
		styling: z.url(),
		base: z.url(),
	}),
});

export const designSkillSchema = z.object({
	...baseShape,
	type: z.literal("skill"),
	id: z.string().regex(/^S-\d{3}$/u),
	repo: repoSchema,
	useCases: z.array(z.enum(skillUseCases)).min(1),
	focus: z.string().min(1).max(40),
	installCommand: z.string().min(1),
	// Upstream page that documents the command.
	installUrl: z.url(),
	license: licenseSchema,
});

export const inspirationSourceSchema = z.object({
	...baseShape,
	type: z.literal("inspiration"),
	id: z.string().regex(/^I-\d{3}$/u),
	formats: z.array(z.enum(inspirationFormats)).min(1),
	scopeLabel: z.string().min(1),
});

export const catalogEntrySchema = z.discriminatedUnion("type", [
	componentLibrarySchema,
	designSkillSchema,
	inspirationSourceSchema,
]);

export type ComponentLibraryInput = z.input<typeof componentLibrarySchema>;
export type DesignSkillInput = z.input<typeof designSkillSchema>;
export type InspirationSourceInput = z.input<typeof inspirationSourceSchema>;

export type ComponentLibrary = z.infer<typeof componentLibrarySchema>;
export type DesignSkill = z.infer<typeof designSkillSchema>;
export type InspirationSource = z.infer<typeof inspirationSourceSchema>;
export type CatalogEntry = z.infer<typeof catalogEntrySchema>;
export type EntryType = CatalogEntry["type"];

// data/github-snapshot.json, written by scripts/sync-stars.ts.
export const githubSnapshotSchema = z.object({
	fetchedAt: z.iso.date(),
	repos: z.record(
		repoSchema,
		z.object({
			stars: z.number().int().nonnegative(),
			// SPDX ID GitHub detects; "NOASSERTION" for custom terms.
			license: z.string().nullable(),
			pushedAt: z.iso.datetime(),
		})
	),
});

export type GithubSnapshot = z.infer<typeof githubSnapshotSchema>;

// data/skill-files.json, written by scripts/sync-skills.ts: every SKILL.md of
// each pack's repository at one commit, copies left out.
export const skillFilesSchema = z.record(
	repoSchema,
	z.object({
		commit: z.string().regex(/^[0-9a-f]{40}$/u),
		fetchedAt: z.iso.date(),
		skills: z
			.array(
				z.object({
					name: z.string().min(1),
					path: z.string().endsWith("SKILL.md"),
					// Path of the skill whose folder holds this one.
					parent: z.string().nullable(),
					blob: z.string().regex(/^[0-9a-f]{40}$/u),
				})
			)
			.min(1),
	})
);

export type SkillFiles = z.infer<typeof skillFilesSchema>;

// data/skill-copy.json, written by hand, by repository and path. `blob` is the
// version of SKILL.md the text was written from.
export const skillCopySchema = z.record(
	z.string(),
	z.object({
		does: z.string().min(1).max(110),
		when: z.string().startsWith("When ").max(120),
		blob: z.string().regex(/^[0-9a-f]{40}$/u),
	})
);

export type SkillCopy = z.infer<typeof skillCopySchema>;

// data/captures.json, written by scripts/captures/run.ts: the pictures of each
// library, by slug. The first one is the picture on its card.
export const captureSchema = z.object({
	// File name in public/captures/<slug>/, without the width. The picture of the
	// dark page is next to it, as <name>-dark.
	name: slugSchema,
	// What it shows, for the caption and the alternative text.
	title: z.string().min(1),
	sourceUrl: z.url(),
	capturedOn: z.iso.date(),
	viewport: z.object({
		width: z.number().int().positive(),
		height: z.number().int().positive(),
	}),
	// A short recording exists next to the picture.
	clip: z.boolean().optional(),
});
export const capturesSchema = z.record(slugSchema, z.array(captureSchema));

// data/share-images.json, written by scripts/captures/share.ts: the picture that
// a skill pack or an inspiration source chose for itself, by slug. The files are
// in public/share/.
export const shareImageSchema = z.object({
	// The page that names it as its Open Graph image.
	sourceUrl: z.url(),
	// False for a page without one: then it is the top of that page.
	published: z.boolean(),
	savedOn: z.iso.date(),
});
export const shareImagesSchema = z.record(slugSchema, shareImageSchema);

export type ShareImage = z.infer<typeof shareImageSchema>;
export type ShareImages = z.infer<typeof shareImagesSchema>;
export type Capture = z.infer<typeof captureSchema>;
export type Captures = z.infer<typeof capturesSchema>;
