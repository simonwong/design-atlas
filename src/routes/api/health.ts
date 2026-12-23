import { createFileRoute } from "@tanstack/react-router";

// Liveness probe for uptime monitors. It calls no external API, so a GitHub
// outage never marks the app as down.
export const Route = createFileRoute("/api/health")({
	server: {
		handlers: {
			GET: () =>
				Response.json(
					{ status: "ok" },
					{ headers: { "Cache-Control": "no-store" } }
				),
		},
	},
});
