import { Link } from "@tanstack/react-router";
import { useId } from "react";

import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

// Dark charcoal superellipse badge holding the enclosed rounded D·A monogram
// and focal dot. The same geometry and colors live in public/favicon.svg and
// docs/design/og-image.html; see docs/design/design-system.md. The badge is
// lighter on a dark page, as in the favicon.
const BADGE_PATH =
	"M16 .5C28.6 .5 31.5 3.4 31.5 16S28.6 31.5 16 31.5 .5 28.6 .5 16 3.4 .5 16 .5z";
const LETTER_PATH =
	"M8 2L17 2A13 13 0 0 1 30 15L30 17A13 13 0 0 1 17 30L8 30A6 6 0 0 1 2 24L2 8A6 6 0 0 1 8 2zM17.766 7.838L23.767 22.115A2.8 2.8 0 0 1 21.186 26L8.814 26A2.8 2.8 0 0 1 6.233 22.115L12.234 7.838A3 3 0 0 1 17.766 7.838z";

export function BrandMark({ className }: { className?: string }) {
	const id = useId();
	const bgId = `${id}-bg`;
	const rimId = `${id}-rim`;
	const markId = `${id}-mark`;

	return (
		<svg
			aria-hidden="true"
			className={cn("size-5 shrink-0", className)}
			viewBox="0 0 32 32"
		>
			<defs>
				<linearGradient
					gradientUnits="userSpaceOnUse"
					id={bgId}
					x1="16"
					x2="16"
					y1="0"
					y2="22"
				>
					<stop
						className="[stop-color:#2A2A30] dark:[stop-color:#3A3A42]"
						offset="0"
					/>
					<stop
						className="[stop-color:#141416] dark:[stop-color:#1D1D21]"
						offset="1"
					/>
				</linearGradient>
				<linearGradient
					gradientUnits="userSpaceOnUse"
					id={rimId}
					x1="6"
					x2="26"
					y1="0"
					y2="32"
				>
					<stop offset="0" stopColor="#FFFFFF" stopOpacity={0.42} />
					<stop offset="0.45" stopColor="#FFFFFF" stopOpacity={0.06} />
					<stop offset="1" stopColor="#FFFFFF" stopOpacity={0.12} />
				</linearGradient>
				<linearGradient
					gradientUnits="userSpaceOnUse"
					id={markId}
					x1="6"
					x2="26"
					y1="2"
					y2="30"
				>
					<stop offset="0" stopColor="#FFFFFF" />
					<stop offset="0.45" stopColor="#FFFFFF" />
					<stop offset="1" stopColor="#B4CBFF" />
				</linearGradient>
			</defs>
			<path d={BADGE_PATH} fill={`url(#${bgId})`} />
			<path
				d={BADGE_PATH}
				fill="none"
				stroke={`url(#${rimId})`}
				strokeWidth={0.6}
				transform="translate(.32 .32) scale(.98)"
			/>
			<g transform="translate(5.05 4.8) scale(.7)">
				<path d={LETTER_PATH} fill={`url(#${markId})`} fillRule="evenodd" />
				{/* Inside BrandLink the dot rises inside the A counter on hover. */}
				<circle
					className="transition-transform duration-200 ease-out motion-safe:group-hover/brand:-translate-y-[2.5px]"
					cx={15}
					cy={20}
					fill={`url(#${markId})`}
					r={3}
				/>
			</g>
		</svg>
	);
}

// Emblem and wordmark, linked to the home page.
export function BrandLink({ className }: { className?: string }) {
	return (
		<Link
			className={cn(
				"group/brand touch-target inline-flex w-fit items-center gap-[7px]",
				className
			)}
			to="/"
		>
			<BrandMark />
			<span className="text-[20px] leading-none font-semibold tracking-[-0.03em]">
				{site.name}
			</span>
		</Link>
	);
}
