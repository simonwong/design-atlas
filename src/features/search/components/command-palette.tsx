import { Dialog } from "@base-ui/react/dialog";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

import { copyText } from "@/lib/copy-text";
import { focusMainContent } from "@/lib/main-content";
import { cn } from "@/lib/utils";

import { searchItems } from "../lib/search-items";
import type { SearchableItem } from "../lib/search-items";

interface CommandPaletteProps {
	items: readonly SearchableItem[];
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const HINTS = [
	["↑↓", "Move"],
	["↵", "Open"],
	["⌘↵ or Ctrl ↵", "Copy install command"],
	["Esc", "Close"],
] as const;

function resultCount(count: number): string {
	return count === 1 ? "1 result" : `${count} results`;
}

type PaletteBodyProps = Pick<CommandPaletteProps, "items"> & {
	// Closes because a result was opened.
	onNavigate: () => void;
};

// Mounted only while the dialog is open, so each visit starts empty. Focus
// stays in the field; the list follows the combobox pattern.
function PaletteBody({ items, onNavigate }: PaletteBodyProps) {
	const navigate = useNavigate();
	const listId = useId();
	const listRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const [query, setQuery] = useState("");
	const [activeIndex, setActiveIndex] = useState(0);
	const [status, setStatus] = useState("");

	const sections = searchItems(items, query);
	const results = sections.flatMap((section) => section.items);
	const active = results[activeIndex];

	function optionId(item: SearchableItem): string {
		return `${listId}-${items.indexOf(item)}`;
	}

	function moveTo(index: number) {
		const next = results.at(index % results.length);
		if (!next) {
			return;
		}
		setActiveIndex(results.indexOf(next));
		setStatus("");
		document
			.querySelector(`[id="${optionId(next)}"]`)
			?.scrollIntoView({ block: "nearest" });
	}

	async function copyInstallCommand({ installCommand, title }: SearchableItem) {
		if (!installCommand) {
			setStatus(`${title} has no install command`);
			return;
		}
		const copied = await copyText(installCommand);
		setStatus(
			copied
				? `Copied the ${title} install command`
				: "Copying failed. Open the entry to copy by hand."
		);
	}

	async function openItem({ href }: SearchableItem) {
		onNavigate();
		await navigate({ to: href });
	}

	async function onKeyDown(event: KeyboardEvent) {
		// Enter also confirms an IME composition.
		if (event.nativeEvent.isComposing) {
			return;
		}
		if (event.key === "ArrowDown" || event.key === "ArrowUp") {
			event.preventDefault();
			moveTo(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
			return;
		}
		if (event.key === "Enter" && active) {
			event.preventDefault();
			await (event.metaKey || event.ctrlKey
				? copyInstallCommand(active)
				: openItem(active));
		}
	}

	return (
		<>
			<div className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
				<HugeiconsIcon
					aria-hidden="true"
					className="size-5 shrink-0 text-muted-foreground"
					icon={Search01Icon}
					strokeWidth={1.8}
				/>
				<input
					aria-activedescendant={active ? optionId(active) : undefined}
					aria-autocomplete="list"
					aria-controls={listId}
					aria-expanded={results.length > 0}
					aria-label="Search the atlas"
					autoCapitalize="none"
					autoComplete="off"
					autoCorrect="off"
					className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
					enterKeyHint="go"
					onChange={(event) => {
						setQuery(event.target.value);
						setActiveIndex(0);
						setStatus("");
						listRef.current?.scrollTo?.({ top: 0 });
					}}
					onKeyDown={onKeyDown}
					placeholder="Name, type, license, MCP…"
					ref={inputRef}
					role="combobox"
					spellCheck={false}
					type="text"
					value={query}
				/>
				<Dialog.Close className="-mr-2 flex h-10 items-center rounded-lg px-2 text-sm text-ink-2 hover:text-foreground active:bg-accent active:text-foreground sm:hidden">
					Close
				</Dialog.Close>
			</div>
			<div
				aria-label="Results"
				className="min-h-0 flex-1 scroll-py-2 overflow-y-auto overscroll-contain p-2"
				hidden={results.length === 0}
				id={listId}
				// Dragging the results puts the phone's keyboard away. iOS lays it over
				// the page, so the last results would stay behind it.
				onTouchMove={() => {
					inputRef.current?.blur();
				}}
				ref={listRef}
				// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- combobox popup; <datalist> and <select> cannot hold links
				role="listbox"
				// Browsers put scrolling regions in the tab order; focus stays in the
				// field here.
				tabIndex={-1}
			>
				{sections.map(({ group, items: groupItems }) => (
					<div
						aria-labelledby={`${listId}-${group}`}
						className="pb-2 last:pb-0"
						key={group}
						// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- group of options inside a listbox
						role="group"
					>
						<p
							className="px-2.5 py-1.5 text-[13px] text-muted-foreground"
							id={`${listId}-${group}`}
						>
							{group}
						</p>
						{groupItems.map((item) => (
							<Link
								aria-selected={item === active}
								className="flex items-center gap-3.5 rounded-md px-2.5 py-1.5 active:bg-accent aria-selected:bg-accent"
								id={optionId(item)}
								key={item.href}
								onClick={onNavigate}
								onPointerMove={() => {
									setActiveIndex(results.indexOf(item));
								}}
								preload={false}
								// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- option of the listbox above; it is a link so it can open in a new tab
								role="option"
								tabIndex={-1}
								to={item.href}
							>
								<span
									aria-hidden="true"
									className="relative grid aspect-4/3 w-15 shrink-0 place-items-center overflow-hidden rounded-sm bg-muted after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-foreground/12"
								>
									{item.picture}
								</span>
								<span className="min-w-0">
									<span className="block truncate text-[15px] leading-5.5 font-medium">
										{item.title}
									</span>
									<span className="block truncate text-sm leading-5 text-muted-foreground">
										{item.description}
									</span>
								</span>
							</Link>
						))}
					</div>
				))}
			</div>
			{results.length === 0 ? (
				<p className="min-h-0 flex-1 px-4.5 py-10 text-[15px] text-ink-2">
					Nothing matches “{query}”. Try a name, a license such as MIT, or
					“unstyled”.
				</p>
			) : null}
			{/* Always mounted, so screen readers hear each change. */}
			<output aria-live="polite" className="sr-only">
				{status || resultCount(results.length)}
			</output>
			<div className="flex min-h-10 shrink-0 items-center gap-4 border-t px-4 text-[13px] text-muted-foreground max-sm:hidden">
				{HINTS.map(([keys, label]) => (
					<span
						className={cn("whitespace-nowrap", status && "hidden")}
						key={label}
					>
						<kbd className="font-sans text-foreground">{keys}</kbd> {label}
					</span>
				))}
				<span aria-hidden="true" className="text-foreground">
					{status}
				</span>
			</div>
		</>
	);
}

// Search over every entry. It opens and closes without a transition, because
// people reach it by keyboard and use it often. The items come in as data: this feature imports no
// other feature.
export function CommandPalette({
	items,
	onOpenChange,
	open,
}: CommandPaletteProps) {
	const navigated = useRef(false);
	return (
		<Dialog.Root onOpenChange={onOpenChange} open={open}>
			<Dialog.Portal>
				<Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 dark:bg-black/60" />
				<Dialog.Popup
					className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 mx-auto flex max-h-[min(560px,calc(100dvh-1.5rem))] max-w-[680px] flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-overlay outline-none sm:inset-x-4 sm:top-[max(1rem,12svh)] sm:max-h-[min(560px,72dvh)]"
					// Back to where the visitor was, or on to the page they opened.
					finalFocus={() => {
						if (!navigated.current) {
							return true;
						}
						navigated.current = false;
						focusMainContent();
						return false;
					}}
				>
					<Dialog.Title className="sr-only">Search the atlas</Dialog.Title>
					<PaletteBody
						items={items}
						onNavigate={() => {
							navigated.current = true;
							onOpenChange(false);
						}}
					/>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
