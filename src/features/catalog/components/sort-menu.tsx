import { Select } from "@base-ui/react/select";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { cn } from "@/lib/utils";

import { chipClass } from "../lib/chip-class";

const LATEST = "latest";
const ITEMS = [
	{ value: LATEST, label: "Latest" },
	{ value: "popular", label: "Most popular" },
] as const;

interface SortMenuProps {
	// Undefined is the default order.
	sort: string | undefined;
	onSortChange: (sort: string | undefined) => void;
}

export function SortMenu({ onSortChange, sort }: SortMenuProps) {
	return (
		<Select.Root
			items={ITEMS}
			// The page behind stays scrollable, like behind the filter menus.
			modal={false}
			onValueChange={(value) => {
				onSortChange(value === LATEST ? undefined : (value ?? undefined));
			}}
			value={sort ?? LATEST}
		>
			<Select.Trigger
				aria-label="Sort"
				className={cn(chipClass, "-mr-3.5 data-popup-open:bg-muted")}
			>
				<Select.Value />
				<Select.Icon>
					<HugeiconsIcon
						aria-hidden="true"
						className="size-4"
						icon={ArrowDown01Icon}
						strokeWidth={2}
					/>
				</Select.Icon>
			</Select.Trigger>
			<Select.Portal>
				<Select.Positioner
					align="end"
					alignItemWithTrigger={false}
					className="z-50"
					sideOffset={6}
				>
					<Select.Popup className="w-60 origin-(--transform-origin) rounded-lg border bg-popover p-1.5 shadow-overlay transition-[opacity,scale] duration-180 ease-out outline-none data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-120 data-instant:duration-0 data-starting-style:scale-97 data-starting-style:opacity-0">
						{ITEMS.map(({ label, value }) => (
							<Select.Item
								className="flex h-11 cursor-default items-center gap-2.5 rounded-md px-2.5 text-sm outline-none select-none data-highlighted:bg-accent xl:h-9"
								key={value}
								value={value}
							>
								<Select.ItemText className="flex-1">{label}</Select.ItemText>
								{value === "popular" ? (
									<span
										aria-hidden="true"
										className="text-xs text-muted-foreground"
									>
										GitHub stars
									</span>
								) : null}
								<span className="grid size-4 place-items-center text-accent-ink">
									<Select.ItemIndicator>
										<HugeiconsIcon
											aria-hidden="true"
											className="size-4"
											icon={Tick02Icon}
											strokeWidth={2.4}
										/>
									</Select.ItemIndicator>
								</span>
							</Select.Item>
						))}
					</Select.Popup>
				</Select.Positioner>
			</Select.Portal>
		</Select.Root>
	);
}
