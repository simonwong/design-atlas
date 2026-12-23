import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";

interface FitListProps {
	// What it is good for, or what it is not for.
	fits: boolean;
	items: readonly string[];
}

// Short answers to "does this suit me", with a check or a cross.
export function FitList({ fits, items }: FitListProps) {
	return (
		<section>
			<h2 className="text-[15px] leading-5.5 font-semibold">
				{fits ? "Good for" : "Not for"}
			</h2>
			<ul className="mt-1.5 space-y-1 text-[15px] leading-5.5 text-ink-2">
				{items.map((item) => (
					<li className="flex gap-2" key={item}>
						<HugeiconsIcon
							aria-hidden="true"
							className={cn(
								"mt-0.75 size-4 shrink-0",
								fits ? "text-accent-ink" : "text-muted-foreground"
							)}
							icon={fits ? Tick02Icon : Cancel01Icon}
							strokeWidth={2}
						/>
						<span className="text-pretty">{item}</span>
					</li>
				))}
			</ul>
		</section>
	);
}
