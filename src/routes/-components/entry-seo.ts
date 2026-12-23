import { entryPath } from "@/features/catalog";
import type {
	CatalogEntry,
	ComponentLibrary,
	DesignSkill,
} from "@/features/catalog";
import { sourceCodeJsonLd } from "@/lib/json-ld";
import type { JsonLd } from "@/lib/seo";
import { seo } from "@/lib/seo";

export function entrySourceCode(entry: ComponentLibrary | DesignSkill): JsonLd {
	return sourceCodeJsonLd({
		name: entry.name,
		path: entryPath(entry),
		description: entry.summary,
		repositoryUrl: entry.repo ? `https://github.com/${entry.repo}` : undefined,
		license: entry.license.url,
		runtime:
			entry.type === "component"
				? entry.frameworks.join(", ")
				: "AI coding agent",
		dateModified: entry.checkedAt,
	});
}

export function entrySeo(entry: CatalogEntry, jsonLd: readonly JsonLd[]) {
	return seo({
		path: entryPath(entry),
		title: entry.seoTitle,
		description: entry.seoDescription,
		jsonLd,
	});
}

// Head of a detail route whose loader threw notFound().
export function missingSeo(path: string) {
	return seo({ path, title: "Page not found", noindex: true });
}
