import { useEffect, useRef, useState } from "react";

interface Rect {
	x: number;
	width: number;
}

export function useSlidingIndicator(
	containerRef: React.RefObject<HTMLElement | null>
) {
	const [rect, setRect] = useState<Rect | null>(null);
	const rafRef = useRef(0);

	useEffect(() => {
		const el = containerRef.current;
		if (!el || typeof ResizeObserver === "undefined") {
			return;
		}
		const sync = () => {
			const active = el.querySelector<HTMLElement>('[aria-pressed="true"]');
			if (!active) {
				return;
			}
			const cRect = el.getBoundingClientRect();
			const aRect = active.getBoundingClientRect();
			const x = aRect.left - cRect.left + el.scrollLeft;
			const { width } = aRect;
			// The effect runs after every render, so an unchanged rect must not
			// cause another one.
			setRect((previous) =>
				previous?.x === x && previous.width === width ? previous : { width, x }
			);
		};
		rafRef.current = requestAnimationFrame(sync);
		const observer = new ResizeObserver(sync);
		observer.observe(el);
		return () => {
			cancelAnimationFrame(rafRef.current);
			observer.disconnect();
		};
	});

	return rect;
}
