import { Link } from "@tanstack/react-router";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Rendered inside the root layout, which has the header and <main>.
export function NotFound() {
	return (
		<div className="page-shell py-20 md:py-32">
			<h1 className="text-[clamp(38px,5vw,64px)] leading-[1.05] font-semibold tracking-[-0.038em] text-balance">
				Page not found
			</h1>
			<p className="mt-5 max-w-[48ch] text-base leading-relaxed text-ink-2">
				No entry lives at this address. Browse the libraries, or search the
				atlas from the header.
			</p>
			<div className="mt-8 flex flex-wrap gap-3">
				<Link className={cn(buttonVariants())} to="/components">
					Browse components
				</Link>
				<Link className={cn(buttonVariants({ variant: "outline" }))} to="/">
					Back to home
				</Link>
			</div>
		</div>
	);
}
