import type { ReactNode } from "react";

import { pictureFrameClass } from "@/components/atlas";
import { cn } from "@/lib/utils";

import { getCaptures } from "../lib/entries";
import type { Capture, CatalogEntry } from "../schemas";
import { CardClip } from "./clip";
import { SkillPicture } from "./skill-picture";

const imageClass =
	// The text styles show when the file cannot be loaded.
	"size-full object-cover text-sm text-muted-foreground";

interface PictureProps {
	// Width of the picture on the page, for the browser's choice of file.
	sizes: string;
	// Visible without scrolling: load it first.
	priority?: boolean;
}

// The page of the library in the theme of the atlas. Both are in the HTML and
// CSS shows one. Loading is always lazy, because browsers then skip the hidden
// one.
export function CapturePicture({
	capture,
	libraryName,
	priority = false,
	renderClip,
	sizes,
	slug,
}: PictureProps & {
	slug: string;
	libraryName: string;
	capture: Capture;
	// The recording that goes over the picture, when there is one.
	renderClip: (src: string) => ReactNode;
}) {
	return (["light", "dark"] as const).map((theme) => {
		const suffix = theme === "dark" ? "-dark" : "";
		const file = `/captures/${slug}/${capture.name}${suffix}`;
		return (
			<div
				className={
					theme === "dark" ? "hidden dark:contents" : "contents dark:hidden"
				}
				key={theme}
			>
				<img
					alt={`${libraryName}: ${capture.title}`}
					className={imageClass}
					decoding="async"
					fetchPriority={priority ? "high" : undefined}
					height={1080}
					loading="lazy"
					sizes={sizes}
					src={`${file}-1440.webp`}
					srcSet={`${file}-720.webp 720w, ${file}-1440.webp 1440w`}
					width={1440}
				/>
				{capture.clip ? renderClip(`${file}.mp4`) : null}
			</div>
		);
	});
}

export function PictureFrame({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	return <div className={cn(pictureFrameClass, className)}>{children}</div>;
}

// What a card opens with: the first capture of a library or the drawing of a
// skill pack. Inspiration sources have no picture.
export function EntryPicture({
	entry,
	...props
}: PictureProps & { entry: CatalogEntry }) {
	if (entry.type === "skill") {
		return <SkillPicture entry={entry} />;
	}
	const [capture] = getCaptures(entry.slug);
	return capture ? (
		<CapturePicture
			capture={capture}
			libraryName={entry.name}
			renderClip={(src) => <CardClip src={src} />}
			slug={entry.slug}
			{...props}
		/>
	) : null;
}

// The first capture of a library, small, for the search results.
export function CaptureThumbnail({ slug }: { slug: string }) {
	const [capture] = getCaptures(slug);
	return capture
		? (["light", "dark"] as const).map((theme) => (
				<img
					alt=""
					className={cn(
						"size-full object-cover",
						theme === "dark" ? "hidden dark:block" : "dark:hidden"
					)}
					height={120}
					key={theme}
					loading="lazy"
					src={`/captures/${slug}/${capture.name}${theme === "dark" ? "-dark" : ""}-160.webp`}
					width={160}
				/>
			))
		: null;
}
