import { createContext, use } from "react";

export interface SearchActions {
	// Opens the palette.
	open: () => void;
	// The visitor is about to open it: a chance to load it early.
	prepare: () => void;
}

const SearchActionsContext = createContext<SearchActions | null>(null);

// The root route provides the actions, because it owns the palette.
export const SearchActionsProvider = SearchActionsContext.Provider;

export function useSearchActions(): SearchActions {
	const actions = use(SearchActionsContext);
	if (!actions) {
		throw new Error("useSearchActions needs a SearchActionsProvider");
	}
	return actions;
}
