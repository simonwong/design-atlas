// Public surface of the catalog feature: the typed registry of component
// libraries, skill packs and inspiration sources, their pictures, filters and
// UI. Star counts are passed in by routes as nodes.

export type { DeliveryModel, LibraryKind } from "./constants";
export { CatalogBrowser } from "./components/catalog-browser";
export { EntryDetail, RelatedEntries } from "./components/entry-detail";
export { EntryThumbnail } from "./components/entry-picture";
export { OutboundLink } from "./components/outbound-link";
export { ResourceCard } from "./components/resource-card";
export { componentLibraries, designSkills, inspirationSources } from "./data";
export {
	catalogEntries,
	entryPath,
	getCatalogSitemapEntries,
	getComponentLibrary,
	getDesignSkill,
	getEntry,
	getInspirationSource,
	getRepoSnapshot,
	librariesOfKind,
	starredRepos,
} from "./lib/entries";
export type { RepoSnapshot } from "./lib/entries";
export { sectionSeo } from "./lib/facets";
export { cardFacts, KIND_GROUPS, KIND_LABELS } from "./lib/labels";
export { packSkillCount, packSkillGroups } from "./lib/pack-skills";
export type {
	CatalogEntry,
	ComponentLibrary,
	DesignSkill,
	EntryType,
	InspirationSource,
} from "./schemas";
export {
	componentSearchSchema,
	inspirationSearchSchema,
	skillSearchSchema,
} from "./search-params";
export type { FacetSearch } from "./search-params";
