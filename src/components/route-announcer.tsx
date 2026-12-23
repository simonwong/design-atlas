import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { focusMainContent } from "@/lib/main-content";

// After a client-side navigation to another path: moves focus to the page body
// and reads out the new title, as a full page load would. Changes of search
// params, e.g. filters, leave focus alone.
export function RouteAnnouncer() {
	const router = useRouter();
	const [title, setTitle] = useState("");

	useEffect(
		() =>
			router.subscribe("onRendered", ({ fromLocation, toLocation }) => {
				if (!fromLocation || fromLocation.pathname === toLocation.pathname) {
					return;
				}
				if (!toLocation.hash) {
					focusMainContent();
				}
				setTitle(document.title);
			}),
		[router]
	);

	return (
		<output aria-live="polite" className="sr-only">
			{title}
		</output>
	);
}
