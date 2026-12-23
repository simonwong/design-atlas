import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type * as React from "react";

import { cn } from "@/lib/utils";

interface OutboundLinkProps extends Omit<
	React.ComponentProps<"a">,
	"href" | "rel" | "target"
> {
	href: string;
	// DesignAtlas's own referral link to the same page. When set, the link goes
	// there and is marked rel="sponsored", as Google asks.
	referralUrl?: string;
}

export function OutboundLink({
	children,
	className,
	href,
	referralUrl,
	...props
}: OutboundLinkProps) {
	return (
		<a
			{...props}
			className={cn("inline-flex items-center gap-1", className)}
			href={referralUrl ?? href}
			rel={
				referralUrl ? "sponsored noopener noreferrer" : "noopener noreferrer"
			}
			target="_blank"
		>
			{children}
			<HugeiconsIcon
				aria-hidden="true"
				className="size-4 shrink-0"
				icon={ArrowUpRight01Icon}
				strokeWidth={1.8}
			/>
			<span className="sr-only">(opens in a new tab)</span>
		</a>
	);
}
