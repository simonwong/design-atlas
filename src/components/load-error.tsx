import { Button } from "@/components/ui/button";

interface LoadErrorProps {
	// What did not load, e.g. "Search".
	subject: string;
	onRetry: () => void;
	onClose: () => void;
}

// Small notice for an overlay whose code did not arrive. A reload helps when a
// deploy replaced the file.
export function LoadError({ onClose, onRetry, subject }: LoadErrorProps) {
	return (
		<div
			className="fixed inset-x-4 top-18 z-50 mx-auto max-w-[420px] rounded-xl border bg-popover p-4 text-popover-foreground shadow-overlay"
			role="alert"
		>
			<p className="text-[15px] font-semibold">{subject} did not load</p>
			<p className="mt-1 text-sm leading-relaxed text-ink-2">
				Check your connection and try again. If it keeps failing, reload the
				page.
			</p>
			<div className="mt-4 flex flex-wrap gap-2">
				<Button onClick={onRetry} size="sm">
					Try again
				</Button>
				<Button
					onClick={() => {
						window.location.reload();
					}}
					size="sm"
					variant="outline"
				>
					Reload page
				</Button>
				<Button onClick={onClose} size="sm" variant="ghost">
					Close
				</Button>
			</div>
		</div>
	);
}
