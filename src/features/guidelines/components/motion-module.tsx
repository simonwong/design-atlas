import { useId, useState } from "react";

import { cn } from "@/lib/utils";

import { easingToCss } from "../lib/tokens";
import type { DesignGuidelineTokens, MotionToken } from "../schemas";
import { SheetModule } from "./sheet-module";

// The easing drawn in a 100 x 100 box: time to the right, progress up.
function curvePath([x1, y1, x2, y2]: MotionToken["easing"]): string {
	return `M0 100C${x1 * 100} ${100 - y1 * 100} ${x2 * 100} ${100 - y2 * 100} 100 0`;
}

function EaseBar({ token }: { token: MotionToken }) {
	const textId = useId();
	const [isAtEnd, setIsAtEnd] = useState(false);
	const { durationMs, easing, name, use } = token;
	return (
		<button
			aria-labelledby={textId}
			className="flex w-full items-center gap-4 py-4 text-left"
			onClick={() => {
				setIsAtEnd(!isAtEnd);
			}}
			onPointerEnter={(event) => {
				if (event.pointerType === "mouse") {
					setIsAtEnd(true);
				}
			}}
			onPointerLeave={(event) => {
				if (event.pointerType === "mouse") {
					setIsAtEnd(false);
				}
			}}
			type="button"
		>
			<svg
				aria-hidden="true"
				className="size-12 shrink-0 overflow-visible border-b border-l border-border text-accent-ink"
				fill="none"
				viewBox="0 0 100 100"
			>
				<path
					d={curvePath(easing)}
					stroke="currentColor"
					strokeWidth="2"
					vectorEffect="non-scaling-stroke"
				/>
			</svg>
			<span className="flex min-w-0 flex-1 flex-col gap-2" id={textId}>
				<span className="flex justify-between gap-3 text-[13px] leading-4">
					<span className="font-medium">{name}</span>
					<span className="[font-family:var(--font-mono)] text-xs tabular-nums">
						{durationMs}ms
					</span>
				</span>
				<span className="[container-type:inline-size] block h-3 rounded-full bg-muted">
					<span
						className={cn(
							"block size-3 rounded-full bg-accent-ink transition-transform",
							isAtEnd && "translate-x-[calc(100cqw-100%)]"
						)}
						style={{
							transitionDuration: `var(--duration-${name})`,
							transitionTimingFunction: `var(--ease-${name})`,
						}}
					/>
				</span>
				<span className="text-xs leading-4 text-muted-foreground">
					{use}
					<span className="block [font-family:var(--font-mono)]">
						{easingToCss(easing)}
					</span>
				</span>
			</span>
		</button>
	);
}

export function MotionModule({ tokens }: { tokens: DesignGuidelineTokens }) {
	return (
		<SheetModule
			className="@3xl:col-span-12"
			note="Hover or press a row to play it at its real speed."
			title="Motion"
		>
			<ul className="-mt-2 grid gap-x-10 @3xl:auto-cols-fr @3xl:grid-flow-col">
				{tokens.motion.map((token) => (
					<li className="border-t border-border" key={token.name}>
						<EaseBar token={token} />
					</li>
				))}
			</ul>
		</SheetModule>
	);
}
