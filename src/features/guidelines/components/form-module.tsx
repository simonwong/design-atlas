import { Checkbox } from "@base-ui/react/checkbox";
import { Switch } from "@base-ui/react/switch";
import { useId } from "react";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

import { PINNED_FOCUS } from "./button-module";
import { SheetModule } from "./sheet-module";

interface FieldProps extends ComponentProps<"input"> {
	label: string;
	error?: string;
}

function Field({ className, error, label, ...props }: FieldProps) {
	const id = useId();
	return (
		<div className="flex flex-col gap-1.5">
			<label className="text-[13px] leading-5 font-medium" htmlFor={id}>
				{label}
			</label>
			<input
				aria-describedby={error ? `${id}-error` : undefined}
				aria-invalid={error ? true : undefined}
				autoComplete="off"
				className={cn(
					"h-(--field-height) w-full min-w-0 rounded-(--radius-field) border border-input bg-card px-3 text-base text-foreground aria-invalid:border-destructive",
					className
				)}
				id={id}
				{...props}
			/>
			{error ? (
				<p
					className="text-[13px] leading-5 text-destructive"
					id={`${id}-error`}
				>
					{error}
				</p>
			) : null}
		</div>
	);
}

const TRANSITION =
	"duration-(--duration-state-change) ease-(--ease-state-change)";

export function FormModule() {
	const checkboxId = useId();
	const switchId = useId();
	return (
		<SheetModule
			className="bg-card @3xl:col-span-6"
			note="Try them: fields, checkbox and switch all work."
			title="Form controls"
		>
			<div className="grid gap-5 @md:grid-cols-2">
				<Field defaultValue="Field notes" label="Project name" />
				<Field
					className={PINNED_FOCUS}
					defaultValue="field-notes"
					label="Address, shown focused"
				/>
				<Field
					defaultValue="mira@studio"
					error="Add the part after the @, such as studio.com."
					inputMode="email"
					label="Email"
				/>
				<div className="flex flex-col justify-center gap-4">
					<div className="flex items-center gap-3">
						<Checkbox.Root
							className={cn(
								"relative grid size-5 shrink-0 place-items-center rounded-(--radius-badge) border border-input bg-card text-primary-foreground transition-colors after:absolute after:-inset-2.5 data-checked:border-primary data-checked:bg-primary",
								TRANSITION
							)}
							defaultChecked
							id={checkboxId}
						>
							<Checkbox.Indicator className="text-xs leading-none font-bold">
								✓
							</Checkbox.Indicator>
						</Checkbox.Root>
						<label className="text-sm" htmlFor={checkboxId}>
							Email me replies
						</label>
					</div>
					<div className="flex items-center gap-3">
						<Switch.Root
							className={cn(
								"relative flex h-6 w-10 shrink-0 items-center rounded-full border border-input bg-card px-0.5 transition-colors after:absolute after:-inset-2 data-checked:border-primary data-checked:bg-primary",
								TRANSITION
							)}
							defaultChecked
							id={switchId}
						>
							<Switch.Thumb
								className={cn(
									"size-4.5 rounded-full bg-input transition-transform data-checked:translate-x-4 data-checked:bg-primary-foreground",
									TRANSITION
								)}
							/>
						</Switch.Root>
						<label className="text-sm" htmlFor={switchId}>
							Public page
						</label>
					</div>
				</div>
			</div>
		</SheetModule>
	);
}
