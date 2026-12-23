import {
	Alert02Icon,
	Copy01Icon,
	Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/copy-text";
import { cn } from "@/lib/utils";

type CopyState = "idle" | "copied" | "failed";

// Text on the button. At rest it is the button's own.
const LABELS: Partial<Record<CopyState, string>> = {
	copied: "Copied",
	failed: "Failed",
};

const ICONS = {
	idle: Copy01Icon,
	copied: Tick02Icon,
	failed: Alert02Icon,
} as const satisfies Record<CopyState, typeof Copy01Icon>;

const STATES = Object.keys(ICONS) as CopyState[];
const RESET_AFTER_MS = 2000;

interface CopyButtonProps {
	// Text put on the clipboard.
	value: string;
	// What is copied, for screen readers: "Copy DESIGN.md".
	subject: string;
	// Icon alone, for narrow places. The name moves to a tooltip.
	iconOnly?: boolean;
	// "lg" is the main button of a page, in ink.
	size?: "sm" | "lg";
	// Text at rest.
	children?: string;
	className?: string;
}

function announcement(state: CopyState, subject: string): string {
	if (state === "idle") {
		return "";
	}
	return state === "copied"
		? `${subject} copied`
		: "Copy failed. Select the text and copy it manually.";
}

export function CopyButton({
	children = "Copy",
	className,
	iconOnly = false,
	size = "sm",
	subject,
	value,
}: CopyButtonProps) {
	const [state, setState] = useState<CopyState>("idle");

	useEffect(() => {
		if (state === "idle") {
			return;
		}
		const timer = setTimeout(() => {
			setState("idle");
		}, RESET_AFTER_MS);
		return () => {
			clearTimeout(timer);
		};
	}, [state]);

	return (
		<>
			<Button
				aria-label={`Copy ${subject}`}
				className={cn(iconOnly && "w-8 px-0", className)}
				onClick={async () => {
					setState((await copyText(value)) ? "copied" : "failed");
				}}
				size={size === "lg" ? "default" : "sm"}
				title={iconOnly ? `Copy ${subject}` : undefined}
				type="button"
				variant={size === "lg" ? "default" : "outline"}
			>
				{/* Every state sits in one grid cell, so the widest sets the width and
				    one can melt into the next. */}
				<span aria-hidden="true" className="grid place-items-center">
					{STATES.map((name) => (
						<span
							className={cn(
								"col-start-1 row-start-1 transition-[opacity,scale,filter] duration-160 ease-out",
								name !== state && "scale-95 opacity-0 blur-[2px]"
							)}
							key={name}
						>
							{iconOnly ? (
								<HugeiconsIcon
									className="size-4"
									icon={ICONS[name]}
									strokeWidth={1.8}
								/>
							) : (
								(LABELS[name] ?? children)
							)}
						</span>
					))}
				</span>
			</Button>
			<output aria-live="polite" className="sr-only">
				{announcement(state, subject)}
			</output>
		</>
	);
}
