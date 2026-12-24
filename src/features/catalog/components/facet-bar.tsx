import { Drawer } from "@base-ui/react/drawer";
import { Popover } from "@base-ui/react/popover";
import {
	ArrowDown01Icon,
	Cancel01Icon,
	FilterHorizontalIcon,
	Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";

import { sheetBackdropClass, sheetClass } from "@/components/atlas";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMediaMatch } from "@/lib/use-media-match";
import { useSlidingIndicator } from "@/lib/use-sliding-indicator";
import { cn } from "@/lib/utils";

import { activeTriggerClass, chipClass, pillClass } from "../lib/chip-class";
import type { FacetOptionView, FacetView } from "../lib/facets";

// Every control here is a <button>. Links would give crawlers an endless set of
// filter combinations to follow.

interface OptionRowProps {
	option: FacetOptionView;
	onToggle: () => void;
}

function OptionRow({ onToggle, option }: OptionRowProps) {
	return (
		<button
			aria-pressed={option.selected}
			className="flex h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm transition-colors hover:bg-accent focus-visible:-outline-offset-2 active:bg-accent disabled:text-muted-foreground disabled:hover:bg-transparent xl:h-9"
			disabled={option.disabled}
			onClick={onToggle}
			type="button"
		>
			{/* Reads as a checkbox: several options can be on at once. */}
			<span
				aria-hidden="true"
				className={cn(
					"grid size-3.5 shrink-0 place-items-center rounded-[3px] border",
					option.selected
						? "border-accent-ink bg-accent-ink text-background"
						: "border-input",
					option.disabled && "border-border"
				)}
			>
				{option.selected ? (
					<HugeiconsIcon className="size-3" icon={Tick02Icon} strokeWidth={3} />
				) : null}
			</span>
			<span className="min-w-0 flex-1">{option.label}</span>
			<span className="font-sans text-xs text-muted-foreground tabular-nums">
				{option.count}
			</span>
		</button>
	);
}

interface FacetBarProps {
	// The first facet becomes the row of buttons, the rest go in menus.
	facets: readonly FacetView[];
	onToggle: (key: string, value: string) => void;
	// Clears one facet, or everything without a key.
	onClear: (key?: string) => void;
	query: string;
	onQueryChange: (query: string) => void;
	activeCount: number;
	// e.g. "12 libraries", for the button that closes the sheet.
	resultLabel: string;
}

// Number of filters that are on. It replaces a 16px icon, so its button keeps
// its width and pushes nothing beside it.
function FilterCount({ children }: { children: number }) {
	return (
		<span className="grid size-4 place-items-center rounded-full bg-accent-ink text-[11px] leading-none font-medium text-background tabular-nums">
			{children}
			<span className="sr-only"> on</span>
		</span>
	);
}

function FacetMenu({
	facet,
	onToggle,
}: Pick<FacetBarProps, "onToggle"> & { facet: FacetView }) {
	const selected = facet.options.filter((option) => option.selected).length;
	return (
		<Popover.Root>
			<Popover.Trigger
				className={cn(
					chipClass,
					// Tighter on small desktops, so the row of pills fits beside it.
					"px-2.5 2xl:px-3.5",
					selected > 0 ? activeTriggerClass : "data-popup-open:bg-muted"
				)}
			>
				{facet.label}
				{selected > 0 ? (
					<FilterCount>{selected}</FilterCount>
				) : (
					<HugeiconsIcon
						aria-hidden="true"
						className="size-4"
						icon={ArrowDown01Icon}
						strokeWidth={2}
					/>
				)}
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner align="start" className="z-50" sideOffset={6}>
					<Popover.Popup className="w-60 origin-(--transform-origin) rounded-lg border bg-popover p-1.5 shadow-overlay transition-[opacity,scale] duration-180 ease-out outline-none data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-120 data-instant:duration-0 data-starting-style:scale-97 data-starting-style:opacity-0">
						<Popover.Title className="sr-only">{facet.label}</Popover.Title>
						{facet.options.map((option) => (
							<OptionRow
								key={option.value}
								onToggle={() => {
									onToggle(facet.key, option.value);
								}}
								option={option}
							/>
						))}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

// While someone types, the field keeps its own text: each keystroke also updates
// the URL, which comes back a moment later and must not overwrite what was typed
// since. At rest it shows the URL, because the bar and the sheet each have a
// field for the same query.
function QueryField({
	className,
	onQueryChange,
	query,
}: Pick<FacetBarProps, "onQueryChange" | "query"> & { className?: string }) {
	const [draft, setDraft] = useState<string | null>(null);
	const [previousQuery, setPreviousQuery] = useState(query);
	if (query !== previousQuery) {
		setPreviousQuery(query);
		if (query === "") {
			setDraft(null);
		}
	}
	return (
		<Input
			aria-label="Filter by text"
			autoCapitalize="none"
			autoCorrect="off"
			className={className}
			enterKeyHint="search"
			onBlur={() => {
				setDraft(null);
			}}
			onChange={(event) => {
				setDraft(event.target.value);
				onQueryChange(event.target.value);
			}}
			placeholder="Filter by text"
			type="search"
			value={draft ?? query}
		/>
	);
}

function FilterSheet({
	activeCount,
	children,
	onClear,
	resultLabel,
}: Pick<FacetBarProps, "activeCount" | "onClear" | "resultLabel"> & {
	children: ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const closeRef = useRef<HTMLButtonElement>(null);
	useMediaMatch("(min-width: 80rem)", () => {
		setOpen(false);
	});
	return (
		<Drawer.Root onOpenChange={setOpen} open={open}>
			<Drawer.Trigger
				className={cn(
					chipClass,
					"xl:hidden",
					activeCount > 0 && activeTriggerClass
				)}
			>
				{activeCount > 0 ? (
					<FilterCount>{activeCount}</FilterCount>
				) : (
					<HugeiconsIcon
						aria-hidden="true"
						className="size-4"
						icon={FilterHorizontalIcon}
						strokeWidth={1.8}
					/>
				)}
				Filters
			</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Backdrop className={cn(sheetBackdropClass, "xl:hidden")} />
				<Drawer.Viewport className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col xl:hidden">
					<Drawer.Popup
						className={cn(
							sheetClass,
							"flex min-h-0 flex-col rounded-t-xl after:top-full motion-safe:data-ending-style:translate-y-full motion-safe:data-starting-style:translate-y-full"
						)}
					>
						<div className="page-shell flex h-15 shrink-0 items-center justify-between border-b">
							<Drawer.Title className="text-[15px] font-semibold">
								Filters
							</Drawer.Title>
							<Drawer.Close
								aria-label="Close filters"
								className={cn(
									buttonVariants({ size: "icon", variant: "ghost" }),
									"-mr-2"
								)}
							>
								<HugeiconsIcon
									className="size-5"
									icon={Cancel01Icon}
									strokeWidth={1.8}
								/>
							</Drawer.Close>
						</div>
						<div className="page-shell min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain py-5">
							{children}
						</div>
						<div className="page-shell flex shrink-0 gap-3 border-t pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
							<Button
								className="flex-1"
								disabled={activeCount === 0}
								onClick={() => {
									onClear();
									// This button is about to be disabled.
									closeRef.current?.focus();
								}}
								variant="outline"
							>
								Clear all
							</Button>
							<Drawer.Close
								className={cn(buttonVariants(), "flex-1")}
								ref={closeRef}
							>
								Show {resultLabel}
							</Drawer.Close>
						</div>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.Root>
	);
}

function PillLabel({ option }: Pick<OptionRowProps, "option">) {
	return (
		<>
			{option.label}
			<span className="font-sans text-xs tabular-nums opacity-75">
				{option.count}
			</span>
		</>
	);
}

// 56px bar that sticks right under the 60px site header.
export function FacetBar({
	activeCount,
	facets,
	onClear,
	onQueryChange,
	onToggle,
	query,
	resultLabel,
}: FacetBarProps) {
	const [primary, ...secondary] = facets;
	const primaryRef = useRef<HTMLFieldSetElement>(null);
	const rect = useSlidingIndicator(primaryRef);
	const selectedCount = primary
		? primary.options.filter(({ selected }) => selected).length
		: 0;
	// One indicator cannot cover several pills.
	const hasIndicator = rect !== null && selectedCount <= 1;
	if (!primary) {
		return null;
	}
	return (
		<div
			className="sticky top-[calc(3.75rem+env(safe-area-inset-top,0px))] z-30 bg-background/88 backdrop-blur-md"
			data-facet-bar=""
		>
			<div className="page-shell flex h-14 items-center gap-2">
				<fieldset
					className="relative -ml-4 flex min-w-0 scroll-fade-x [scrollbar-width:none] items-center gap-1 overflow-x-auto overscroll-x-contain pl-4 max-xl:flex-1 md:-ml-1 md:pl-1"
					ref={primaryRef}
				>
					<legend className="sr-only">{primary.label}</legend>
					{hasIndicator ? (
						// The same row in ink, clipped to the active pill. Moving the clip
						// recolors each letter as it passes and lays nothing out.
						<span
							aria-hidden="true"
							className="pointer-events-none absolute left-0 z-10 flex items-center gap-1 bg-primary pl-4 text-primary-foreground transition-[clip-path] duration-220 ease-in-out md:pl-1"
							style={{
								clipPath: `inset(0 calc(100% - ${rect.x + rect.width}px) 0 ${rect.x}px round 20px)`,
							}}
						>
							<span className={chipClass}>All</span>
							{primary.options.map((option) => (
								<span className={chipClass} key={option.value}>
									<PillLabel option={option} />
								</span>
							))}
						</span>
					) : null}
					<button
						aria-pressed={selectedCount === 0}
						className={pillClass(selectedCount === 0, hasIndicator)}
						onClick={() => {
							onClear(primary.key);
						}}
						type="button"
					>
						All
					</button>
					{primary.options.map((option) => (
						<button
							aria-pressed={option.selected}
							className={pillClass(option.selected, hasIndicator)}
							disabled={option.disabled}
							key={option.value}
							onClick={() => {
								onToggle(primary.key, option.value);
							}}
							type="button"
						>
							<PillLabel option={option} />
						</button>
					))}
				</fieldset>
				<div className="hidden shrink-0 items-center gap-1 xl:ml-auto xl:flex">
					{secondary.map((facet) => (
						<FacetMenu facet={facet} key={facet.key} onToggle={onToggle} />
					))}
				</div>
				<QueryField
					className="h-8.5 w-32 shrink-0 border-border hover:border-input focus-visible:border-primary max-xl:hidden 2xl:w-44"
					onQueryChange={onQueryChange}
					query={query}
				/>
				<FilterSheet
					activeCount={activeCount}
					onClear={onClear}
					resultLabel={resultLabel}
				>
					<QueryField onQueryChange={onQueryChange} query={query} />
					{secondary.map((facet) => (
						<fieldset key={facet.key}>
							<legend className="mb-1 px-2.5 text-sm font-semibold">
								{facet.label}
							</legend>
							{facet.options.map((option) => (
								<OptionRow
									key={option.value}
									onToggle={() => {
										onToggle(facet.key, option.value);
									}}
									option={option}
								/>
							))}
						</fieldset>
					))}
				</FilterSheet>
			</div>
		</div>
	);
}
