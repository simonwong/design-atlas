import { createFileRoute } from "@tanstack/react-router";

import {
	designMdFileName,
	getGuideline,
	toDesignMd,
} from "@/features/guidelines";

// The raw file behind "Download .md", for coding agents and curl. The trailing
// underscore in the file name keeps it out of the page route.
export const Route = createFileRoute("/guidelines/$slug_/DESIGN.md")({
	server: {
		handlers: {
			GET: ({ params }) => {
				const guideline = getGuideline(params.slug);
				if (!guideline) {
					return new Response("No guideline has this address.\n", {
						status: 404,
						headers: { "Content-Type": "text/plain; charset=utf-8" },
					});
				}
				return new Response(toDesignMd(guideline), {
					headers: {
						"Content-Type": "text/markdown; charset=utf-8",
						"Content-Disposition": `inline; filename="${designMdFileName(guideline)}"`,
						"Cache-Control": "public, max-age=3600",
						// The guideline page is the one to show in search results.
						"X-Robots-Tag": "noindex",
					},
				});
			},
		},
	},
});
