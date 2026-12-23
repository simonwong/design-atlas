import type { DesignSkillInput } from "../schemas";

// AI design skills, S-001 to S-004. IDs and slugs are permanent. What each
// pack contains comes from skill-files.json and skill-copy.json.
export const skillInputs: readonly DesignSkillInput[] = [
	{
		type: "skill",
		id: "S-001",
		slug: "ui-ux-pro-max",
		name: "UI/UX Pro Max",
		tagline:
			"A searchable library of styles, palettes, fonts and UX rules, plus brand and slide skills.",
		summary:
			"UI/UX Pro Max gives a coding agent a local database to search before it designs: 80 styles, 194 color palettes, 74 font pairings and 141 UX guidelines. Six more skills cover brands, banners, slides, design tokens and shadcn/ui styling.",
		verdict:
			"Useful when an agent has no visual direction and needs a reasoned starting point. It suggests a style from data, so you still have to judge whether the result fits your product.",
		bestFor: [
			"Starting a design without a brand to follow",
			"Agents that should look up palettes and UX rules",
			"Banners, slides and brand assets in the same setup",
		],
		notIdealFor: [
			"Products with a finished design system",
			"Fine motion work: use a dedicated motion skill",
		],
		homepageUrl: "https://www.uupm.cc",
		repo: "nextlevelbuilder/ui-ux-pro-max-skill",
		useCases: ["foundations"],
		focus: "Styles, palettes and UX rules",
		installCommand: "npx ui-ux-pro-max-cli init --ai claude",
		installUrl:
			"https://github.com/nextlevelbuilder/ui-ux-pro-max-skill#readme",
		aiReadiness: { shadcnCli: false, mcp: null, llmsTxt: null },
		license: {
			kind: "mit",
			label: "MIT",
			url: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/HEAD/LICENSE",
		},
		pricing: {
			model: "freemium",
			label: "Free; sign-ups for the paid hosted version are paused",
		},
		tags: ["design system", "palettes", "typography", "brand", "slides"],
		sourceUrl: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
		checkedAt: "2026-12-23",
		seoTitle: "UI/UX Pro Max: All 7 Design Skills | DesignAtlas",
		seoDescription:
			"Every skill in UI/UX Pro Max explained: what each of the seven does, when to use it, how to install the pack, and who the free MIT version suits.",
	},
	{
		type: "skill",
		id: "S-002",
		slug: "emilkowalski-skills",
		name: "Emil Kowalski Skills",
		tagline:
			"Motion, gestures, interface polish and UI review, from the engineer behind Sonner.",
		summary:
			"Emil Kowalski, the design engineer behind Sonner and Vaul, wrote these 23 skills for coding agents. About half cover motion: building it, reviewing it and removing it. The rest cover layout shift, mobile details, edge cases, prototypes and picking libraries.",
		verdict:
			"The most concrete advice here on how an interface should respond, with exact curves and durations. It improves screens you already have more than it invents a visual direction.",
		bestFor: [
			"Building and reviewing web animation",
			"Polishing screens that already work",
			"Finding layout shift and edge cases",
		],
		notIdealFor: [
			"Inventing a brand or a landing page style",
			"Static pages with little interaction",
		],
		homepageUrl: "https://aiforui.dev/skills",
		repo: "emilkowalski/skills",
		useCases: ["motion"],
		focus: "Motion and interaction polish",
		installCommand: "npx skills@latest add emilkowalski/skills",
		installUrl: "https://github.com/emilkowalski/skills#readme",
		aiReadiness: {
			shadcnCli: false,
			mcp: null,
			llmsTxt: "https://aiforui.dev/llms.txt",
		},
		license: {
			kind: "mit",
			label: "MIT",
			url: "https://github.com/emilkowalski/skills/blob/HEAD/LICENSE",
		},
		pricing: { model: "free", label: "Free and open source" },
		tags: ["animation", "easing", "interaction design", "gestures", "review"],
		sourceUrl: "https://github.com/emilkowalski/skills",
		checkedAt: "2026-12-23",
		seoTitle: "Emil Kowalski Skills: All 23 Explained | DesignAtlas",
		seoDescription:
			"Every skill in Emil Kowalski's pack explained: what each of the 23 does, when to use it, a link to its source file and the command that installs them all.",
	},
	{
		type: "skill",
		id: "S-003",
		slug: "taste-skill",
		name: "Taste Skill",
		tagline:
			"Art direction and copywriting for websites and dashboards that do not look generated.",
		summary:
			"Taste Skill makes a coding agent choose an art direction before it builds a site, portfolio or dashboard, then check the result in a browser. It has two skills to install, and the main one calls on 15 more for logos, illustration, photography and page styles.",
		verdict:
			"A clear step up when an agent keeps producing the same rounded cards and gradients. Its opinions are strong, so give it your brand rules up front if you have them.",
		bestFor: [
			"Landing pages, portfolios and launch sites",
			"Redesigning a site that looks generic",
			"Website and interface copy in plain words",
		],
		notIdealFor: [
			"Work inside a fixed design system",
			"Machines without Node.js 22 and Chrome",
		],
		homepageUrl: "https://www.tasteskill.dev",
		repo: "Leonxlnx/taste-skill",
		useCases: ["art-direction"],
		focus: "Art direction and copywriting",
		installCommand: "npx skills add Leonxlnx/taste-skill",
		installUrl: "https://github.com/Leonxlnx/taste-skill#install",
		aiReadiness: {
			shadcnCli: false,
			mcp: null,
			llmsTxt: "https://www.tasteskill.dev/llms.txt",
		},
		license: {
			kind: "mit",
			label: "MIT",
			url: "https://github.com/Leonxlnx/taste-skill/blob/HEAD/LICENSE",
		},
		pricing: { model: "free", label: "Free and open source" },
		tags: ["landing pages", "art direction", "typography", "copywriting"],
		sourceUrl: "https://github.com/Leonxlnx/taste-skill",
		checkedAt: "2026-12-23",
		seoTitle: "Taste Skill: All 17 Skills Explained | DesignAtlas",
		seoDescription:
			"Every skill in Taste Skill explained: the two you install, the 15 the main skill calls on, when each one applies, the install command and who it suits.",
	},
	{
		type: "skill",
		id: "S-004",
		slug: "diagram-design",
		name: "Diagram Design",
		tagline: "One skill that draws 54 types of diagrams as HTML and SVG files.",
		summary:
			"Diagram Design is a single skill that teaches a coding agent to draw 54 types of diagrams and charts, from flowcharts to Sankey diagrams. Each one is a self-contained HTML file with inline SVG, and it can redraw Mermaid and draw.io files.",
		verdict:
			"The results look drawn for the page, which Mermaid's automatic layout rarely does. The layout is fixed once drawn, so check wide diagrams on a phone.",
		bestFor: [
			"Articles, technical documents and READMEs",
			"Redrawing Mermaid or draw.io files",
		],
		notIdealFor: [
			"Charts that update from live data",
			"People who want a drag-and-drop editor",
		],
		homepageUrl: "https://diagramdesign.dev",
		repo: "cathrynlavery/diagram-design",
		useCases: ["diagrams"],
		focus: "Diagrams and charts",
		installCommand: "npx skills add cathrynlavery/diagram-design",
		installUrl: "https://github.com/cathrynlavery/diagram-design#readme",
		aiReadiness: {
			shadcnCli: false,
			mcp: "Local server that checks, renders and exports diagrams",
			llmsTxt: null,
		},
		license: {
			kind: "mit",
			label: "MIT",
			url: "https://github.com/cathrynlavery/diagram-design/blob/HEAD/LICENSE",
		},
		pricing: { model: "free", label: "Free and open source" },
		tags: ["diagrams", "charts", "SVG", "documentation", "Mermaid"],
		sourceUrl: "https://github.com/cathrynlavery/diagram-design",
		checkedAt: "2026-12-23",
		seoTitle: "Diagram Design: 54 Diagram Types | DesignAtlas",
		seoDescription:
			"What Diagram Design does: one MIT agent skill that draws 54 types of diagrams as HTML and SVG, when to use it, how to install it and where it falls short.",
	},
];
