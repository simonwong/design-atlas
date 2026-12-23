import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { guidelines } from "../data";
import { toDtcgJson } from "../lib/exports";
import { GuidelineExports } from "./guideline-exports";
import { GuidelineSheet } from "./guideline-sheet";

const cases = guidelines.map((guideline) => ({ ...guideline, guideline }));

describe("guideline sheet", () => {
	it.each(cases)("$id shows all eight modules", ({ guideline }) => {
		render(<GuidelineSheet guideline={guideline} />);
		expect(
			screen
				.getAllByRole("heading", { level: 3 })
				.map(({ textContent }) => textContent)
		).toStrictEqual([
			"Color and contrast",
			"Typography",
			"Spacing",
			"Radius and elevation",
			"Buttons",
			"Form controls",
			"Navigation",
			"Motion",
		]);
		const sheet = screen.getByRole("region", {
			name: `${guideline.name} live sheet`,
		});
		expect(sheet.style.getPropertyValue("--primary")).toBe(
			guideline.tokens.colors.primary.hex
		);
	});

	it.each(cases)("$id moves the active navigation item", ({ guideline }) => {
		render(<GuidelineSheet guideline={guideline} />);
		const [first, second] = screen
			.getAllByRole("button")
			.filter((button) => button.hasAttribute("aria-pressed"));
		expect(first?.getAttribute("aria-pressed")).toBe("true");
		if (second) {
			fireEvent.click(second);
		}
		expect(first?.getAttribute("aria-pressed")).toBe("false");
		expect(second?.getAttribute("aria-pressed")).toBe("true");
	});

	it("ties the form error to its field", () => {
		const [guideline] = guidelines;
		if (guideline) {
			render(<GuidelineSheet guideline={guideline} />);
		}
		const field = screen.getByLabelText("Email");
		const errorId = field.getAttribute("aria-describedby") ?? "";
		expect(field.getAttribute("aria-invalid")).toBe("true");
		expect(document.querySelector(`[id="${errorId}"]`)?.textContent).toMatch(
			/studio\.com/u
		);
	});
});

describe("guideline exports", () => {
	it("switches formats and offers a copy button for each", () => {
		const [guideline] = guidelines;
		if (!guideline) {
			throw new Error("No guidelines");
		}
		render(<GuidelineExports guideline={guideline} />);
		expect(
			screen.getAllByRole("tab").map(({ textContent }) => textContent)
		).toStrictEqual(["DESIGN.md", "CSS Variables", "Tailwind v4", "DTCG JSON"]);
		fireEvent.click(screen.getByRole("tab", { name: "DTCG JSON" }));
		const panel = within(screen.getByRole("tabpanel"));
		expect(panel.getByRole("button", { name: "Copy DTCG JSON" })).toBeTruthy();
		expect(
			screen.getByRole("tabpanel").querySelector("code")?.textContent
		).toBe(toDtcgJson(guideline));
	});
});
