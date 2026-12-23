import type { InspirationSourceInput } from "../schemas";

// Galleries and sound libraries, I-001 to I-006. IDs and slugs are permanent.
// They show other people's work, so these entries carry no picture.
export const inspirationInputs: readonly InspirationSourceInput[] = [
	{
		type: "inspiration",
		id: "I-001",
		slug: "mobbin",
		name: "Mobbin",
		tagline:
			"Screens, user flows and animations from shipped apps and websites.",
		summary:
			"Mobbin is a searchable library of more than 600,000 screens, flows and animations from released mobile and web products. Look up how other apps handle onboarding, checkout or settings, step by step. Flows and deeper search need the paid plan.",
		verdict:
			"The first place to look when you design a real product flow and want to see how others solved it. For expressive marketing sites, Awwwards has more to offer.",
		bestFor: [
			"Onboarding, checkout, paywall and settings flows",
			"Checking iOS, Android and web conventions",
		],
		notIdealFor: [
			"Expressive campaign and agency sites",
			"Full flow search without paying",
		],
		homepageUrl: "https://mobbin.com/",
		formats: ["app-flows"],
		scopeLabel: "600,000+ screens, flows and animations",
		aiReadiness: {
			shadcnCli: false,
			mcp: "Mobbin MCP server, Pro only",
			llmsTxt: "https://mobbin.com/llms.txt",
		},
		pricing: {
			model: "freemium",
			label: "Free tier; Pro is $10 a month, billed yearly",
		},
		tags: ["onboarding", "checkout", "mobile", "user flows"],
		sourceUrl: "https://mobbin.com/",
		checkedAt: "2026-12-22",
		seoTitle: "Mobbin: App Screens and User Flows | DesignAtlas",
		seoDescription:
			"What Mobbin offers: more than 600,000 screens, flows and animations from shipped apps, what the free tier leaves out, and when another gallery fits better.",
	},
	{
		type: "inspiration",
		id: "I-002",
		slug: "awwwards",
		name: "Awwwards",
		tagline: "Websites scored by a jury, with a new Site of the Day every day.",
		summary:
			"Awwwards is a website award with a public archive. A jury scores new sites every day, and you can browse the winners, nominees and themed collections, or look through a directory of more than 6,000 studios. Browsing is free.",
		verdict:
			"The best single place for ambitious typography, scrolling and motion on brand sites. Many winners are heavy, so take the idea and leave the page weight.",
		bestFor: [
			"Launch sites, portfolios and brand campaigns",
			"Finding a studio by its work",
		],
		notIdealFor: [
			"Settings, tables and other product screens",
			"Patterns to copy without a performance check",
		],
		homepageUrl: "https://www.awwwards.com/",
		formats: ["websites"],
		scopeLabel: "Daily awards and 6,000+ studios",
		aiReadiness: {
			shadcnCli: false,
			mcp: null,
			llmsTxt: "https://www.awwwards.com/llms.txt",
		},
		pricing: { model: "free", label: "Free to browse" },
		tags: ["art direction", "WebGL", "studios", "Site of the Day"],
		sourceUrl: "https://www.awwwards.com/",
		checkedAt: "2026-12-22",
		seoTitle: "Awwwards: Jury-Scored Websites | DesignAtlas",
		seoDescription:
			"What Awwwards offers: a daily award with a jury-scored archive of websites, themed collections and a studio directory, and when to use it over Mobbin.",
	},
	{
		type: "inspiration",
		id: "I-003",
		slug: "recordmee",
		name: "Recordmee",
		tagline:
			"Daily videos of interface motion, each with a prompt to rebuild it.",
		summary:
			"Recordmee posts recorded interface animations every day. Each video comes with a written prompt that you can give to a coding agent to rebuild the effect. The feed is free, and a $49 bundle of agent skills is optional.",
		verdict:
			"A video shows timing that a screenshot cannot, and the prompt saves you from describing it yourself. Browse the free feed for a while before you pay for the bundle.",
		bestFor: [
			"Seeing the real timing of an interaction",
			"Turning a reference into an agent prompt",
		],
		notIdealFor: [
			"Complete product flows over many screens",
			"Ready-made components to install",
		],
		homepageUrl: "https://recordmee.com/",
		formats: ["motion"],
		scopeLabel: "Daily videos, each with a prompt",
		aiReadiness: { shadcnCli: false, mcp: null, llmsTxt: null },
		pricing: {
			model: "freemium",
			label: "Free feed; optional $49 skill bundle",
		},
		tags: ["video", "prompts", "animation"],
		sourceUrl: "https://recordmee.com/",
		checkedAt: "2026-12-22",
		seoTitle: "Recordmee: Interface Motion Videos | DesignAtlas",
		seoDescription:
			"What Recordmee offers: a free daily feed of recorded interface animations, each with a prompt for a coding agent, and what the optional $49 bundle adds.",
	},
	{
		type: "inspiration",
		id: "I-004",
		slug: "inspora",
		name: "Inspora",
		tagline:
			"A free gallery of interface design, websites, logos and app icons.",
		summary:
			"Inspora collects visual work in four sections: Design, Websites, Logos and App Icons. You can browse all of it for free and without an account, in a plain grid that is quick to scan when you start a moodboard.",
		verdict:
			"Handy at the start of a brand project, because logos and app icons sit next to websites. It has few filters, so it is a place to browse and less a place to search.",
		bestFor: [
			"First moodboards for a new brand",
			"Logo and app icon references",
		],
		notIdealFor: [
			"Product flows over several screens",
			"Motion references or component code",
		],
		homepageUrl: "https://www.inspora.design/",
		formats: ["websites", "branding"],
		scopeLabel: "Design, websites, logos and app icons",
		aiReadiness: { shadcnCli: false, mcp: null, llmsTxt: null },
		pricing: { model: "free", label: "Free to browse" },
		tags: ["logos", "app icons", "moodboard"],
		sourceUrl: "https://www.inspora.design/",
		checkedAt: "2026-12-22",
		seoTitle: "Inspora: Web, Logo and Icon Gallery | DesignAtlas",
		seoDescription:
			"What Inspora offers: a free gallery of interface design, websites, logos and app icons that needs no account, where it helps most and where it stops.",
	},
	{
		type: "inspiration",
		id: "I-005",
		slug: "cta-gallery",
		name: "CTA Gallery",
		tagline:
			"Call-to-action sections from real websites, sorted into 8 patterns.",
		summary:
			"CTA Gallery collects only one thing: the call-to-action section, usually the last block of a landing page. The examples come from live websites and are sorted into eight layout patterns, so you can compare wording, layout and buttons. It is free.",
		verdict:
			"Worth five minutes when the end of your landing page feels weak. It does one job, so look elsewhere for headers, pricing tables or product screens.",
		bestFor: [
			"Writing or designing the end of a landing page",
			"Comparing button text and layout quickly",
		],
		notIdealFor: [
			"Navigation, pricing or product screens",
			"Component code to copy",
		],
		homepageUrl: "https://www.cta.gallery/",
		formats: ["cta-sections"],
		scopeLabel: "8 call-to-action patterns",
		aiReadiness: { shadcnCli: false, mcp: null, llmsTxt: null },
		pricing: { model: "free", label: "Free to browse" },
		tags: ["call to action", "landing pages", "conversion"],
		sourceUrl: "https://www.cta.gallery/",
		checkedAt: "2026-12-22",
		seoTitle: "CTA Gallery: Call-to-Action Examples | DesignAtlas",
		seoDescription:
			"What CTA Gallery offers: a free archive of call-to-action sections from live websites, sorted into eight layout patterns, and when it is worth a look.",
	},
	{
		type: "inspiration",
		id: "I-006",
		slug: "cue-sounds",
		name: "Cue Sounds",
		tagline: "1,954 interface sounds made from code, with more than 100 free.",
		summary:
			"Cue Sounds is a library of 1,954 short interface sounds, such as clicks, pops and chimes. They are generated in the browser with the Web Audio API, so there are no audio files to load. More than 100 are free, and commercial access starts at $29.",
		verdict:
			"An easy way to try sound in a web app without handling audio files. Keep it to a few moments and give people a way to turn it off.",
		bestFor: [
			"Confirmation and click sounds in web apps",
			"Trying sound before you pay for it",
		],
		notIdealFor: [
			"Office software, where sound disturbs others",
			"Recorded effects, music or voice",
		],
		homepageUrl: "https://sounds.cuedesign.space/",
		formats: ["sound"],
		scopeLabel: "1,954 generated sounds",
		aiReadiness: {
			shadcnCli: false,
			mcp: "Cue Sounds MCP server",
			llmsTxt: null,
		},
		pricing: {
			model: "freemium",
			label: "100+ sounds free; commercial access from $29",
		},
		tags: ["audio", "Web Audio", "feedback"],
		sourceUrl: "https://sounds.cuedesign.space/",
		checkedAt: "2026-12-22",
		seoTitle: "Cue Sounds: 1,954 Interface Sounds | DesignAtlas",
		seoDescription:
			"What Cue Sounds offers: 1,954 interface sounds generated with the Web Audio API, more than 100 of them free, what commercial access costs and who it suits.",
	},
];
