import type { ReactNode } from "react";

import { pictureFrameClass } from "@/components/atlas";
import { cn } from "@/lib/utils";

import { getCaptures } from "../lib/entries";
import type { Capture, CatalogEntry } from "../schemas";
import { SkillPicture } from "./skill-picture";

export function clipSource(slug: string, { name }: Capture): string {
	return `/captures/${slug}/${name}.mp4`;
}

interface CaptureImageProps {
	slug: string;
	libraryName: string;
	capture: Capture;
	// Width of the picture on the page, for the browser's choice of file.
	sizes: string;
	// Visible without scrolling: load it first.
	priority?: boolean;
}

export function CaptureImage({
	capture,
	libraryName,
	priority = false,
	sizes,
	slug,
}: CaptureImageProps) {
	const file = `/captures/${slug}/${capture.name}`;
	return (
		<img
			alt={`${libraryName}: ${capture.title}`}
			// The text styles show when the file cannot be loaded.
			className="size-full object-cover text-sm text-muted-foreground"
			decoding="async"
			fetchPriority={priority ? "high" : undefined}
			height={1080}
			loading={priority ? "eager" : "lazy"}
			sizes={sizes}
			src={`${file}-1440.webp`}
			srcSet={`${file}-720.webp 720w, ${file}-1440.webp 1440w`}
			width={1440}
		/>
	);
}

// The first capture of a library, small, for the search results.
export function CaptureThumbnail({ slug }: { slug: string }) {
	const [capture] = getCaptures(slug);
	return capture ? (
		<img
			alt=""
			className="size-full object-cover"
			height={120}
			loading="lazy"
			src={`/captures/${slug}/${capture.name}-160.webp`}
			width={160}
		/>
	) : null;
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

// What a card or a detail page opens with: the first capture of a library or
// the drawing of a skill pack. Inspiration sources have no picture.
export function EntryPicture({
	entry,
	priority,
	sizes,
}: Pick<CaptureImageProps, "priority" | "sizes"> & { entry: CatalogEntry }) {
	if (entry.type === "skill") {
		return <SkillPicture entry={entry} />;
	}
	const [capture] = getCaptures(entry.slug);
	return capture ? (
		<CaptureImage
			capture={capture}
			libraryName={entry.name}
			priority={priority}
			sizes={sizes}
			slug={entry.slug}
		/>
	) : null;
}
