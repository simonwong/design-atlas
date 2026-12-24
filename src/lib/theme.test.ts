import { beforeEach, describe, expect, it, vi } from "vitest";

import { site } from "./site";
import { themeScript, toggleTheme } from "./theme";

let systemIsDark = false;
let systemChanged = () => {};

function isDark(): boolean {
	return document.documentElement.classList.contains("dark");
}

function barColor(): string | undefined {
	return document.querySelector<HTMLMetaElement>("meta[data-theme-color]")
		?.content;
}

function load() {
	// oxlint-disable-next-line typescript/no-implied-eval, eslint/no-new-func -- runs the inline script as the page would
	new Function(themeScript)();
}

describe("theme", () => {
	beforeEach(() => {
		localStorage.clear();
		document.documentElement.className = "";
		document.querySelector("meta[data-theme-color]")?.remove();
		systemIsDark = false;
		vi.stubGlobal("matchMedia", () => ({
			get matches() {
				return systemIsDark;
			},
			addEventListener: (_type: string, listener: () => void) => {
				systemChanged = listener;
			},
		}));
	});

	it("follows the system, also when it changes later", () => {
		load();
		expect(isDark()).toBeFalsy();
		systemIsDark = true;
		systemChanged();
		expect(isDark()).toBeTruthy();
		expect(barColor()).toBeUndefined();
	});

	it("keeps a choice across loads and colors the browser bar with it", () => {
		load();
		toggleTheme();
		expect(isDark()).toBeTruthy();
		expect(barColor()).toBe(site.themeColors.dark);
		document.documentElement.className = "";
		load();
		expect(isDark()).toBeTruthy();
	});

	it("goes back to following the system when its theme is picked again", () => {
		load();
		toggleTheme();
		toggleTheme();
		expect(isDark()).toBeFalsy();
		expect(localStorage).toHaveLength(0);
		expect(barColor()).toBeUndefined();
	});

	it("ignores an unknown stored value", () => {
		localStorage.setItem("theme", "sepia");
		load();
		expect(isDark()).toBeFalsy();
	});
});
