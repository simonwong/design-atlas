import { PauseIcon, PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const videoClass =
	"absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-150 data-playing:opacity-100";
const badgeClass =
	"absolute right-3 bottom-3 grid place-items-center rounded-full bg-black/75 text-white ring-1 ring-white/25";

function reducesMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function start(video: HTMLVideoElement) {
	// React sets `muted` after mount only as a property on some browsers, and an
	// unmuted video may not start on its own.
	video.muted = true;
	try {
		await video.play();
	} catch {
		// Stopped before it had loaded. The picture stays.
	}
}

interface ClipProps {
	src: string;
}

// The recording on a card. It lies over the picture and plays while a mouse is
// on the card or the keyboard is, or once when a touch screen scrolls it into
// view. The badge says that there is something to play.
export function CardClip({ src }: ClipProps) {
	const ref = useRef<HTMLVideoElement>(null);
	const [playing, setPlaying] = useState(false);

	useEffect(() => {
		const video = ref.current;
		const card = video?.closest("a");
		if (!video || !card || reducesMotion()) {
			return;
		}
		// From the first frame each time. Not on pause: the clip is still fading
		// out then, and the jump would show.
		const play = () => {
			// The clip of the other theme.
			if (!video.checkVisibility()) {
				return;
			}
			video.currentTime = 0;
			start(video);
		};
		const controller = new AbortController();
		const { signal } = controller;
		if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
			const pause = () => {
				video.pause();
			};
			card.addEventListener("pointerenter", play, { signal });
			card.addEventListener("pointerleave", pause, { signal });
			card.addEventListener("focus", play, { signal });
			card.addEventListener("blur", pause, { signal });
			return () => {
				controller.abort();
			};
		}
		const observer = new IntersectionObserver(
			([entry]) => {
				if (entry?.isIntersecting) {
					play();
				} else {
					video.pause();
				}
			},
			{ threshold: 0.8 }
		);
		observer.observe(video);
		return () => {
			observer.disconnect();
		};
	}, []);

	return (
		<>
			<video
				aria-hidden="true"
				className={videoClass}
				data-playing={playing ? "" : undefined}
				muted
				onEnded={() => {
					setPlaying(false);
				}}
				onPause={() => {
					setPlaying(false);
				}}
				onPlaying={() => {
					setPlaying(true);
				}}
				playsInline
				preload="none"
				ref={ref}
				src={src}
				tabIndex={-1}
			/>
			<span
				aria-hidden="true"
				className={cn(
					badgeClass,
					"size-7 transition-opacity motion-reduce:hidden",
					playing && "opacity-0"
				)}
			>
				<HugeiconsIcon
					className="size-3.5"
					fill="currentColor"
					icon={PlayIcon}
				/>
			</span>
		</>
	);
}

// The recording on a detail page: it loops while in view, with a button to
// pause it. Under reduced motion it waits for that button.
export function ClipPlayer({ src, subject }: ClipProps & { subject: string }) {
	const ref = useRef<HTMLVideoElement>(null);
	// Paused by the visitor, so scrolling back does not start it again.
	const pausedByHand = useRef(false);
	const [playing, setPlaying] = useState(false);
	// The picture underneath shows until the first frame is there.
	const [started, setStarted] = useState(false);

	useEffect(() => {
		const video = ref.current;
		if (!video || reducesMotion()) {
			return;
		}
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry?.isIntersecting) {
					video.pause();
				} else if (!pausedByHand.current) {
					start(video);
				}
			},
			{ threshold: 0.4 }
		);
		observer.observe(video);
		return () => {
			observer.disconnect();
		};
	}, []);

	function toggle() {
		const video = ref.current;
		if (!video) {
			return;
		}
		pausedByHand.current = playing;
		if (playing) {
			video.pause();
		} else {
			start(video);
		}
	}

	return (
		<>
			<video
				aria-hidden="true"
				className={videoClass}
				data-playing={started ? "" : undefined}
				loop
				muted
				onPause={() => {
					setPlaying(false);
				}}
				onPlaying={() => {
					setPlaying(true);
					setStarted(true);
				}}
				playsInline
				preload="none"
				ref={ref}
				src={src}
				tabIndex={-1}
			/>
			<button
				aria-label={`${playing ? "Pause" : "Play"} the recording of ${subject}`}
				className={cn(
					badgeClass,
					"z-10 size-10 pressable hover:bg-black active:bg-black"
				)}
				onClick={toggle}
				type="button"
			>
				<HugeiconsIcon
					aria-hidden="true"
					className="size-4.5"
					fill="currentColor"
					icon={playing ? PauseIcon : PlayIcon}
				/>
			</button>
		</>
	);
}
