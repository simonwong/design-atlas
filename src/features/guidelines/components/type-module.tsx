import { typeSteps } from "../constants";
import { typeStepStyle } from "../lib/tokens";
import type { DesignGuidelineTokens } from "../schemas";
import { SheetModule } from "./sheet-module";

export function TypeModule({ tokens }: { tokens: DesignGuidelineTokens }) {
	return (
		<SheetModule className="@3xl:col-span-7" title="Typography">
			<ul className="flex flex-col divide-y divide-border border-t border-border">
				{typeSteps.map((step) => {
					const { label, lineHeightPx, sample, sizePx, weight } =
						tokens.typography[step];
					return (
						<li className="flex flex-col gap-3 py-5 last:pb-0" key={step}>
							<p
								className="break-words whitespace-pre-wrap"
								style={typeStepStyle(tokens, step)}
							>
								{sample}
							</p>
							<p className="flex flex-wrap justify-between gap-x-4 text-xs leading-4 text-muted-foreground">
								<span>{label}</span>
								<span className="[font-family:var(--font-mono)]">
									{sizePx}/{lineHeightPx}px, {weight}
								</span>
							</p>
						</li>
					);
				})}
			</ul>
		</SheetModule>
	);
}
