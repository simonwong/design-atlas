import { createFileRoute } from "@tanstack/react-router";

import {
	cacheControl,
	getGithubStars,
} from "@/features/github-stars/server/github-stars.server";

// Star counts of the catalog's repositories. Always 200: when GitHub is
// unavailable the body holds the build snapshot.
export const Route = createFileRoute("/api/github-stars")({
	server: {
		handlers: {
			GET: async () => {
				const stars = await getGithubStars();
				return Response.json(stars, {
					headers: { "Cache-Control": cacheControl(stars) },
				});
			},
		},
	},
});
