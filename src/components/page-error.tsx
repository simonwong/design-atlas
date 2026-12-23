import { Link, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Shown in place of a route that threw. The message stays out of the page: it
// may hold details that mean nothing to a visitor.
export function PageError({ reset }: ErrorComponentProps) {
	const router = useRouter();
	return (
		<div className="page-shell py-20 md:py-32" role="alert">
			<h1 className="text-[clamp(38px,5vw,64px)] leading-[1.05] font-semibold tracking-[-0.038em] text-balance">
				This page did not load
			</h1>
			<p className="mt-5 max-w-[48ch] text-base leading-relaxed text-ink-2">
				Something failed while the page was being drawn. The rest of the atlas
				still works.
			</p>
			<div className="mt-8 flex flex-wrap gap-3">
				<Button
					onClick={async () => {
						reset();
						// Runs the loaders again, so an old error is not shown twice.
						await router.invalidate();
					}}
				>
					Try again
				</Button>
				<Link className={cn(buttonVariants({ variant: "outline" }))} to="/">
					Back to home
				</Link>
			</div>
		</div>
	);
}
