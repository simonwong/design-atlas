import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { securityHeaders } from "./security-headers";

const staticHeaders = readFileSync(
	path.join(import.meta.dirname, "../../public/_headers"),
	"utf-8"
);

describe("security headers", () => {
	it("are the same for static files as for the Worker", () => {
		const [, everyPath = ""] =
			/^\/\*\n(?<rules>(?:[ \t]+.+\n?)+)/mu.exec(staticHeaders) ?? [];
		const rules = everyPath
			.trim()
			.split("\n")
			.map((line) => line.trim());
		expect(rules).toStrictEqual(
			Object.entries(securityHeaders).map(
				([name, value]) => `${name}: ${value}`
			)
		);
	});

	it.each(["captures", "share"])("let browsers keep %s for a day", (folder) => {
		expect(staticHeaders).toMatch(
			new RegExp(
				String.raw`^/${folder}/\*\n[ \t]+Cache-Control: public, max-age=86400, stale-while-revalidate=604800$`,
				"mu"
			)
		);
	});

	it("let browsers keep hashed assets for a year", () => {
		expect(staticHeaders).toMatch(
			/^\/assets\/\*\n[ \t]+Cache-Control: public, max-age=31536000, immutable$/mu
		);
	});
});
