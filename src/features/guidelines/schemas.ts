import { z } from "zod";

import { colorRoles, navigationPatterns, typeSteps } from "./constants";

// Upper case in the data files, because the browser uses them as written.
const hexSchema = z
	.string()
	.regex(/^#[0-9A-F]{6}$/u, "Use an upper case #RRGGBB color");

const colorSchema = z.object({
	hex: hexSchema,
	// What the source system calls this color, e.g. "Surface container low".
	label: z.string().min(1),
});

const contrastPairSchema = z.object({
	label: z.string().min(1),
	foreground: z.enum(colorRoles),
	background: z.enum(colorRoles),
	// "text" must reach 4.5:1, "edge" (control borders, icons, rings) 3:1.
	use: z.enum(["text", "edge"]),
});

const typeStyleSchema = z.object({
	label: z.string().min(1),
	family: z.enum(["display", "sans", "mono"]),
	sizePx: z.number().positive(),
	lineHeightPx: z.number().positive(),
	weight: z.number().int().min(100).max(900),
	letterSpacingPx: z.number(),
	// Variable width axis, in percent.
	widthPercent: z.number().min(50).max(200).optional(),
	sample: z.string().min(1),
});

const shadowSchema = z.object({
	color: hexSchema,
	alpha: z.number().min(0).max(1),
	x: z.number(),
	y: z.number(),
	blur: z.number().nonnegative(),
	spread: z.number(),
});

const motionSchema = z.object({
	// Purpose, e.g. "state-change".
	name: z.string().regex(/^[a-z]+(?:-[a-z]+)*$/u),
	durationMs: z.number().int().positive(),
	easing: z.tuple([
		z.number().min(0).max(1),
		z.number(),
		z.number().min(0).max(1),
		z.number(),
	]),
	use: z.string().min(1),
});

export const designGuidelineTokensSchema = z.object({
	scheme: z.enum(["light", "dark"]),
	colors: z.record(z.enum(colorRoles), colorSchema),
	contrastPairs: z.array(contrastPairSchema).min(4),
	fonts: z.object({
		display: z.string().min(1),
		sans: z.string().min(1),
		mono: z.string().min(1),
	}),
	typography: z.record(z.enum(typeSteps), typeStyleSchema),
	// Multiples of the 4px base, ascending.
	spacingPx: z.array(z.number().int().multipleOf(4).positive()).min(4),
	radiusPx: z.object({
		panel: z.number().nonnegative(),
		control: z.number().nonnegative(),
		field: z.number().nonnegative(),
		badge: z.number().nonnegative(),
	}),
	elevation: z.object({
		strategy: z.enum(["hairline", "tonal", "shadow"]),
		// null: the panel is separated by its border or fill alone.
		panel: shadowSchema.nullable(),
		overlay: shadowSchema.nullable(),
	}),
	focus: z.object({
		widthPx: z.number().positive(),
		offsetPx: z.number().nonnegative(),
	}),
	controlHeightPx: z.number().positive(),
	// Only when fields differ from buttons.
	fieldHeightPx: z.number().positive().optional(),
	navigation: z.object({
		pattern: z.enum(navigationPatterns),
		items: z.array(z.string().min(1)).min(3).max(5),
		note: z.string().min(1),
	}),
	motion: z.array(motionSchema).min(2),
});

export type DesignGuidelineTokens = z.infer<typeof designGuidelineTokensSchema>;
export type MotionToken = DesignGuidelineTokens["motion"][number];
export type ShadowToken = z.infer<typeof shadowSchema>;

export const guidelineSchema = z.object({
	id: z.string().regex(/^G-\d{2}$/u),
	slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u),
	name: z.string().min(1),
	attributionNote: z.string().min(1),
	// Published source; absent for the atlas's own system.
	sourceUrl: z.url().optional(),
	// Day the values were last compared with the source.
	checkedOn: z.iso.date(),
	// Whose guidelines these are, for lists.
	origin: z.string().min(1).max(40),
	// What to build with it, for lists.
	suits: z.string().min(1).max(50),
	tagline: z.string().max(95),
	summary: z.string().min(120).max(320),
	verdict: z.string().min(90).max(260),
	bestFor: z.array(z.string().min(1).max(60)).min(2).max(3),
	notIdealFor: z.array(z.string().min(1).max(60)).min(2).max(3),
	seoTitle: z.string().min(25).max(60),
	seoDescription: z.string().min(110).max(160),
	// How surfaces, shapes and movement carry hierarchy; prose for DESIGN.md.
	rationale: z.object({
		colors: z.string().min(1),
		typography: z.string().min(1),
		layout: z.string().min(1),
		elevation: z.string().min(1),
		shapes: z.string().min(1),
		motion: z.string().min(1),
	}),
	dos: z.array(z.string().min(1)).min(3),
	donts: z.array(z.string().min(1)).min(3),
	tokens: designGuidelineTokensSchema,
});

export type Guideline = z.infer<typeof guidelineSchema>;
export type GuidelineInput = z.input<typeof guidelineSchema>;
