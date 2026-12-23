import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoadError } from "./load-error";
import { OnDemand, preload } from "./on-demand";

function Palette({ label }: { label: string }) {
	return <p>{label}</p>;
}

type Load = () => Promise<{ default: typeof Palette }>;

function renderOnDemand(load: Load) {
	return render(
		<>
			<p>The page</p>
			<OnDemand
				load={load}
				renderError={(retry) => (
					<LoadError
						onClose={vi.fn<() => void>()}
						onRetry={retry}
						subject="Search"
					/>
				)}
				viewProps={{ label: "The palette" }}
			/>
		</>
	);
}

describe(OnDemand, () => {
	beforeEach(() => {
		// React reports what the boundary caught.
		vi.spyOn(console, "error").mockReturnValue();
	});

	it("keeps the page when the chunk fails, and loads it again on retry", async () => {
		const load = vi
			.fn<Load>()
			.mockRejectedValueOnce(new Error("404"))
			.mockResolvedValue({ default: Palette });
		renderOnDemand(load);
		const alert = await screen.findByRole("alert");
		expect(alert.textContent).toContain("Search did not load");
		expect(screen.getByText("The page")).toBeDefined();

		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		await expect(screen.findByText("The palette")).resolves.toBeDefined();
		expect(load).toHaveBeenCalledTimes(2);
		expect(screen.queryByRole("alert")).toBeNull();
	});

	it("ignores a failed preload", async () => {
		await expect(
			preload(() => Promise.reject(new Error("offline")))
		).resolves.toBeUndefined();
	});
});
