import {
	cardFacts,
	componentLibraries,
	designSkills,
	entryPath,
	inspirationSources,
} from "@/features/catalog";
import type { CatalogEntry } from "@/features/catalog";
import { designMdPath, guidelines } from "@/features/guidelines";
import { absoluteUrl } from "@/lib/seo";
import { site } from "@/lib/site";

function link(title: string, path: string, note: string): string {
	return `- [${title}](${absoluteUrl(path)}): ${note}`;
}

function entryLine(entry: CatalogEntry): string {
	const facts = `${cardFacts(entry).join(". ")}.`;
	return link(entry.name, entryPath(entry), `${entry.tagline} ${facts}`);
}

// The whole atlas as one Markdown index, in the shape of https://llmstxt.org.
// It lives with the routes because it lists the pages of three features.
export function llmsTxt(): string {
	const sections: [heading: string, lines: string[]][] = [
		[
			"Sections",
			[
				link(
					"Components",
					"/components",
					`${componentLibraries.length} React component libraries, by type, how you get them, license and what they are built on`
				),
				link(
					"Guidelines",
					"/guidelines",
					`${guidelines.length} visual systems as live sheets, each with a DESIGN.md file`
				),
				link(
					"Skills",
					"/skills",
					`${designSkills.length} skill packs that teach coding agents design work`
				),
				link(
					"Inspiration",
					"/inspiration",
					`${inspirationSources.length} galleries of interface work and sounds`
				),
			],
		],
		["Component libraries", componentLibraries.map(entryLine)],
		[
			"Guidelines (raw DESIGN.md files)",
			guidelines.map(({ name, slug, path, tagline }) =>
				link(name, designMdPath(slug), `${tagline} Page: ${absoluteUrl(path)}`)
			),
		],
		["Agent skills", designSkills.map(entryLine)],
		["Inspiration sources", inspirationSources.map(entryLine)],
	];
	return [
		`# ${site.brandDomain}`,
		"",
		`> ${site.description}`,
		"",
		"Every entry has a license read from its source, what it is good and not good for, and the day it was last checked. Library pictures are captures of the public pages of each project; skill packs and inspiration sources show the share image of their own site.",
		...sections.flatMap(([heading, lines]) => [
			"",
			`## ${heading}`,
			"",
			...lines,
		]),
		"",
	].join("\n");
}
