import { contrastLevel, contrastRatio, formatRatio } from "@/lib/contrast";

import { colorRoles } from "../constants";
import type { DesignGuidelineTokens } from "../schemas";
import { SheetModule } from "./sheet-module";

type ContrastPair = DesignGuidelineTokens["contrastPairs"][number];

// Control edges and icons need 3:1 (WCAG 1.4.11), text needs 4.5:1.
function levelLabel(ratio: number, use: ContrastPair["use"]): string {
	if (use === "text") {
		return contrastLevel(ratio);
	}
	return ratio >= 3 ? "Edge AA" : "Fail";
}

export function ColorModule({ tokens }: { tokens: DesignGuidelineTokens }) {
	const { colors, contrastPairs } = tokens;
	return (
		<SheetModule
			className="@3xl:col-span-12"
			note="Fourteen roles, with measured contrast for the pairs in use."
			title="Color and contrast"
		>
			<div className="grid gap-8 @4xl:grid-cols-[3fr_2fr]">
				<ul className="grid grid-cols-2 gap-x-3 gap-y-5 @md:grid-cols-3 @xl:grid-cols-5">
					{colorRoles.map((role) => (
						<li className="min-w-0" key={role}>
							<span
								aria-hidden="true"
								className="block h-14 rounded-(--radius-control) border border-foreground/15"
								style={{ backgroundColor: colors[role].hex }}
							/>
							<p className="mt-2 text-[13px] leading-4 font-medium break-words">
								{role}
							</p>
							<p className="mt-0.5 text-xs leading-4 break-words text-muted-foreground">
								{colors[role].label}
							</p>
							<p className="mt-0.5 [font-family:var(--font-mono)] text-xs leading-4 text-muted-foreground">
								{colors[role].hex}
							</p>
						</li>
					))}
				</ul>
				<ul className="flex flex-col divide-y divide-border self-start border-y border-border">
					{contrastPairs.map(({ background, foreground, label, use }) => {
						const ratio = contrastRatio(
							colors[foreground].hex,
							colors[background].hex
						);
						return (
							<li className="flex items-center gap-3 py-2.5" key={label}>
								<span
									aria-hidden="true"
									className="grid h-10 w-14 shrink-0 place-items-center rounded-(--radius-badge) border border-foreground/15 text-lg font-semibold"
									style={{
										backgroundColor: colors[background].hex,
										color: colors[foreground].hex,
									}}
								>
									{use === "text" ? (
										"Aa"
									) : (
										<span className="h-5 w-8 rounded-[3px] border-2 border-current" />
									)}
								</span>
								<span className="min-w-0 flex-1 text-[13px] leading-4">
									{label}
								</span>
								<span className="shrink-0 text-right [font-family:var(--font-mono)] text-xs leading-4 tabular-nums">
									{formatRatio(ratio)}
									<span className="block text-muted-foreground">
										{levelLabel(ratio, use)}
									</span>
								</span>
							</li>
						);
					})}
				</ul>
			</div>
		</SheetModule>
	);
}
