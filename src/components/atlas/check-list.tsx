import { listHeadingClass } from "./class-names";

interface CheckListProps {
	heading: string;
	items: readonly string[];
}

// A titled list of short statements, set apart by space.
export function CheckList({ heading, items }: CheckListProps) {
	return (
		<section>
			<h2 className={listHeadingClass}>{heading}</h2>
			<ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-2">
				{items.map((item) => (
					<li key={item}>{item}</li>
				))}
			</ul>
		</section>
	);
}
