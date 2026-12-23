import { createFileRoute, notFound } from "@tanstack/react-router";

import { missingSeo } from "./-components/entry-seo";

// Every address no other route matches. Without this route the 404 page would
// inherit the head of the home page, which search engines may index.
export const Route = createFileRoute("/$")({
	loader: () => {
		throw notFound();
	},
	head: ({ params }) => missingSeo(`/${params._splat ?? ""}`),
});
