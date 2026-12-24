import handler, { createServerEntry } from "@tanstack/react-start/server-entry";

import { acceptHtml } from "@/lib/accept-html";

// Entry of the Worker, set in cloudflare.config.ts.
export default createServerEntry({
	fetch: (request) => handler.fetch(acceptHtml(request)),
});
