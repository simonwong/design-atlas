// Closed value lists of the catalog. They live apart from `schemas.ts` so the
// browser can use them without loading Zod.

// What kind of library it is. One library can be of two kinds.
export const libraryKinds = [
	"full-set",
	"unstyled",
	"animated",
	"css-transitions",
] as const;
// How the code gets into a project.
export const deliveryModels = ["source", "package"] as const;
export const primitiveBases = [
	"radix-ui",
	"base-ui",
	"react-aria",
	"ui-sdk",
] as const;
export const licenseKinds = [
	"mit",
	"apache-2.0",
	"commons-clause",
	"source-available",
] as const;
export const pricingModels = ["free", "freemium"] as const;
export const skillUseCases = [
	"art-direction",
	"motion",
	"diagrams",
	"foundations",
] as const;
export const inspirationFormats = [
	"app-flows",
	"websites",
	"motion",
	"branding",
	"cta-sections",
	"sound",
] as const;

export type LibraryKind = (typeof libraryKinds)[number];
export type DeliveryModel = (typeof deliveryModels)[number];
export type PrimitiveBase = (typeof primitiveBases)[number];
