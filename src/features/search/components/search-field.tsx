import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";

import { useSearchActions } from "../lib/search-actions";

interface SearchFieldProps {
	children: string;
	className?: string;
}

// Looks like a field and opens the search palette, for use inside a page.
export function SearchField({ children, className }: SearchFieldProps) {
	const { open, prepare } = useSearchActions();
	return (
		<button
			aria-keyshortcuts="Meta+K Control+K"
			className={cn(
				"flex h-13 w-full items-center gap-3 rounded-md bg-muted px-4 text-left text-base text-muted-foreground transition-colors hover:bg-well hover:text-ink-2 active:bg-well",
				className
			)}
			onClick={open}
			onFocus={prepare}
			onPointerEnter={prepare}
			type="button"
		>
			<HugeiconsIcon
				aria-hidden="true"
				className="size-5 shrink-0"
				icon={Search01Icon}
				strokeWidth={1.8}
			/>
			<span className="min-w-0 flex-1 truncate">{children}</span>
			<kbd
				aria-hidden="true"
				className="font-sans text-sm pointer-coarse:hidden"
			>
				⌘K
			</kbd>
		</button>
	);
}
