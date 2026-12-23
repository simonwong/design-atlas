import { CopyButton } from "@/components/atlas";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

import { guidelineExports } from "../lib/exports";
import { designMdFileName, designMdPath } from "../lib/guidelines";
import type { Guideline } from "../schemas";

interface GuidelineExportsProps {
	guideline: Guideline;
	className?: string;
}

// The guideline's tokens as files to paste into a project.
export function GuidelineExports({
	className,
	guideline,
}: GuidelineExportsProps) {
	return (
		<Tabs className={className} defaultValue={guidelineExports[0].id}>
			<TabsList aria-label="Export formats">
				{guidelineExports.map(({ id, label }) => (
					<TabsTab key={id} value={id}>
						{label}
					</TabsTab>
				))}
			</TabsList>
			{guidelineExports.map(({ generate, hint, id, label }) => {
				const text = generate(guideline);
				return (
					<TabsPanel key={id} value={id}>
						<div className="flex items-center justify-between gap-4 py-3">
							<p className="text-sm text-ink-2">{hint}</p>
							<div className="flex shrink-0 gap-2">
								{id === "design-md" ? (
									<a
										className={cn(
											buttonVariants({
												size: "sm",
												variant: "outline",
											})
										)}
										download={designMdFileName(guideline)}
										href={designMdPath(guideline.slug)}
									>
										Download .md
									</a>
								) : null}
								<CopyButton subject={label} value={text} />
							</div>
						</div>
						<pre
							className="max-h-120 overflow-auto rounded-2xl border border-border bg-card p-4 text-xs leading-5"
							// oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must be reachable by keyboard
							tabIndex={0}
						>
							<code>{text}</code>
						</pre>
					</TabsPanel>
				);
			})}
		</Tabs>
	);
}
