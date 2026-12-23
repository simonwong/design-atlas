import { useEffect, useEffectEvent } from "react";

// Calls `onMatch` when the window starts to match the query, and on mount when
// it already does. Overlays that exist on one side of a breakpoint close with
// it: hidden by CSS alone, they would keep the page locked.
export function useMediaMatch(query: string, onMatch: () => void) {
	const handleMatch = useEffectEvent(onMatch);
	useEffect(() => {
		const media = window.matchMedia(query);
		function check() {
			if (media.matches) {
				handleMatch();
			}
		}
		check();
		media.addEventListener("change", check);
		return () => {
			media.removeEventListener("change", check);
		};
	}, [query]);
}
