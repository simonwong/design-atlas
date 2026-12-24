import { z } from "zod";

import { guidelineSchema } from "../schemas";
import type { Guideline } from "../schemas";
import { appleHumanInterface } from "./apple-human-interface";
import { materialDesign3 } from "./material-design-3";
import { webInterfaceGuidelines } from "./web-interface-guidelines";

// In ID order. G-04 and G-05 were two styles of our own and are retired.
const inputs = [appleHumanInterface, webInterfaceGuidelines, materialDesign3];

// Parsed where the server loads it, so a bad value fails the build, and again in
// guidelines.test.ts. The browser gets the same literals and skips Zod.
export const guidelines: readonly Guideline[] = import.meta.env.SSR
	? z.array(guidelineSchema).parse(inputs)
	: inputs;
