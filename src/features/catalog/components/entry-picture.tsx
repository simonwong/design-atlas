import type { ReactNode } from "react";

import { pictureFrameClass } from "@/components/atlas";
import { cn } from "@/lib/utils";

import { getCaptures, getShareImage } from "../lib/entries";
import type { Capture, CatalogEntry } from "../schemas";
import { CardClip } from "./clip";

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
	wide = false,
}: {
	children: ReactNode;
	className?: string;
	// The shape of share images, 1200 × 630. Captures are 4:3.
	wide?: boolean;
}) {
	return (
		<div className={cn(pictureFrameClass, wide && "aspect-40/21", className)}>
			{children}
		</div>
	);
}

// The image a skill pack or an inspiration source publishes for links to it. It
// is the same in both themes.
export function SharePicture({
	entry,
	priority = false,
	sizes,
}: PictureProps & { entry: CatalogEntry }) {
	const file = `/share/${entry.slug}`;
	return (
		<img
			alt={`${entry.name}, as its own site presents it`}
			className={imageClass}
			decoding="async"
			fetchPriority={priority ? "high" : undefined}
			height={630}
			loading={priority ? "eager" : "lazy"}
			sizes={sizes}
			src={`${file}-1200.webp`}
			srcSet={`${file}-640.webp 640w, ${file}-1200.webp 1200w`}
			width={1200}
		/>
	);
}

// The picture on a card, in its frame.
export function CardPicture({
	entry,
	...props
}: PictureProps & { entry: CatalogEntry }) {
	const [capture] = getCaptures(entry.slug);
	return (
		<PictureFrame
			className="after:transition-[box-shadow] group-hover:after:inset-ring-accent-ink group-active:after:inset-ring-accent-ink"
			wide={!capture}
		>
			{capture ? (
				<CapturePicture
					capture={capture}
					libraryName={entry.name}
					renderClip={(src) => <CardClip src={src} />}
					slug={entry.slug}
					{...props}
				/>
			) : (
				<SharePicture entry={entry} {...props} />
			)}
		</PictureFrame>
	);
}

// The same picture, small, for the search results.
export function EntryThumbnail({
	entry: { slug },
}: {
	entry: Pick<CatalogEntry, "slug">;
}) {
	const [capture] = getCaptures(slug);
	const files = capture
		? [
				["dark:hidden", `/captures/${slug}/${capture.name}-160.webp`],
				[
					"hidden dark:block",
					`/captures/${slug}/${capture.name}-dark-160.webp`,
				],
			]
		: getShareImage(slug) && [["", `/share/${slug}-160.webp`]];
	return files?.map(([className, src]) => (
		<img
			alt=""
			className={cn("size-full object-cover", className)}
			height={120}
			key={src}
			loading="lazy"
			src={src}
			width={160}
		/>
	));
}
