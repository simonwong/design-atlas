import type { ReactNode } from "react";

interface PageHeaderProps {
	title: string;
	intro: ReactNode;
}

// Title block of a section index.
export function PageHeader({ intro, title }: PageHeaderProps) {
	return (
		<header className="page-shell pt-8 pb-5 md:pt-11 md:pb-6">
			<h1 className="text-[clamp(34px,3.2vw,46px)] leading-[1.08] font-semibold tracking-[-0.036em] text-balance break-words">
				{title}
			</h1>
			<p className="mt-3 max-w-[62ch] text-[17px] leading-6.5 text-pretty text-ink-2">
				{intro}
			</p>
		</header>
	);
}
