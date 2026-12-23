import { BASE_UNIT_PX } from "../lib/tokens";
import type { DesignGuidelineTokens } from "../schemas";
import { SheetModule } from "./sheet-module";

export function SpacingModule({ tokens }: { tokens: DesignGuidelineTokens }) {
	return (
		<SheetModule
			className="@3xl:col-span-5"
			note={`Every gap is a multiple of ${BASE_UNIT_PX}px. Bars are drawn at actual size.`}
			title="Spacing"
		>
			<ul className="flex flex-1 flex-col justify-between gap-3">
				{tokens.spacingPx.map((px) => (
					<li className="flex items-center gap-4" key={px}>
						<span className="w-10 text-right [font-family:var(--font-mono)] text-xs leading-4 text-muted-foreground tabular-nums">
							{px}px
						</span>
						<span
							aria-hidden="true"
							className="h-5 bg-accent-ink"
							style={{ width: `var(--space-${px / BASE_UNIT_PX})` }}
						/>
					</li>
				))}
			</ul>
		</SheetModule>
	);
}
