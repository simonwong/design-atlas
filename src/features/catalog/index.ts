// Public surface of the catalog feature: the typed registry of component
// libraries, skill packs and inspiration sources, their pictures, filters and
// UI. Star counts are passed in by routes as nodes.

export type { DeliveryModel, LibraryKind } from "./constants";
export { CaptureThumbnail } from "./components/capture-picture";
export { CatalogBrowser } from "./components/catalog-browser";
export { EntryDetail, RelatedEntries } from "./components/entry-detail";
export { OutboundLink } from "./components/outbound-link";
export { ResourceCard } from "./components/resource-card";
export { SkillPicture } from "./components/skill-picture";
export { SourceRow } from "./components/source-row";
export { componentLibraries, designSkills, inspirationSources } from "./data";
export {
	catalogEntries,
	entryPath,
	getCaptures,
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
export { cardFacts, KIND_GROUPS, KIND_PLURALS } from "./lib/labels";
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
