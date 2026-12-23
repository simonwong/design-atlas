import { cn } from "@/lib/utils";

// Look of every filter control: clear at rest, a quiet fill on hover.
export const chipClass =
	"flex h-8.5 pointer-coarse:h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm whitespace-nowrap pressable hover:bg-muted active:bg-muted focus-visible:-outline-offset-2 disabled:text-muted-foreground disabled:hover:bg-transparent";

// A menu or sheet trigger with choices made behind it.
export const activeTriggerClass =
	"bg-accent-tint text-accent-ink hover:bg-accent-tint active:bg-accent-tint";

// A pill in a row with a sliding indicator. The indicator lies on top and shows
// the active pill in ink. The pill paints itself only without one (before the
// first measurement, or when several pills are on) and under keyboard focus,
// where it rises above the indicator so that its outline shows.
export function pillClass(active: boolean, hasIndicator: boolean): string {
	return cn(
		chipClass,
		"relative",
		active &&
			(hasIndicator
				? "focus-visible:z-20 focus-visible:bg-primary focus-visible:text-primary-foreground"
				: "bg-primary text-primary-foreground hover:bg-primary active:bg-primary")
	);
}
