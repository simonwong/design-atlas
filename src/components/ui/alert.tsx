import type * as React from "react";

import { cn } from "@/lib/utils";

const PREFIX = {
	error: "Error:",
	notice: "Note:",
} as const;

interface AlertProps extends React.ComponentProps<"div"> {
	// error: destructive edge and prefix, role="alert".
	// notice: neutral inline message.
	variant?: keyof typeof PREFIX;
	// Optional control on the right, e.g. a Retry or Dismiss button.
	action?: React.ReactNode;
}

function Alert({
	action,
	children,
	className,
	variant = "notice",
	...props
}: AlertProps) {
	return (
		<div
			className={cn(
				"flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border bg-card px-4 py-3 text-sm text-foreground",
				variant === "error" && "border-destructive",
				className
			)}
			data-slot="alert"
			data-variant={variant}
			role={variant === "error" ? "alert" : undefined}
			{...props}
		>
			<p className="m-0 min-w-0 flex-1 leading-[1.6]">
				<span
					className={cn(
						"mr-1.5 font-semibold",
						variant === "error" && "text-destructive"
					)}
				>
					{PREFIX[variant]}
				</span>
				{children}
			</p>
			{action}
		</div>
	);
}

export { Alert };
