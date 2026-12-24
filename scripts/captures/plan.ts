// What scripts/captures/run.ts photographs. The first capture of a library is
// the picture on its card, so it shows what sets that library apart: its own
// components, framed without the site's navigation.
//
// `region` and `anchor` are page positions in CSS pixels on the day the capture
// was planned. The script looks the anchor text up again and moves the region
// with it. To plan a new one, run with CAPTURE_DEBUG=1 and copy the position it
// prints for the anchor.
export interface PlannedCapture {
	slug: string;
	// File name, unique within the library.
	name: string;
	// What the picture shows, for its caption.
	title: string;
	url: string;
	// Tall enough to hold the region without scrolling.
	viewport: { width: number; height: number };
	// 4:3; the height follows from the width.
	region: { x: number; y: number; width: number };
	anchor: { text: string; x: number; y: number };
	// Every capture is taken twice, for the light and the dark theme of the atlas.
	// Most sites follow the system. This runs in the page of one that does not, for
	// the theme it does not open in.
	switchTo?: { light: string } | { dark: string };
	// For scroll-driven pages only; everything else is captured unscrolled.
	scroll?: number;
	// Time for entrance animations and images, in milliseconds.
	wait?: number;
	// Runs in the page before the picture, e.g. to open a menu.
	prepare?: string;
	localStorage?: Record<string, string>;
	// Also record a clip of this length. The pointer visits the spots in turn,
	// given as fractions of the region, and presses there with `click`.
	motion?: { ms: number; pointer?: [number, number][]; click?: boolean };
}

// Presses the first element that matches, with the events a real pointer sends.
function press(selector: string): string {
	return `{
	const target = document.querySelector(${JSON.stringify(selector)});
	const init = { bubbles: true, button: 0, pointerType: "mouse" };
	target.focus();
	for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) {
		target.dispatchEvent(new PointerEvent(type, init));
	}
	target.click();
}`;
}

// beUI opens dark whatever the system says; the first item of its menu is light.
const BEUI_LIGHT = `(async () => {
	${press('[aria-label="Theme"]')}
	await new Promise((resolve) => setTimeout(resolve, 600));
	${press("[role=menuitemradio]")}
})()`;

export const plan: readonly PlannedCapture[] = [
	{
		slug: "shadcn-ui",
		name: "components",
		title: "Cards built from its components",
		url: "https://ui.shadcn.com",
		viewport: { width: 1280, height: 1700 },
		region: { x: 20, y: 430, width: 1240 },
		anchor: { text: "Button", x: 44, y: 459 },
	},
	{
		slug: "shadcn-ui",
		name: "dashboard",
		title: "Dashboard block",
		url: "https://ui.shadcn.com/blocks",
		viewport: { width: 1280, height: 1700 },
		region: { x: 40, y: 560, width: 1200 },
		anchor: { text: "A dashboard with sidebar", x: 214, y: 565 },
		wait: 7000,
	},
	{
		slug: "react-bits",
		name: "backgrounds",
		title: "Animated backgrounds",
		url: "https://reactbits.dev/c/backgrounds",
		viewport: { width: 1280, height: 1300 },
		region: { x: 312, y: 180, width: 944 },
		anchor: { text: "Heatwave", x: 332, y: 390 },
		switchTo: { light: press('[aria-label="Switch to light mode"]') },
		motion: { ms: 5000, pointer: [[0.5, 0.52]] },
	},
	{
		slug: "react-bits",
		name: "text",
		title: "Text animations",
		url: "https://reactbits.dev/c/text-animations",
		viewport: { width: 1280, height: 1300 },
		region: { x: 312, y: 180, width: 944 },
		anchor: { text: "ASCII Text", x: 332, y: 390 },
		switchTo: { light: press('[aria-label="Switch to light mode"]') },
	},
	{
		slug: "cult-ui",
		name: "components",
		title: "Chart, phone, display and watch components",
		url: "https://www.cult-ui.com",
		viewport: { width: 1280, height: 2300 },
		region: { x: 458, y: 1250, width: 736 },
		anchor: { text: "Analytics Chart", x: 473, y: 1482 },
		wait: 5000,
	},
	{
		slug: "beui",
		name: "components",
		title: "Animated components",
		url: "https://beui.dev",
		viewport: { width: 1280, height: 1700 },
		region: { x: 80, y: 617, width: 1120 },
		anchor: { text: "A stock index, day by day", x: 101, y: 665 },
		switchTo: { light: BEUI_LIGHT },
		wait: 4000,
		motion: {
			ms: 5000,
			pointer: [
				[0.16, 0.55],
				[0.5, 0.2],
				[0.75, 0.2],
				[0.95, 0.25],
			],
		},
	},
	{
		slug: "beui",
		name: "motion",
		title: "Bookshelf, dropdown menu and before and after slider",
		url: "https://beui.dev/components/motion",
		viewport: { width: 1280, height: 1700 },
		region: { x: 300, y: 610, width: 670 },
		anchor: { text: "Bookshelf", x: 320, y: 855 },
		switchTo: { light: BEUI_LIGHT },
		wait: 4000,
	},
	{
		slug: "obsidian-ui",
		name: "components",
		title: "Dashboard and effects from the component gallery",
		url: "https://www.obsidianui.dev/components",
		viewport: { width: 1280, height: 2600 },
		region: { x: 40, y: 983, width: 1200 },
		anchor: { text: "PR Dashboard", x: 107, y: 1024 },
		wait: 5000,
	},
	{
		slug: "boardui",
		name: "components",
		title: "Context menu, color picker, combobox and calendars",
		url: "https://www.boardui.com/components",
		viewport: { width: 1280, height: 4000 },
		region: { x: 323, y: 3045, width: 940 },
		anchor: { text: "Context Menu", x: 345, y: 3269 },
		wait: 5000,
		switchTo: { dark: press('[aria-label="Use dark mode"]') },
	},
	{
		slug: "boardui",
		name: "templates",
		title: "Dashboard templates, part of Pro",
		url: "https://www.boardui.com/templates",
		viewport: { width: 1280, height: 1700 },
		region: { x: 10, y: 420, width: 1260 },
		anchor: { text: "Home Dashboard", x: 32, y: 687 },
		wait: 5000,
		switchTo: { dark: press('[aria-label="Use dark mode"]') },
	},
	{
		slug: "bencho",
		name: "blocks",
		title: "Budget chart, huddle and traffic blocks",
		url: "https://bencho.dev",
		viewport: { width: 1280, height: 2600 },
		region: { x: 10, y: 790, width: 840 },
		anchor: { text: "Budget", x: 79, y: 865 },
		wait: 5000,
		motion: {
			ms: 6000,
			pointer: [
				[0.4, 0.135],
				[0.79, 0.735],
				[0.34, 0.135],
				[0.86, 0.735],
			],
			click: true,
		},
	},
	{
		slug: "bencho",
		name: "cards",
		title: "Traffic chart, context meter and photo stack",
		url: "https://bencho.dev",
		viewport: { width: 1280, height: 2600 },
		region: { x: 430, y: 1240, width: 840 },
		anchor: { text: "Traffic", x: 506, y: 1247 },
		wait: 5000,
	},
	{
		slug: "transitions-dev",
		name: "library",
		title: "Card, number, text and menu transitions",
		url: "https://transitions.dev/library.html",
		viewport: { width: 1280, height: 1700 },
		region: { x: 15, y: 250, width: 830 },
		anchor: { text: "Card resize", x: 40, y: 537 },
		motion: {
			ms: 5000,
			pointer: [
				[0.25, 0.37],
				[0.75, 0.37],
				[0.25, 0.95],
				[0.75, 0.65],
				[0.25, 0.37],
				[0.75, 0.65],
			],
			click: true,
		},
	},
	{
		slug: "transitions-dev",
		name: "states",
		title: "Card stack and error state transitions",
		url: "https://transitions.dev/library.html",
		viewport: { width: 1280, height: 2600 },
		region: { x: 430, y: 1690, width: 830 },
		anchor: { text: "Card stack hover", x: 459, y: 1977 },
	},
	{
		slug: "heroui",
		name: "components",
		title: "Calendar and color picker",
		url: "https://heroui.com",
		viewport: { width: 1280, height: 3200 },
		region: { x: 64, y: 1053, width: 609 },
		anchor: { text: "120+", x: 590, y: 1303 },
		wait: 5000,
	},
	{
		slug: "heroui",
		name: "mail",
		title: "Mail app built with it",
		url: "https://heroui.com",
		viewport: { width: 1280, height: 3200 },
		region: { x: 64, y: 2003, width: 934 },
		anchor: { text: "Inbox", x: 141, y: 2126 },
		wait: 5000,
	},
	{
		slug: "ant-design",
		name: "components",
		title: "Form controls, buttons and feedback",
		url: "https://ant.design/",
		viewport: { width: 1280, height: 2600 },
		region: { x: 15, y: 975, width: 900 },
		anchor: { text: "#1677FF", x: 69, y: 1058 },
		wait: 6000,
	},
	{
		slug: "ant-design",
		name: "dashboard",
		title: "Dashboard with its components",
		url: "https://ant.design/",
		viewport: { width: 1280, height: 2600 },
		region: { x: 15, y: 975, width: 1000 },
		anchor: { text: "Revenue", x: 249, y: 1153 },
		wait: 6000,
		prepare: press(
			"[role=tab]:nth-of-type(2), .ant-segmented-item:nth-of-type(2)"
		),
	},
	{
		slug: "rare-ui",
		name: "display",
		title: "Display components",
		url: "https://www.rareui.com/components",
		viewport: { width: 1280, height: 4000 },
		region: { x: 80, y: 1120, width: 1120 },
		anchor: { text: "Folder component", x: 109, y: 1396 },
		switchTo: { light: press('[aria-label="Toggle theme"]') },
		wait: 4000,
		motion: {
			ms: 6000,
			pointer: [
				[0.16, 0.15],
				[0.5, 0.15],
				[0.83, 0.15],
				[0.5, 0.5],
			],
		},
	},
	{
		slug: "rare-ui",
		name: "ai",
		title: "AI interface components",
		url: "https://www.rareui.com/components",
		viewport: { width: 1280, height: 4000 },
		region: { x: 80, y: 2500, width: 1120 },
		anchor: { text: "Fluid Orb", x: 109, y: 2782 },
		switchTo: { light: press('[aria-label="Toggle theme"]') },
		wait: 4000,
	},
	{
		slug: "radix-primitives",
		name: "components",
		title: "Dialog and dropdown menu",
		url: "https://www.radix-ui.com/primitives",
		viewport: { width: 1280, height: 1300 },
		region: { x: 72, y: 447, width: 740 },
		anchor: { text: "Edit Profile", x: 144, y: 524 },
	},
	{
		slug: "radix-primitives",
		name: "dropdown",
		title: "What the dropdown menu handles for you",
		url: "https://www.radix-ui.com/primitives",
		viewport: { width: 1280, height: 3700 },
		region: { x: 60, y: 2480, width: 1160 },
		anchor: { text: "Full keyboard navigation", x: 411, y: 2526 },
	},
	{
		slug: "react-aria",
		name: "table",
		title: "Table with sorting, selection and row menus",
		url: "https://react-aria.adobe.com/",
		viewport: { width: 1280, height: 1700 },
		region: { x: 215, y: 600, width: 850 },
		anchor: { text: "Agapanthus", x: 489, y: 829 },
		wait: 5000,
	},
	{
		slug: "react-aria",
		name: "board",
		title: "Board with drag and drop",
		url: "https://react-aria.adobe.com/",
		viewport: { width: 1280, height: 4200 },
		region: { x: 130, y: 2940, width: 660 },
		anchor: { text: "UI Button Alignment Issue", x: 170, y: 3057 },
		wait: 5000,
	},
	{
		slug: "base-ui",
		name: "navigation-menu",
		title: "Navigation menu demo",
		url: "https://base-ui.com/react/components/navigation-menu",
		viewport: { width: 1280, height: 960 },
		region: { x: 400, y: 224, width: 430 },
		anchor: { text: "Handbook", x: 673, y: 263 },
		prepare: press("main nav button"),
	},
	{
		slug: "base-ui",
		name: "menubar",
		title: "Menubar demo",
		url: "https://base-ui.com/react/components/menubar",
		viewport: { width: 1280, height: 960 },
		region: { x: 480, y: 235, width: 440 },
		anchor: { text: "Export", x: 611, y: 400 },
		prepare: press("main [role=menuitem]"),
	},
	{
		slug: "base-ui",
		name: "combobox",
		title: "Combobox demo",
		url: "https://base-ui.com/react/components/combobox",
		viewport: { width: 1280, height: 960 },
		region: { x: 490, y: 240, width: 440 },
		anchor: { text: "Choose a fruit", x: 600, y: 251 },
		prepare: press("main input"),
	},
	{
		slug: "animate-ui",
		name: "primitives",
		title: "Animated primitives",
		url: "https://animate-ui.com",
		viewport: { width: 1280, height: 960 },
		region: { x: 177, y: 2900, width: 920 },
		anchor: { text: "Airplane Mode", x: 256, y: 2974 },
		scroll: 2700,
		motion: { ms: 6000 },
	},
	{
		slug: "gelatin-ui",
		name: "showcase",
		title: "Showcase components, most of them part of Pro",
		url: "https://gelatinui.com/showcase",
		viewport: { width: 1280, height: 3000 },
		region: { x: 20, y: 1240, width: 1240 },
		anchor: { text: "Dice Roll", x: 459, y: 2072 },
		wait: 9000,
		motion: {
			ms: 6000,
			pointer: [
				[0.1, 0.2],
				[0.21, 0.17],
				[0.5, 0.81],
				[0.16, 0.65],
				[0.86, 0.95],
			],
			click: true,
		},
	},
	{
		slug: "gelatin-ui",
		name: "dashboard",
		title: "Dashboard block, part of Pro",
		url: "https://gelatinui.com/blocks/dashboard-01",
		viewport: { width: 1280, height: 1300 },
		region: { x: 313, y: 290, width: 926 },
		anchor: { text: "Playground", x: 316, y: 255 },
		wait: 8000,
	},
];
