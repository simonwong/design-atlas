import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { copyText } from "@/lib/copy-text";

import { CommandPalette, useSearchHotkey } from ".";
import type { SearchableItem } from ".";
import { searchItems } from "./lib/search-items";

vi.mock(import("@/lib/copy-text"), () => ({
	copyText: vi.fn<typeof copyText>(() => Promise.resolve(true)),
}));

const items: SearchableItem[] = [
	{
		href: "/library/alpha",
		group: "Components",
		title: "Alpha UI",
		description: "Buttons and fields.",
		keywords: ["MIT", "MCP server"],
		installCommand: "npx alpha init",
	},
	{
		href: "/library/beta",
		group: "Components",
		title: "Beta Kit",
		description: "Works with Alpha UI.",
		keywords: ["MIT + Commons Clause", "CLI"],
	},
	{
		href: "/guidelines/gamma",
		group: "Guidelines",
		title: "Gamma Rules",
		description: "Pick one.",
		keywords: [],
	},
];

function titles(query: string) {
	return searchItems(items, query).flatMap((section) =>
		section.items.map(({ title }) => title)
	);
}

describe(searchItems, () => {
	it("lists everything by group without a query", () => {
		expect(searchItems(items, " ").map(({ group }) => group)).toStrictEqual([
			"Components",
			"Guidelines",
		]);
		expect(titles("")).toHaveLength(3);
	});

	it("matches title, license, tags and description", () => {
		expect(titles("mcp")).toStrictEqual(["Alpha UI"]);
		expect(titles("commons")).toStrictEqual(["Beta Kit"]);
		expect(titles("alpha")[0]).toBe("Alpha UI");
		expect(titles("alpha")).toContain("Beta Kit");
	});

	it("needs every word", () => {
		expect(titles("beta mcp")).toStrictEqual([]);
	});

	it("puts the group with the best match first", () => {
		expect(searchItems(items, "gamma")[0]?.group).toBe("Guidelines");
	});
});

function Harness() {
	const [open, setOpen] = useState(false);
	useSearchHotkey(setOpen);
	return (
		<>
			<input aria-label="Other field" />
			<CommandPalette items={items} onOpenChange={setOpen} open={open} />
		</>
	);
}

async function renderPalette() {
	const rootRoute = createRootRoute({ component: Harness });
	const routeTree = rootRoute.addChildren([
		createRoute({ getParentRoute: () => rootRoute, path: "/library/$slug" }),
		createRoute({ getParentRoute: () => rootRoute, path: "/guidelines/$slug" }),
	]);
	const router = createRouter({
		history: createMemoryHistory({ initialEntries: ["/"] }),
		routeTree,
	});
	render(<RouterProvider router={router as never} />);
	const field = await screen.findByLabelText("Other field");
	return { field, router };
}

async function openPalette() {
	const result = await renderPalette();
	fireEvent.keyDown(document.body, { key: "k", metaKey: true });
	return { ...result, combobox: await screen.findByRole("combobox") };
}

function activeOption() {
	return screen.getByRole("option", { selected: true }).textContent;
}

describe(CommandPalette, () => {
	beforeEach(() => {
		// jsdom has no scrollIntoView.
		Object.defineProperty(Element.prototype, "scrollIntoView", {
			configurable: true,
			value: () => {},
		});
		vi.mocked(copyText).mockClear();
	});

	it.each([
		{ key: "k", metaKey: true },
		{ key: "k", ctrlKey: true },
		{ key: "/" },
	])("opens with %o", async (init) => {
		await renderPalette();
		expect(screen.queryByRole("combobox")).toBeNull();
		fireEvent.keyDown(document.body, init);
		await expect(screen.findByRole("combobox")).resolves.toBeDefined();
	});

	it("leaves / alone while typing in a field", async () => {
		const { field } = await renderPalette();
		fireEvent.keyDown(field, { key: "/" });
		expect(screen.queryByRole("combobox")).toBeNull();
	});

	it("moves with the arrows and wraps around", async () => {
		const { combobox } = await openPalette();
		expect(activeOption()).toContain("Alpha UI");
		fireEvent.keyDown(combobox, { key: "ArrowUp" });
		expect(activeOption()).toContain("Gamma Rules");
		fireEvent.keyDown(combobox, { key: "ArrowDown" });
		fireEvent.keyDown(combobox, { key: "ArrowDown" });
		expect(activeOption()).toContain("Beta Kit");
		expect(combobox.getAttribute("aria-activedescendant")).toBe(
			screen.getByRole("option", { selected: true }).id
		);
	});

	it("opens the active result with Enter and closes", async () => {
		const { combobox, router } = await openPalette();
		fireEvent.change(combobox, { target: { value: "beta" } });
		fireEvent.keyDown(combobox, { key: "Enter" });
		await waitFor(() => {
			expect(router.state.location.pathname).toBe("/library/beta");
		});
		await waitFor(() => {
			expect(screen.queryByRole("combobox")).toBeNull();
		});
	});

	it("copies the install command with a modifier and Enter", async () => {
		const { combobox, router } = await openPalette();
		fireEvent.keyDown(combobox, { key: "Enter", ctrlKey: true });
		await waitFor(() => {
			expect(screen.getByRole("status").textContent).toBe(
				"Copied the Alpha UI install command"
			);
		});
		fireEvent.keyDown(combobox, { key: "ArrowDown" });
		fireEvent.keyDown(combobox, { key: "Enter", metaKey: true });
		await waitFor(() => {
			expect(screen.getByRole("status").textContent).toBe(
				"Beta Kit has no install command"
			);
		});
		expect(copyText).toHaveBeenCalledExactlyOnceWith("npx alpha init");
		expect(router.state.location.pathname).toBe("/");
	});

	it("announces the number of results, also when there are none", async () => {
		const { combobox } = await openPalette();
		const status = screen.getByRole("status");
		expect(status.textContent).toBe("3 results");
		fireEvent.change(combobox, { target: { value: "commons" } });
		expect(status.textContent).toBe("1 result");
		fireEvent.change(combobox, { target: { value: "zebra" } });
		expect(status.textContent).toBe("0 results");
		// The same element throughout, or screen readers would miss the change.
		expect(status.isConnected).toBeTruthy();
	});

	it("keeps the scrolling list out of the tab order", async () => {
		await openPalette();
		expect(screen.getByRole("listbox").tabIndex).toBe(-1);
	});

	it("closes with Escape and says when nothing matches", async () => {
		const { combobox } = await openPalette();
		fireEvent.change(combobox, { target: { value: "zebra" } });
		expect(
			screen.getByText(/Nothing matches/u).closest("[role='listbox']")
		).toBeNull();
		fireEvent.keyDown(combobox, { key: "Escape" });
		await waitFor(() => {
			expect(screen.queryByRole("combobox")).toBeNull();
		});
	});
});
