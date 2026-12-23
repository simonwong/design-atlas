import { z } from "zod";

import { guidelineSchema } from "../schemas";
import type { Guideline } from "../schemas";
import { appleHumanInterface } from "./apple-human-interface";
import { materialDesign3 } from "./material-design-3";
import { precisionDarkSystem } from "./precision-dark-system";
import { swissEditorialAtlas } from "./swiss-editorial-atlas";
import { webInterfaceGuidelines } from "./web-interface-guidelines";

// In ID order.
const inputs = [
	appleHumanInterface,
	webInterfaceGuidelines,
	materialDesign3,
	precisionDarkSystem,
	swissEditorialAtlas,
];

// Parsed where the server loads it, so a bad value fails the build, and again in
// guidelines.test.ts. The browser gets the same literals and skips Zod.
export const guidelines: readonly Guideline[] = import.meta.env.SSR
	? z.array(guidelineSchema).parse(inputs)
	: inputs;
