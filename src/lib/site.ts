// Site identity: the one place the public name, origin and default description
// live. Page titles, canonical links, Open Graph tags, the sitemap and
// robots.txt read from here.
export const site = {
	name: "DesignAtlas",
	brandDomain: "DesignAtlas.dev",
	// Full title of the home page; other pages use "<page> — <name>".
	title: "DesignAtlas — See React UI Libraries Before You Install",
	// At most 160 characters, so search results show it whole.
	description:
		"See what React UI libraries look like before you install them: real pictures, install commands, licenses and limits, plus design guidelines and agent skills.",
	// Production origin, no trailing slash. Must equal PRODUCTION_URL in
	// cloudflare.config.ts (checked by scripts/predeploy.ts and its test).
	url: "https://designatlas.dev",
	// Issue form for nominating an entry; the template is in .github/.
	submissionUrl:
		"https://github.com/simonwong/design-atlas/issues/new?template=suggest-entry.md",
	// For requests about an existing entry, such as removing a picture.
	issuesUrl: "https://github.com/simonwong/design-atlas/issues/new",
	locale: "en_US",
	// 1200×630 social preview in public/; source in docs/design/og-image.html.
	ogImage: "/og.png",
	// Same values as --background in src/styles.css.
	themeColors: { light: "#ffffff", dark: "#111111" },
} as const;

export interface NavSection {
	label: string;
	href: string;
	// Pages of the section that live outside its own path.
	childPaths?: readonly string[];
}

// Main navigation, in header and footer order.
export const primaryNav: readonly NavSection[] = [
	{ label: "Components", href: "/components", childPaths: ["/library"] },
	{ label: "Guidelines", href: "/guidelines" },
	{ label: "Skills", href: "/skills" },
	{ label: "Inspiration", href: "/inspiration" },
];

export function isInSection(
	{ childPaths = [], href }: NavSection,
	pathname: string
): boolean {
	return [href, ...childPaths].some(
		(path) => pathname === path || pathname.startsWith(`${path}/`)
	);
}

// Indexable pages that exist independently of catalog data. Shared code can't
// import features, so src/routes/sitemap[.]xml.ts appends feature-owned paths.
// `lastmod` is a W3C date ("2026-12-23"); set it only when it is accurate.
export const staticPublicPaths: readonly {
	path: string;
	lastmod?: string;
}[] = [{ path: "/" }];
