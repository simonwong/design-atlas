import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { formatStarsCompact } from "../lib/format-stars";
import { StarCount } from "./star-count";

function renderCount(variant: "compact" | "full") {
	return render(
		<QueryClientProvider client={new QueryClient()}>
			<StarCount
				repo="shadcn-ui/ui"
				snapshot={131_322}
				snapshotDate="2026-12-22"
				variant={variant}
			/>
		</QueryClientProvider>
	);
}

describe(StarCount, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("shows the snapshot first, then the live count", async () => {
		vi.stubGlobal("fetch", () =>
			Promise.resolve(
				Response.json({
					source: "live",
					fetchedAt: "2026-12-23T12:00:00.000Z",
					counts: { "shadcn-ui/ui": 131_400 },
				})
			)
		);
		renderCount("full");
		expect(screen.getByText(/131,322/u)).toBeDefined();
		expect(
			screen.getByTitle("shadcn-ui/ui, counted on 2026-12-22")
		).toBeDefined();
		await expect(screen.findByText(/131,400/u)).resolves.toBeDefined();
		expect(
			screen.getByTitle("Live count from GitHub, shadcn-ui/ui")
		).toBeDefined();
	});

	it("keeps the snapshot when the endpoint fails", async () => {
		const fetch = vi.fn<() => Promise<Response>>(() =>
			Promise.resolve(new Response("", { status: 500 }))
		);
		vi.stubGlobal("fetch", fetch);
		renderCount("compact");
		await vi.waitFor(() => {
			expect(fetch).toHaveBeenCalledOnce();
		});
		expect(screen.getByText(/131\.3k/u)).toBeDefined();
	});

	it.each([
		[0, "0"],
		[999, "999"],
		[1000, "1.0k"],
		[131_322, "131.3k"],
		[999_949, "999.9k"],
		[999_950, "1.0m"],
		[1_284_000, "1.3m"],
	])("shortens %i to %s", (count, text) => {
		expect(formatStarsCompact(count)).toBe(text);
	});
});
