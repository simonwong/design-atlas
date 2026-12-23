// The page body in src/routes/__root.tsx: target of the skip link and of focus
// after a client-side navigation.
export const MAIN_CONTENT_ID = "main-content";

// Dialogs call this themselves instead of returning the element from
// `finalFocus`: Base UI would focus the first link inside it.
export function focusMainContent() {
	document
		.querySelector<HTMLElement>(`#${MAIN_CONTENT_ID}`)
		// The router restores the scroll position itself.
		?.focus({ preventScroll: true });
}
