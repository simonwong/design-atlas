// `zod/mini` because the router validates search params in the browser.
import { catch as withFallback, z } from "zod/mini";

import {
	deliveryModels,
	inspirationFormats,
	libraryKinds,
	licenseKinds,
	pricingModels,
	primitiveBases,
	skillUseCases,
} from "./constants";

export const baseOptions = [...primitiveBases, "none"] as const;
export const agentOptions = ["shadcn-cli", "mcp", "llms-txt", "skill"] as const;
// Skill packs and inspiration sources install no components and no extra skill.
export const siteAgentOptions = [
	"mcp",
	"llms-txt",
] as const satisfies readonly (typeof agentOptions)[number][];

const ABSENT = undefined;

// One facet in the URL: comma-separated values, e.g. `?type=unstyled,motion`.
// Unknown and repeated values are dropped, and a facet left empty disappears.
// A value of the wrong type counts as absent, never as an error.
// The order is kept, so "Remove last filter" undoes the latest click.
function facetParam(allowed: readonly string[]) {
	const param = z.pipe(
		z.string(),
		z.transform((raw) => {
			const values = raw.split(",").filter((value) => allowed.includes(value));
			return [...new Set(values)].join(",") || undefined;
		})
	);
	return withFallback(z.optional(param), ABSENT);
}

// The router parses `?q=3` as a number and `?q=true` as a boolean.
const queryParam = withFallback(
	z.optional(
		z.pipe(
			z.union([z.string(), z.number(), z.boolean()]),
			z.transform((raw) => String(raw).trim().slice(0, 80) || undefined)
		)
	),
	ABSENT
);

// Without it, the latest entries come first.
const sortParam = withFallback(z.optional(z.literal("popular")), ABSENT);

export const componentSearchSchema = z.object({
	type: facetParam(libraryKinds),
	delivery: facetParam(deliveryModels),
	license: facetParam(licenseKinds),
	base: facetParam(baseOptions),
	agent: facetParam(agentOptions),
	pricing: facetParam(pricingModels),
	q: queryParam,
	sort: sortParam,
});

export const skillSearchSchema = z.object({
	use: facetParam(skillUseCases),
	agent: facetParam(siteAgentOptions),
	pricing: facetParam(pricingModels),
	q: queryParam,
	sort: sortParam,
});

export const inspirationSearchSchema = z.object({
	format: facetParam(inspirationFormats),
	agent: facetParam(siteAgentOptions),
	pricing: facetParam(pricingModels),
	q: queryParam,
});

// Any of the three, by facet key, with `q` and `sort`.
export type FacetSearch = Readonly<Record<string, string | undefined>>;
