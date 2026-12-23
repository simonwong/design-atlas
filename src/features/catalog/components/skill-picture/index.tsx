import type { ComponentType } from "react";

import type { DesignSkill } from "../../schemas";
import { DiagramSampler } from "./diagram-sampler";
import { EasingStrobe } from "./easing-strobe";
import { PaletteWall } from "./palette-wall";
import { StylePosters } from "./style-posters";

// A skill pack is text, so there is nothing to take a screenshot of. Each pack
// gets a drawing made from what its files contain.
const pictures: Partial<Record<string, ComponentType>> = {
	"ui-ux-pro-max": PaletteWall,
	"emilkowalski-skills": EasingStrobe,
	"taste-skill": StylePosters,
	"diagram-design": DiagramSampler,
};

// The caption on the detail page says what the drawing shows.
export const SKILL_PICTURE_CAPTIONS: Partial<Record<string, string>> = {
	"ui-ux-pro-max":
		"16 of the 194 palettes in its database, each with the product type it is for.",
	"emilkowalski-skills":
		"The three easing curves its skills tell an agent to use, in equal steps of time.",
	"taste-skill":
		"The ten style directions its main skill picks from, one poster each.",
	"diagram-design": "12 of the 54 types of diagrams it can draw.",
};

export function hasSkillPicture(slug: string): boolean {
	return slug in pictures && slug in SKILL_PICTURE_CAPTIONS;
}

export function SkillPicture({ entry }: { entry: DesignSkill }) {
	const Picture = pictures[entry.slug];
	return Picture ? <Picture /> : null;
}
