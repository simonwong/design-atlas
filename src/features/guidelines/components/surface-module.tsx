import { cn } from "@/lib/utils";

import { panelClass } from "../lib/panel-class";
import type { DesignGuidelineTokens } from "../schemas";
import { SheetModule } from "./sheet-module";

const AT_REST = {
	hairline: "A 1px line marks the edge.",
	tonal: "A change of fill marks the edge.",
	shadow: "Fill marks the edge; depth is kept for floating layers.",
} as const satisfies Record<
	DesignGuidelineTokens["elevation"]["strategy"],
	string
>;

// Radii this large mean "fully round", whatever the height.
const FULL_RADIUS_PX = 999;

function radiusLabel(px: number): string {
	return px >= FULL_RADIUS_PX ? "fully round" : `${px}px`;
}

export function SurfaceModule({ tokens }: { tokens: DesignGuidelineTokens }) {
	const { elevation, radiusPx } = tokens;
	return (
		<SheetModule className="@3xl:col-span-6" title="Radius and elevation">
			<div className="grid gap-6 @md:grid-cols-2">
				<div
					className={cn(
						"flex flex-1 flex-col justify-between gap-6 rounded-(--radius-panel) p-4",
						panelClass(tokens)
					)}
				>
					<p className="text-[13px] leading-4">
						Panel, {radiusLabel(radiusPx.panel)}
					</p>
					<div className="flex flex-col items-start gap-3">
						<p className="flex h-10 w-full items-center rounded-(--radius-field) border border-input bg-card px-3 text-[13px] leading-4">
							Field, {radiusLabel(radiusPx.field)}
						</p>
						<p className="flex h-10 items-center rounded-(--radius-control) bg-primary px-4 text-[13px] leading-4 text-primary-foreground">
							Control, {radiusLabel(radiusPx.control)}
						</p>
						<p className="rounded-(--radius-badge) bg-accent-tint px-2 py-0.5 text-xs leading-4 text-accent-ink">
							Badge, {radiusLabel(radiusPx.badge)}
						</p>
					</div>
				</div>

				<div className="flex flex-col gap-6">
					<figure className="flex flex-col gap-3">
						<div
							className={cn(
								"h-16 rounded-(--radius-panel)",
								panelClass(tokens)
							)}
						/>
						<figcaption className="text-[13px] leading-5 text-muted-foreground">
							<span className="text-foreground">At rest.</span>{" "}
							{AT_REST[elevation.strategy]}
						</figcaption>
					</figure>
					<figure className="flex flex-col gap-3">
						<div className="h-16 rounded-(--radius-panel) border border-border bg-card shadow-(--shadow-overlay)" />
						<figcaption className="mt-2 text-[13px] leading-5 text-muted-foreground">
							<span className="text-foreground">Floating.</span>{" "}
							{elevation.overlay
								? `A ${elevation.overlay.blur}px shadow lifts menus and sheets.`
								: "Same edge, no shadow."}
						</figcaption>
					</figure>
				</div>
			</div>
		</SheetModule>
	);
}
