import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Buttons: 8px corners, flat 120ms color changes, no movement on hover and a
// slight give when pressed (`pressable` in src/styles.css).
// Focus uses the global cobalt outline from src/styles.css.
const buttonVariants = cva(
	"group/button inline-flex shrink-0 pressable items-center justify-center rounded-lg border border-transparent font-medium whitespace-nowrap select-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			variant: {
				// Primary: ink fill. One per view.
				default:
					"bg-primary text-primary-foreground hover:bg-primary/85 active:bg-primary/75 disabled:bg-well disabled:text-muted-foreground",
				outline:
					"border-input bg-card text-foreground hover:bg-accent active:bg-well disabled:border-border disabled:text-muted-foreground",
				ghost:
					"bg-transparent text-foreground hover:bg-accent active:bg-well disabled:text-muted-foreground",
				destructive:
					"bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/80 disabled:bg-well disabled:text-muted-foreground",
				link: "text-accent-ink underline underline-offset-4 hover:decoration-2",
			},
			size: {
				sm: "touch-target h-8 gap-1.5 px-3 text-[13px]",
				default: "h-10 gap-2 px-4 text-sm",
				lg: "h-12 gap-2 px-5 text-[15px]",
				icon: "size-10",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	}
);

function Button({
	className,
	variant,
	size,
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			className={cn(buttonVariants({ variant, size, className }))}
			data-slot="button"
			{...props}
		/>
	);
}

export { Button, buttonVariants };
