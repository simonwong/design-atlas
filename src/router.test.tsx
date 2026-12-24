// @vitest-environment node
import {
	createRequestHandler,
	defaultRenderHandler,
} from "@tanstack/react-router/ssr/server";
import { describe, expect, it, vi } from "vitest";

import { getRouter } from "@/router";

// Vitest gives stylesheet URLs as an empty string, which React warns about.
vi.mock(import("./styles.css?url"), () => ({ default: "/styles.css" }));

async function serverHtml(path: string) {
	const render = createRequestHandler({
		createRouter: getRouter,
		request: new Request(`http://localhost${path}`),
	});
	const response = await render(defaultRenderHandler);
	return response.text();
}

// When a component throws on the server, React sends an empty boundary with
// status 200 and the browser fills it in. Only the HTML shows the failure. These
// pages read the star counts through TanStack Query, whose router integration
// has to match the router version.
describe("server rendering", () => {
	it.each([
		["/", "Radix Primitives"],
		["/components", "Radix Primitives"],
		["/skills", "Taste Skill"],
		["/library/radix-primitives", "Radix Primitives"],
		["/guidelines", "Human Interface Guidelines"],
	])("%s has its content in the server HTML", async (path, text) => {
		const html = await serverHtml(path);
		const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));

		expect(main).toContain(text);
		expect(main).not.toContain("<!--$!-->");
	});
});
