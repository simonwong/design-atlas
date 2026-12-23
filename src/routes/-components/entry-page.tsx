import { Link } from "@tanstack/react-router";

import { sectionLinkClass } from "@/components/atlas";
import {
	componentLibraries,
	designSkills,
	EntryDetail,
	inspirationSources,
	KIND_GROUPS,
	librariesOfKind,
	RelatedEntries,
	SourceRow,
} from "@/features/catalog";
import type { CatalogEntry, ComponentLibrary } from "@/features/catalog";

import { EntryCard, EntryStars } from "./entry-card";

const MAX_RELATED = 3;

const gridClass =
	"grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3 sm:max-xl:[&>li:nth-child(3)]:hidden";

function others<Entry extends CatalogEntry>(
	entries: readonly Entry[],
	{ slug }: CatalogEntry
): Entry[] {
	return entries.filter((other) => other.slug !== slug).slice(0, MAX_RELATED);
}

// Libraries of the same type. A type with one library has nothing to show, so
// only the way back to the whole list is left.
function RelatedLibraries({ entry }: { entry: ComponentLibrary }) {
	const [kind] = entry.kinds;
	const sameKind = kind ? librariesOfKind(kind) : [];
	const libraries = others(sameKind, entry);
	if (!kind || libraries.length === 0) {
		return (
			<p>
				<Link className={sectionLinkClass} to="/components">
					See all {componentLibraries.length} component libraries
				</Link>
			</p>
		);
	}
	return (
		<RelatedEntries
			action={
				<Link search={{ type: kind }} to="/components">
					All {sameKind.length}
				</Link>
			}
			heading={`More ${KIND_GROUPS[kind]}`}
		>
			<ul className={gridClass}>
				{libraries.map((library) => (
					<li className="min-w-0" key={library.id}>
						<EntryCard entry={library} />
					</li>
				))}
			</ul>
		</RelatedEntries>
	);
}

function Related({ entry }: { entry: CatalogEntry }) {
	switch (entry.type) {
		case "component": {
			return <RelatedLibraries entry={entry} />;
		}
		case "skill": {
			return (
				<RelatedEntries
					action={<Link to="/skills">All {designSkills.length}</Link>}
					heading="More skill packs"
				>
					<ul className={gridClass}>
						{others(designSkills, entry).map((pack) => (
							<li className="min-w-0" key={pack.id}>
								<EntryCard entry={pack} />
							</li>
						))}
					</ul>
				</RelatedEntries>
			);
		}
		default: {
			return (
				<RelatedEntries
					action={
						<Link to="/inspiration">All {inspirationSources.length}</Link>
					}
					heading="More inspiration"
				>
					<ul className="divide-y border-y">
						{others(inspirationSources, entry).map((source) => (
							<li key={source.id}>
								<SourceRow entry={source} />
							</li>
						))}
					</ul>
				</RelatedEntries>
			);
		}
	}
}

// Body of the /library, /skills and /inspiration detail pages.
export function EntryPage({ entry }: { entry: CatalogEntry }) {
	return (
		<EntryDetail
			entry={entry}
			related={<Related entry={entry} />}
			starsNode={<EntryStars entry={entry} variant="full" />}
		/>
	);
}
