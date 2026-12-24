import { Menu01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { LoadError } from "@/components/load-error";
import { OnDemand, preload } from "@/components/on-demand";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { BrandLink } from "./brand-mark";
import { NavLinks } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

interface SiteHeaderProps {
	// Opens the search palette. The palette and its ⌘K shortcut belong to the
	// search feature; the header only has the button.
	onOpenSearch: () => void;
	// The visitor is about to open it: a chance to load the palette early.
	onSearchIntent: () => void;
}

// An icon button below 1024px, a field-shaped button above.
function SearchTrigger({ onOpenSearch, onSearchIntent }: SiteHeaderProps) {
	return (
		<button
			aria-keyshortcuts="Meta+K Control+K"
			className="flex size-10 pressable items-center justify-center gap-2 rounded-full text-sm text-foreground hover:bg-muted active:bg-muted lg:h-9 lg:w-72 lg:justify-start lg:border-0 lg:bg-muted/85 lg:px-3 lg:text-muted-foreground lg:hover:bg-well lg:hover:text-ink-2 lg:active:bg-well"
			onClick={onOpenSearch}
			onFocus={onSearchIntent}
			onPointerEnter={onSearchIntent}
			type="button"
		>
			<HugeiconsIcon
				aria-hidden="true"
				className="size-5 shrink-0 lg:size-4"
				icon={Search01Icon}
				strokeWidth={1.8}
			/>
			<span className="max-lg:sr-only">Search</span>
			<kbd
				aria-hidden="true"
				className="ml-auto font-sans text-xs tabular-nums max-lg:hidden pointer-coarse:hidden"
			>
				⌘K
			</kbd>
		</button>
	);
}

const loadMobileMenu = () => import("./mobile-menu");

// The button is part of the page; the menu behind it loads on first use.
function MobileMenuButton() {
	const [open, setOpen] = useState(false);
	// Stays mounted after the first use, so closing can animate.
	const [used, setUsed] = useState(false);

	return (
		<>
			<button
				aria-expanded={open}
				aria-haspopup="dialog"
				aria-label="Open menu"
				className={cn(
					buttonVariants({ size: "icon", variant: "ghost" }),
					"-mr-2 md:hidden"
				)}
				onClick={() => {
					setUsed(true);
					setOpen(true);
				}}
				onFocus={() => preload(loadMobileMenu)}
				onPointerEnter={() => preload(loadMobileMenu)}
				type="button"
			>
				<HugeiconsIcon className="size-5" icon={Menu01Icon} strokeWidth={1.8} />
			</button>
			{used ? (
				<OnDemand
					renderError={(retry) =>
						open ? (
							<LoadError
								onClose={() => {
									setOpen(false);
								}}
								onRetry={retry}
								subject="The menu"
							/>
						) : null
					}
					load={loadMobileMenu}
					viewProps={{ onOpenChange: setOpen, open }}
				/>
			) : null}
		</>
	);
}

export function SiteHeader(props: SiteHeaderProps) {
	return (
		<header className="sticky top-0 z-40 bg-background/85 pt-[env(safe-area-inset-top)] shadow-[0_1px_0_rgb(0_0_0/0.04)] backdrop-blur-md dark:shadow-[0_1px_0_rgb(255_255_255/0.07)]">
			<div className="page-shell flex h-15 items-center gap-5 lg:gap-10">
				<BrandLink />
				<nav aria-label="Main" className="hidden md:block">
					<NavLinks
						className="flex items-center gap-1"
						linkClassName="flex h-15 items-center rounded-full px-3 text-[15px] text-ink-2 transition-colors hover:bg-muted/70 hover:text-foreground active:bg-muted aria-[current]:font-medium aria-[current]:text-foreground lg:px-3.5"
					/>
				</nav>
				<div className="ml-auto flex items-center gap-1">
					<SearchTrigger {...props} />
					<ThemeToggle />
					<MobileMenuButton />
				</div>
			</div>
		</header>
	);
}
