import { Drawer } from "@base-ui/react/drawer";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRef } from "react";

import { buttonVariants } from "@/components/ui/button";
import { focusMainContent } from "@/lib/main-content";
import { useMediaMatch } from "@/lib/use-media-match";
import { cn } from "@/lib/utils";

import { sheetBackdropClass, sheetClass } from "./class-names";
import { NavLinks } from "./nav-links";

export interface MobileMenuProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

// The navigation below 768px. SiteHeader loads it on demand, which is why this
// is the default export.
export default function MobileMenu({ onOpenChange, open }: MobileMenuProps) {
	const navigated = useRef(false);
	useMediaMatch("(min-width: 48rem)", () => {
		onOpenChange(false);
	});

	return (
		<Drawer.Root onOpenChange={onOpenChange} open={open} swipeDirection="up">
			<Drawer.Portal>
				{/* `starting:` animates the first opening too, when the menu mounts already
				    open. */}
				<Drawer.Backdrop
					className={cn(sheetBackdropClass, "md:hidden starting:opacity-0")}
				/>
				<Drawer.Viewport className="fixed inset-x-0 top-0 z-50 md:hidden">
					<Drawer.Popup
						className={cn(
							sheetClass,
							"max-h-dvh overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top)] pb-6 after:bottom-full motion-safe:data-ending-style:-translate-y-full motion-safe:data-starting-style:-translate-y-full motion-safe:starting:-translate-y-full"
						)}
						// Back to the menu button, or on to the page that was opened.
						finalFocus={() => {
							if (!navigated.current) {
								return true;
							}
							navigated.current = false;
							focusMainContent();
							return false;
						}}
					>
						<div className="page-shell flex h-15 items-center justify-between">
							<Drawer.Title className="text-[15px] font-semibold">
								Menu
							</Drawer.Title>
							<Drawer.Close
								aria-label="Close menu"
								className={cn(
									buttonVariants({ size: "icon", variant: "ghost" }),
									"-mr-2"
								)}
							>
								<HugeiconsIcon
									className="size-5"
									icon={Cancel01Icon}
									strokeWidth={1.8}
								/>
							</Drawer.Close>
						</div>
						<nav aria-label="Main" className="page-shell pt-2">
							<NavLinks
								className="-mx-3 space-y-1"
								linkClassName="block rounded-xl px-3 py-2.5 text-[28px] leading-snug tracking-[-0.025em] text-ink-2 transition-colors hover:bg-muted/70 hover:text-foreground active:bg-muted active:text-foreground aria-[current]:bg-muted aria-[current]:font-medium aria-[current]:text-foreground"
								onNavigate={() => {
									navigated.current = true;
									onOpenChange(false);
								}}
							/>
						</nav>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.Root>
	);
}
