import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import type { DesignGuidelineTokens } from "../schemas";
import { SheetModule } from "./sheet-module";

const VARIANTS = {
	primary:
		"border-transparent bg-primary text-primary-foreground hover:bg-(--primary-hover) active:bg-(--primary-hover)",
	secondary:
		"border-input bg-card text-foreground hover:bg-muted active:bg-muted",
	ghost:
		"border-transparent text-accent-ink hover:bg-accent-tint active:bg-accent-tint",
} as const;

// Pinned copy of the focus ring, for a state that is otherwise hard to see.
export const PINNED_FOCUS =
	"[outline:var(--focus-width)_solid_var(--ring)] [outline-offset:var(--focus-offset)]";

interface SheetButtonProps extends ComponentProps<"button"> {
	variant?: keyof typeof VARIANTS;
}

function SheetButton({
	className,
	variant = "primary",
	...props
}: SheetButtonProps) {
	return (
		<button
			className={cn(
				"h-(--control-height) justify-self-start rounded-(--radius-control) border px-4 text-(length:--text-body) leading-none font-medium whitespace-nowrap transition-colors duration-(--duration-state-change) ease-(--ease-state-change) disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground",
				VARIANTS[variant],
				className
			)}
			{...props}
			type="button"
		/>
	);
}

export function ButtonModule({ tokens }: { tokens: DesignGuidelineTokens }) {
	const rows = [
		{ state: "Primary", button: <SheetButton>Save</SheetButton> },
		{
			state: "Hovered",
			button: <SheetButton className="bg-(--primary-hover)">Save</SheetButton>,
		},
		{
			state: "Focused",
			button: <SheetButton className={PINNED_FOCUS}>Save</SheetButton>,
		},
		{
			state: "Disabled",
			button: <SheetButton disabled>Save</SheetButton>,
		},
		{
			state: "Secondary",
			button: <SheetButton variant="secondary">Preview</SheetButton>,
		},
		{
			state: "Ghost",
			button: <SheetButton variant="ghost">Cancel</SheetButton>,
		},
	];
	return (
		<SheetModule
			className="@3xl:col-span-6"
			note={`${tokens.controlHeightPx}px high, with a ${tokens.focus.widthPx}px focus ring set ${tokens.focus.offsetPx}px away.`}
			title="Buttons"
		>
			{/* A container of its own: the columns follow this module, not the sheet.
			    The padding leaves room for the widest focus ring. */}
			<div className="@container">
				<ul className="grid grid-cols-2 gap-x-6 gap-y-6 p-1.5 @[460px]:grid-cols-3">
					{rows.map(({ button, state }) => (
						<li className="flex flex-col items-start gap-2.5" key={state}>
							{button}
							<span className="text-xs leading-4 text-muted-foreground">
								{state}
							</span>
						</li>
					))}
				</ul>
			</div>
		</SheetModule>
	);
}
