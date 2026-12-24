import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { buttonVariants } from "@/components/ui/button";
import { toggleTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

// CSS picks the icon and the name, because the server does not know the theme.
export function ThemeToggle() {
	return (
		<button
			className={cn(
				buttonVariants({ size: "icon", variant: "ghost" }),
				// The icon, not its hover circle, ends at the edge of the page. On a phone
				// the menu button does.
				"rounded-full md:-mr-2.5"
			)}
			onClick={toggleTheme}
			type="button"
		>
			<span className="dark:hidden">
				<HugeiconsIcon
					aria-hidden="true"
					className="size-5"
					icon={Moon02Icon}
					strokeWidth={1.8}
				/>
				<span className="sr-only">Switch to dark theme</span>
			</span>
			<span className="hidden dark:inline">
				<HugeiconsIcon
					aria-hidden="true"
					className="size-5"
					icon={Sun03Icon}
					strokeWidth={1.8}
				/>
				<span className="sr-only">Switch to light theme</span>
			</span>
		</button>
	);
}
