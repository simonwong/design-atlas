import type { ReactNode } from "react";

// 4:3 drawing area that scales with its frame, text included.
export function Canvas({
	background,
	children,
	label,
}: {
	background: string;
	children: ReactNode;
	label: string;
}) {
	return (
		<svg
			aria-label={label}
			className="block size-full font-sans"
			// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a drawing made of SVG elements cannot be an <img>
			role="img"
			style={{ background }}
			viewBox="0 0 1200 900"
		>
			{children}
		</svg>
	);
}
