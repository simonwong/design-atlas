import { site } from "./site";

// The page follows the system until a visitor picks the other theme with the
// button in the header. Picking the system's own theme again removes the choice,
// so there is no third state to explain.
const STORAGE_KEY = "theme";
const CHANGE_EVENT = "atlas:theme";

// Runs in <head> before the first paint and stays there to apply every later
// change: the button, the system, and another tab. Without storage a choice
// lasts until the page is reloaded.
export const themeScript = `(() => {
	const root = document.documentElement;
	const system = matchMedia("(prefers-color-scheme: dark)");
	const colors = ${JSON.stringify(site.themeColors)};
	let choice;
	const read = () => {
		try {
			choice = localStorage.getItem("${STORAGE_KEY}");
		} catch {}
	};
	const apply = () => {
		const chosen = choice === "light" || choice === "dark";
		const dark = chosen ? choice === "dark" : system.matches;
		root.classList.add("theme-changing");
		root.classList.toggle("dark", dark);
		let bar = document.querySelector("meta[data-theme-color]");
		if (chosen && !bar) {
			bar = document.createElement("meta");
			bar.name = "theme-color";
			bar.dataset.themeColor = "";
			document.head.prepend(bar);
		}
		if (chosen) bar.content = colors[choice];
		else bar?.remove();
		getComputedStyle(root).color;
		requestAnimationFrame(() => root.classList.remove("theme-changing"));
	};
	read();
	apply();
	system.addEventListener("change", apply);
	addEventListener("storage", () => {
		read();
		apply();
	});
	addEventListener("${CHANGE_EVENT}", ({ detail }) => {
		choice = detail;
		apply();
	});
})()`;

export function toggleTheme(): void {
	const next = document.documentElement.classList.contains("dark")
		? "light"
		: "dark";
	const system = window.matchMedia("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
	const choice = next === system ? null : next;
	try {
		if (choice) {
			localStorage.setItem(STORAGE_KEY, choice);
		} else {
			localStorage.removeItem(STORAGE_KEY);
		}
	} catch {
		// Storage is blocked. The event below still changes this page.
	}
	window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: choice }));
}
