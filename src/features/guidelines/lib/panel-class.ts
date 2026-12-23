import type { DesignGuidelineTokens } from "../schemas";

// How this system separates a resting panel from the page. When cards share the
// page's color, the tonal fill is `muted`.
export function panelClass({
	colors,
	elevation,
}: DesignGuidelineTokens): string {
	if (elevation.strategy === "hairline") {
		return "border border-border bg-card shadow-(--shadow-panel)";
	}
	return colors.card.hex === colors.background.hex
		? "bg-muted shadow-(--shadow-panel)"
		: "bg-card shadow-(--shadow-panel)";
}
