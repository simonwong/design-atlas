import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

import { cssVariables } from "../lib/tokens";
import type { Guideline } from "../schemas";
import { ButtonModule } from "./button-module";
import { ColorModule } from "./color-module";
import { FormModule } from "./form-module";
import { MotionModule } from "./motion-module";
import { NavigationModule } from "./navigation-module";
import { SpacingModule } from "./spacing-module";
import { SurfaceModule } from "./surface-module";
import { TypeModule } from "./type-module";

interface GuidelineSheetProps {
	guideline: Guideline;
	className?: string;
}

// The live sheet. The guideline's variables are set on the root, so
// `bg-card`, `text-foreground` and the rest resolve to its colors inside. Use
// only roles from `colorRoles` here; other site tokens would leak in.
export function GuidelineSheet({ className, guideline }: GuidelineSheetProps) {
	const { name, tokens } = guideline;
	const style = {
		...Object.fromEntries(cssVariables(tokens)),
		colorScheme: tokens.scheme,
		fontFamily: "var(--font-sans)",
	} as CSSProperties;
	return (
		<section
			aria-label={`${name} live sheet`}
			className={cn(
				"@container overflow-hidden rounded-2xl border border-border bg-border text-foreground [&_:focus-visible]:[outline-width:var(--focus-width)] [&_:focus-visible]:[outline-offset:var(--focus-offset)]",
				className
			)}
			style={style}
		>
			<h2 className="sr-only">Live sheet</h2>
			<div className="grid gap-px @3xl:grid-cols-12">
				<ColorModule tokens={tokens} />
				<TypeModule tokens={tokens} />
				<SpacingModule tokens={tokens} />
				<SurfaceModule tokens={tokens} />
				<ButtonModule tokens={tokens} />
				<FormModule />
				<NavigationModule tokens={tokens} />
				<MotionModule tokens={tokens} />
			</div>
		</section>
	);
}
