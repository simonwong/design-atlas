import { cn } from "@/lib/utils";

import { CopyButton } from "./copy-button";

interface CommandLineProps {
	command: string;
	// What the command does, for screen readers: "install command".
	subject: string;
	// Icon-only copy button, so more of the command fits.
	compact?: boolean;
	className?: string;
}

// A shell command with a copy button. Long commands scroll sideways.
export function CommandLine({
	className,
	command,
	compact = false,
	subject,
}: CommandLineProps) {
	return (
		<div
			className={cn(
				"flex items-center gap-2 rounded-md bg-muted py-1.5 pr-1.5 pl-3.5",
				className
			)}
		>
			<code
				className="min-w-0 flex-1 scroll-fade-x [scrollbar-width:none] overflow-x-auto overscroll-x-contain py-1.5 text-[13px] leading-5 whitespace-nowrap"
				// oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must be reachable by keyboard
				tabIndex={0}
			>
				{command}
			</code>
			<CopyButton
				className="shrink-0"
				iconOnly={compact}
				subject={subject}
				value={command}
			/>
		</div>
	);
}
