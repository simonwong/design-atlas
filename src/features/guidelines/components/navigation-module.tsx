import {
	Bookmark02Icon,
	Home01Icon,
	LibraryIcon,
	Location01Icon,
	Search01Icon,
	SparklesIcon,
	UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { IconSvgElement } from "@hugeicons/react";
import { useState } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { DesignGuidelineTokens } from "../schemas";
import { SheetModule } from "./sheet-module";

type Navigation = DesignGuidelineTokens["navigation"];

const ICONS: Partial<Record<string, IconSvgElement>> = {
	"For You": SparklesIcon,
	Home: Home01Icon,
	Library: LibraryIcon,
	Profile: UserIcon,
	Saved: Bookmark02Icon,
	Search: Search01Icon,
	Trips: Location01Icon,
};

const TRANSITION =
	"transition-colors duration-(--duration-state-change) ease-(--ease-state-change)";

interface PatternProps {
	items: Navigation["items"];
	active: string;
	onSelect: (item: string) => void;
}

function ItemIcon({ item }: { item: string }) {
	const icon = ICONS[item];
	return icon ? (
		<HugeiconsIcon aria-hidden="true" className="size-5" icon={icon} />
	) : null;
}

interface ItemListProps extends PatternProps {
	className: string;
	itemClassName: string;
	children: (item: string, isActive: boolean) => ReactNode;
}

function ItemList({
	active,
	children,
	className,
	itemClassName,
	items,
	onSelect,
}: ItemListProps) {
	return (
		<ul className={className}>
			{items.map((item) => (
				<li className="flex" key={item}>
					<button
						aria-pressed={item === active}
						className={cn("w-full", TRANSITION, itemClassName)}
						onClick={() => {
							onSelect(item);
						}}
						type="button"
					>
						{children(item, item === active)}
					</button>
				</li>
			))}
		</ul>
	);
}

// Quiet stand-in for page content.
function ContentLines() {
	return (
		<div aria-hidden="true" className="flex flex-col gap-3">
			<span className="h-3 w-2/5 rounded-full bg-muted" />
			<span className="h-3 w-4/5 rounded-full bg-muted" />
			<span className="h-3 w-3/5 rounded-full bg-muted" />
		</div>
	);
}

function TabBar(props: PatternProps) {
	return (
		<div className="flex h-56 flex-col justify-between rounded-(--radius-panel) bg-card p-4">
			<p className="text-(length:--text-heading) leading-(--leading-heading) font-bold">
				{props.active}
			</p>
			<ItemList
				{...props}
				className="flex self-center rounded-full border border-border bg-card p-1 shadow-(--shadow-overlay)"
				itemClassName="flex min-w-20 flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[11px] leading-4 font-medium aria-pressed:bg-accent-tint aria-pressed:text-accent-ink"
			>
				{(item) => (
					<>
						<ItemIcon item={item} />
						{item}
					</>
				)}
			</ItemList>
		</div>
	);
}

function UrlTabs(props: PatternProps) {
	return (
		<div className="overflow-hidden rounded-(--radius-panel) border border-border bg-card">
			<output className="m-3 block truncate rounded-(--radius-control) bg-muted px-3 py-2 [font-family:var(--font-mono)] text-xs leading-4 text-muted-foreground">
				example.com/project
				<span className="text-foreground">
					?tab={props.active.toLowerCase()}
				</span>
			</output>
			<ItemList
				{...props}
				className="flex gap-1 border-b border-border px-3"
				itemClassName="-mb-px h-10 border-b-2 border-transparent px-2 text-sm text-muted-foreground hover:text-foreground focus-visible:[outline-offset:-2px]! aria-pressed:border-foreground aria-pressed:text-foreground"
			>
				{(item) => item}
			</ItemList>
			<div className="p-5">
				<ContentLines />
			</div>
		</div>
	);
}

function NavigationBar(props: PatternProps) {
	return (
		<div className="flex h-56 flex-col justify-between overflow-hidden rounded-(--radius-panel) bg-card">
			<p className="p-4 text-(length:--text-heading) leading-(--leading-heading)">
				{props.active}
			</p>
			<ItemList
				{...props}
				className="grid auto-cols-fr grid-flow-col bg-muted px-2 pt-3 pb-4"
				itemClassName="flex flex-col items-center gap-1 rounded-(--radius-badge) text-xs leading-4 font-medium text-muted-foreground aria-pressed:text-foreground"
			>
				{(item, isActive) => (
					<>
						<span
							className={cn(
								"grid h-8 w-14 place-items-center rounded-full",
								TRANSITION,
								isActive && "bg-accent-tint text-accent-ink"
							)}
						>
							<ItemIcon item={item} />
						</span>
						{item}
					</>
				)}
			</ItemList>
		</div>
	);
}

function CommandList(props: PatternProps) {
	return (
		<div className="overflow-hidden rounded-(--radius-panel) border border-border bg-card shadow-(--shadow-overlay)">
			<p className="flex items-center justify-between border-b border-border px-4 py-3 text-sm text-muted-foreground">
				Go to
				<kbd className="rounded-(--radius-badge) border border-border px-1.5 [font-family:var(--font-mono)] text-xs leading-5">
					⌘K
				</kbd>
			</p>
			<ItemList
				{...props}
				className="flex flex-col p-1.5"
				itemClassName="flex h-8 items-center justify-between rounded-(--radius-control) px-2.5 text-sm hover:bg-muted aria-pressed:bg-accent-tint aria-pressed:text-accent-ink"
			>
				{(item) => (
					<>
						{item}
						<kbd className="[font-family:var(--font-mono)] text-xs text-muted-foreground">
							G {item.charAt(0)}
						</kbd>
					</>
				)}
			</ItemList>
		</div>
	);
}

function IndexHeader(props: PatternProps) {
	return (
		// A white page on a tonal plate, so the page needs no edge of its own.
		<div className="rounded-(--radius-panel) bg-muted p-3">
			<div className="overflow-hidden rounded-(--radius-control) bg-background">
				<ItemList
					{...props}
					className="flex h-15 items-stretch gap-1 px-1.5"
					itemClassName="rounded-full px-2.5 text-sm text-muted-foreground hover:text-foreground focus-visible:[outline-offset:-2px]! aria-pressed:font-medium aria-pressed:text-foreground"
				>
					{(item) => item}
				</ItemList>
				<div className="flex flex-col gap-5 p-4 pt-3">
					<p
						className="[font-family:var(--font-display)] text-(length:--text-heading) leading-(--leading-heading) font-(--weight-heading) tracking-(--tracking-heading)"
						style={{ fontStretch: "var(--stretch-heading)" }}
					>
						{props.active}
					</p>
					<ContentLines />
				</div>
			</div>
		</div>
	);
}

const PATTERNS = {
	"tab-bar": TabBar,
	"url-tabs": UrlTabs,
	"navigation-bar": NavigationBar,
	"command-list": CommandList,
	"index-header": IndexHeader,
} as const satisfies Record<
	Navigation["pattern"],
	(props: PatternProps) => ReactNode
>;

export function NavigationModule({
	tokens,
}: {
	tokens: DesignGuidelineTokens;
}) {
	const { items, note, pattern } = tokens.navigation;
	const [active, setActive] = useState(items[0] ?? "");
	const Pattern = PATTERNS[pattern];
	return (
		<SheetModule className="@3xl:col-span-6" note={note} title="Navigation">
			<Pattern active={active} items={items} onSelect={setActive} />
		</SheetModule>
	);
}
