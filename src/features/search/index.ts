// Public surface of the search feature: the command palette, its shortcuts and
// the field that opens it from a page. It imports no other feature. Routes pass
// the items in.

export { CommandPalette } from "./components/command-palette";
export { SearchField } from "./components/search-field";
export { SearchActionsProvider } from "./lib/search-actions";
export type { SearchActions } from "./lib/search-actions";
export type { SearchableItem } from "./lib/search-items";
export { useSearchHotkey } from "./lib/use-search-hotkey";
