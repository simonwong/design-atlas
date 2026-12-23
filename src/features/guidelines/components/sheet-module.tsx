import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SheetModuleProps {
	title: string;
	// One line on how to read the module.
	note?: string;
	className?: string;
	children: ReactNode;
}

// One cell of the sheet. Styles read the guideline's variables, which
// GuidelineSheet sets on the root.
export function SheetModule({
	children,
	className,
	note,
	title,
}: SheetModuleProps) {
	return (
		<section
			className={cn("flex min-w-0 flex-col gap-6 bg-background p-5", className)}
		>
			<header className="flex flex-col gap-1">
				<h3 className="text-[15px] leading-5 font-semibold">{title}</h3>
				{note ? (
					<p className="max-w-[60ch] text-[13px] leading-5 text-muted-foreground">
						{note}
					</p>
				) : null}
			</header>
			{children}
		</section>
	);
}
