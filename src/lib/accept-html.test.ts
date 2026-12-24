// @vitest-environment node
import { describe, expect, it } from "vitest";

import { acceptHtml } from "./accept-html";

function request(accept?: string, method = "GET") {
	return new Request("https://designatlas.dev/", {
		headers: accept ? { Accept: accept } : {},
		method,
	});
}

describe(acceptHtml, () => {
	it.each(["text/markdown", "application/json", "text/markdown, text/plain"])(
		"adds a wildcard to %s",
		(accept) => {
			const result = acceptHtml(request(accept));
			expect(result.headers.get("Accept")).toBe(`${accept}, */*;q=0.1`);
			expect(result.url).toBe("https://designatlas.dev/");
		}
	);

	it.each([undefined, "*/*", "text/html,application/xhtml+xml"])(
		"leaves %s alone",
		(accept) => {
			const original = request(accept);
			expect(acceptHtml(original)).toBe(original);
		}
	);

	it("leaves other methods alone", () => {
		const original = request("application/json", "POST");
		expect(acceptHtml(original)).toBe(original);
	});
});
