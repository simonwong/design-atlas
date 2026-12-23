import { CopyButton } from "@/components/atlas";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { toDesignMd } from "../lib/exports";
import { designMdFileName, designMdPath } from "../lib/guidelines";
import type { Guideline } from "../schemas";

// The quickest way to use a guideline: take its DESIGN.md.
export function GuidelineFile({ guideline }: { guideline: Guideline }) {
	return (
		<div className="flex flex-wrap gap-2">
			<CopyButton size="lg" subject="DESIGN.md" value={toDesignMd(guideline)}>
				Copy file
			</CopyButton>
			<a
				className={cn(buttonVariants({ variant: "outline" }))}
				download={designMdFileName(guideline)}
				href={designMdPath(guideline.slug)}
			>
				Download
			</a>
		</div>
	);
}
