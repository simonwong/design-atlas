import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { FacetSearch } from "../search-params";
import { CatalogBrowser } from "./catalog-browser";

function Harness({ initial }: { initial: FacetSearch }) {
	const [search, setSearch] = useState(initial);
	return (
		<CatalogBrowser
			onSearchChange={setSearch}
			renderCard={(entry) => entry.name}
			search={search}
			type="component"
		/>
	);
}

function click(name: string | RegExp) {
	const [button] = screen.getAllByRole("button", { name });
	if (!button) {
		throw new Error(`No button ${name}`);
	}
	button.focus();
	fireEvent.click(button);
}

describe(CatalogBrowser, () => {
	beforeEach(() => {
		// jsdom has no matchMedia.
		vi.stubGlobal("matchMedia", () => ({
			matches: false,
			addEventListener: () => {},
			removeEventListener: () => {},
		}));
	});

	it("moves focus to the next filter, then to the result count", () => {
		render(
			<Harness initial={{ delivery: "source,package", license: "mit" }} />
		);
		click("Remove filter Copy the source");
		expect(document.activeElement?.getAttribute("aria-label")).toBe(
			"Remove filter Install a package"
		);
		click("Remove filter MIT");
		expect(document.activeElement?.getAttribute("aria-label")).toBe(
			"Remove filter Install a package"
		);
		click("Remove filter Install a package");
		expect(document.activeElement?.textContent).toBe("16 libraries");
	});

	it("moves focus to the result count after clearing all filters", () => {
		render(<Harness initial={{ license: "mit" }} />);
		click("Clear all filters");
		expect(document.activeElement?.tagName).toBe("H2");
		expect(document.activeElement?.textContent).toBe("16 libraries");
	});

	it("keeps focus on the page when leaving an empty result", () => {
		render(<Harness initial={{ license: "mit", q: "zebra" }} />);
		click("Remove last filter");
		expect(document.activeElement?.getAttribute("aria-label")).toBe(
			"Remove filter MIT"
		);
	});

	it("keeps the chosen order when all filters are cleared", () => {
		render(<Harness initial={{ license: "mit", sort: "popular" }} />);
		click("Clear all filters");
		expect(screen.getByRole("combobox", { name: "Sort" }).textContent).toBe(
			"Most popular"
		);
	});
});
