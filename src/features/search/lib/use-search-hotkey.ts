import { useEffect } from "react";

function isTyping(target: EventTarget | null): boolean {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable ||
			target.matches("input, textarea, select, [role='textbox']"))
	);
}

// ⌘K and Ctrl+K toggle the palette from anywhere; "/" opens it unless the
// visitor is typing in a field or another dialog is open.
export function useSearchHotkey(
	setOpen: (update: (open: boolean) => boolean) => void
) {
	useEffect(() => {
		function onKeyDown(event: KeyboardEvent) {
			if (event.defaultPrevented || event.repeat) {
				return;
			}
			const withModifier = event.metaKey || event.ctrlKey;
			if (
				withModifier &&
				!event.shiftKey &&
				!event.altKey &&
				event.key.toLowerCase() === "k"
			) {
				event.preventDefault();
				setOpen((open) => !open);
				return;
			}
			if (
				event.key === "/" &&
				!withModifier &&
				!event.altKey &&
				!isTyping(event.target) &&
				!document.querySelector("[role='dialog']")
			) {
				event.preventDefault();
				setOpen(() => true);
			}
		}
		window.addEventListener("keydown", onKeyDown);
		return () => {
			window.removeEventListener("keydown", onKeyDown);
		};
	}, [setOpen]);
}
