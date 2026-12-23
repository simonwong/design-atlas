import {
	Add01Icon,
	ArrowRight01Icon,
	Home01Icon,
	Image01Icon,
	MusicNote01Icon,
	Search01Icon,
	StarIcon,
	Tick02Icon,
	UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { DesignGuidelineTokens } from "../schemas";

// One small screen per system, drawn with its own colors, type and shapes, so
// the five cards are told apart at a glance. Decoration: the card's link is
// `aria-hidden` here. One spacing unit is 1cqw; write
// other lengths in cqw (1px = 0.25cqw).

type IconData = typeof Add01Icon;

function Icon({ className, icon }: { className?: string; icon: IconData }) {
	return (
		<HugeiconsIcon
			className={cn("shrink-0", className)}
			icon={icon}
			strokeWidth={2}
		/>
	);
}

// Apple: inset grouped list under a translucent segmented bar.
function GroupedList() {
	const rows = [
		{ icon: Image01Icon, label: "Photos", value: "1,204" },
		{ icon: MusicNote01Icon, label: "Music", value: "86" },
		{ icon: StarIcon, label: "Favorites", value: "12" },
	];
	return (
		<div className="flex h-full flex-col px-7 pt-6">
			<p className="text-[8.5cqw] leading-none font-bold tracking-[-0.03em]">
				Library
			</p>
			<div className="mt-5 overflow-hidden rounded-[5cqw] bg-card">
				{rows.map(({ icon, label, value }, index) => (
					<div className="flex items-center gap-3 pl-4" key={label}>
						<span className="grid size-6.5 place-items-center rounded-[1.7cqw] bg-primary text-primary-foreground">
							<Icon className="size-4" icon={icon} />
						</span>
						<span
							className={cn(
								"flex h-11 flex-1 items-center gap-1.5 pr-4 text-[4.1cqw] tracking-[-0.01em]",
								index < rows.length - 1 && "border-b"
							)}
						>
							<span className="flex-1">{label}</span>
							<span className="text-muted-foreground">{value}</span>
							<Icon
								className="size-3.5 text-muted-foreground"
								icon={ArrowRight01Icon}
							/>
						</span>
					</div>
				))}
			</div>
			<div className="absolute inset-x-13 bottom-4 flex rounded-full bg-card/60 p-1 text-[3.6cqw] font-medium shadow-[0_2cqw_6cqw_rgb(0_0_0/14%)] ring-[0.25cqw] ring-black/6 backdrop-blur-[2.5cqw]">
				{["Day", "Week", "Month"].map((label, index) => (
					<span
						className={cn(
							"flex h-8.5 flex-1 items-center justify-center rounded-full",
							index === 1 && "bg-foreground/10 text-accent-ink"
						)}
						key={label}
					>
						{label}
					</span>
				))}
			</div>
		</div>
	);
}

// Web: a dense monochrome table with a sharp command row.
function CommandRow() {
	const rows = [
		["4f2a91c", "main", "1,204 ms"],
		["b07e3d8", "preview", "986 ms"],
		["91ac552", "preview", "1,117 ms"],
	];
	return (
		<div className="flex h-full flex-col px-7 pt-6">
			<div className="flex gap-5 border-b text-[3.7cqw] font-medium">
				{["Overview", "Activity", "Settings"].map((label, index) => (
					<span
						className={cn(
							"-mb-[0.25cqw] border-b-[0.5cqw] pb-3",
							index === 1
								? "border-foreground"
								: "border-transparent text-muted-foreground"
						)}
						key={label}
					>
						{label}
					</span>
				))}
			</div>
			<div className="mt-5 flex h-11 items-center gap-2.5 rounded-[1.5cqw] border border-foreground bg-card pr-1.5 pl-3.5 text-[3.8cqw]">
				<span className="flex-1 text-muted-foreground">Deploy a branch…</span>
				<span className="flex h-8 items-center rounded-[1cqw] bg-primary px-3.5 text-[3.5cqw] font-medium text-primary-foreground">
					Deploy
				</span>
			</div>
			<div className="mt-3 [font-family:var(--font-mono)] text-[3.1cqw] tabular-nums">
				{rows.map(([hash, branch, time]) => (
					<div className="flex h-8.5 items-center border-b" key={hash}>
						<span className="w-24">{hash}</span>
						<span className="flex-1 text-muted-foreground">{branch}</span>
						<span>{time}</span>
					</div>
				))}
			</div>
		</div>
	);
}

// Material: pill chips, a tonal card, a floating action button and the
// navigation bar.
function TonalScreen() {
	const destinations = [
		{ icon: Home01Icon, label: "Home" },
		{ icon: Image01Icon, label: "Trips" },
		{ icon: StarIcon, label: "Saved" },
		{ icon: UserIcon, label: "Profile" },
	];
	return (
		<div className="flex h-full flex-col">
			<div className="flex gap-2.5 px-6 pt-6 text-[3.5cqw] font-medium">
				<span className="flex h-9 items-center gap-1.5 rounded-[2cqw] bg-accent-tint px-3.5 text-accent-ink">
					<Icon className="size-4" icon={Tick02Icon} />
					This week
				</span>
				<span className="flex h-9 items-center rounded-[2cqw] border border-input px-3.5">
					Shared
				</span>
				<span className="flex h-9 items-center rounded-[2cqw] border border-input px-3.5">
					Offline
				</span>
			</div>
			<div className="relative mx-6 mt-4 flex-1 rounded-t-[4cqw] bg-accent-tint px-5 pt-5">
				<p className="text-[7cqw] leading-none">Good morning</p>
				<p className="mt-2.5 text-[3.6cqw] text-muted-foreground">
					Two trips this month
				</p>
				<span className="absolute right-4 bottom-3.5 grid size-14 place-items-center rounded-[4cqw] bg-primary text-primary-foreground shadow-[0_1cqw_3cqw_rgb(0_0_0/24%)]">
					<Icon className="size-7" icon={Add01Icon} />
				</span>
			</div>
			<div className="grid h-19 shrink-0 grid-cols-4 items-center bg-muted px-4 text-center text-[2.9cqw] font-medium">
				{destinations.map(({ icon, label }, index) => (
					<span className="flex flex-col items-center gap-1" key={label}>
						<span
							className={cn(
								"grid h-7.5 w-14 place-items-center rounded-full",
								index === 0 && "bg-accent-tint text-accent-ink"
							)}
						>
							<Icon className="size-5" icon={icon} />
						</span>
						{label}
					</span>
				))}
			</div>
		</div>
	);
}

// Precision dark: the command menu, hairline rows with their shortcuts.
function CommandMenu() {
	const rows = [
		["ATL-318", "Importer drops empty rows", "↵"],
		["ATL-302", "Assign to cycle", "C"],
		["ATL-297", "Set priority", "P"],
		["ATL-291", "Copy branch name", "⌘."],
	];
	return (
		<div className="h-full px-7 pt-7">
			<div className="overflow-hidden rounded-[2.5cqw] border border-input/70 bg-card shadow-[0_4cqw_12cqw_-2cqw_rgb(0_0_0/60%)]">
				<div className="flex h-11 items-center gap-2.5 border-b px-3.5 text-[3.6cqw] text-muted-foreground">
					<Icon className="size-4" icon={Search01Icon} />
					<span className="flex-1">Type a command</span>
					<span className="rounded-[1cqw] border px-1.5 [font-family:var(--font-mono)] text-[2.9cqw] leading-5">
						⌘K
					</span>
				</div>
				{rows.map(([id, label, key], index) => (
					<div
						className={cn(
							"flex h-9.5 items-center gap-3 border-b px-3.5 text-[3.4cqw] last:border-b-0",
							index === 0 && "bg-accent-tint text-accent-ink"
						)}
						key={id}
					>
						<span
							className={cn(
								"[font-family:var(--font-mono)] text-[2.8cqw]",
								index > 0 && "text-muted-foreground"
							)}
						>
							{id}
						</span>
						<span className="flex-1">{label}</span>
						<span className="[font-family:var(--font-mono)] text-[2.8cqw] text-muted-foreground">
							{key}
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

// Swiss editorial: a frosted header, one filled filter pill and a row of tonal
// cards. The small controls on the cards bring the only color.
function CatalogGrid() {
	const cards = [
		{
			label: "Buttons",
			drawing: (
				<span className="flex h-7 items-center rounded-[2cqw] bg-primary px-3 text-[2.8cqw] font-medium text-primary-foreground">
					Continue
				</span>
			),
		},
		{
			label: "Switches",
			drawing: (
				<span className="flex h-7 w-12 items-center justify-end rounded-full bg-accent-ink p-1">
					<span className="size-5 rounded-full bg-background" />
				</span>
			),
		},
		{
			label: "Sliders",
			drawing: (
				<span className="flex h-1.5 w-16 items-center rounded-full bg-foreground/15">
					<span className="h-full w-9 rounded-full bg-foreground" />
					<span className="-ml-1.5 size-4 rounded-full bg-background shadow-[0_0.5cqw_1.5cqw_rgb(0_0_0/24%)]" />
				</span>
			),
		},
	];
	return (
		<div className="flex h-full flex-col px-7 pt-5">
			<div className="flex items-center gap-4 text-[3.1cqw] text-muted-foreground">
				<span className="size-4 rounded-[1.1cqw] bg-foreground" />
				<span className="font-medium text-foreground">Components</span>
				<span>Guidelines</span>
				<span className="ml-auto flex h-6.5 w-22 items-center gap-1.5 rounded-full bg-muted px-2.5 text-[2.7cqw]">
					<Icon className="size-3" icon={Search01Icon} />
					Search
				</span>
			</div>
			<p className="mt-5.5 font-(family-name:--font-display) text-[9.5cqw] leading-none font-semibold tracking-[-0.035em]">
				See it first
			</p>
			<div className="mt-4 flex items-center gap-1 text-[2.9cqw]">
				<span className="flex h-6.5 items-center rounded-full bg-primary px-3 text-primary-foreground">
					All
				</span>
				<span className="px-3">Full sets</span>
				<span className="px-3">Unstyled</span>
			</div>
			<div className="mt-3.5 grid grid-cols-3 gap-3 text-[3.1cqw] font-medium">
				{cards.map(({ drawing, label }) => (
					<span className="flex flex-col gap-2" key={label}>
						<span className="grid h-18 place-items-center rounded-[3cqw] bg-muted">
							{drawing}
						</span>
						{label}
					</span>
				))}
			</div>
		</div>
	);
}

const VIGNETTES = {
	"tab-bar": GroupedList,
	"url-tabs": CommandRow,
	"navigation-bar": TonalScreen,
	"command-list": CommandMenu,
	"index-header": CatalogGrid,
} as const satisfies Record<
	DesignGuidelineTokens["navigation"]["pattern"],
	() => ReactNode
>;

export function GuidelineVignette({
	pattern,
}: Pick<DesignGuidelineTokens["navigation"], "pattern">) {
	const Vignette = VIGNETTES[pattern];
	return <Vignette />;
}
