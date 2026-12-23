import { sectionHeadingClass } from "@/components/atlas";

import { packSkillCount, packSkillGroups } from "../lib/pack-skills";
import type { PackSkillGroup } from "../lib/pack-skills";
import type { DesignSkill } from "../schemas";
import { OutboundLink } from "./outbound-link";

function SkillRows({
	heading: Heading = "h3",
	skills,
}: Pick<PackSkillGroup, "skills"> & { heading?: "h3" | "h4" }) {
	return (
		<ul className="divide-y border-y">
			{skills.map(({ does, name, url, when }) => (
				<li
					className="grid grid-cols-1 gap-x-8 gap-y-1.5 py-4.5 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,5fr)]"
					key={url}
				>
					<Heading className="text-[17px] leading-6 font-semibold tracking-[-0.012em]">
						<OutboundLink
							aria-label={`${name}: open SKILL.md on GitHub (opens in a new tab)`}
							className="touch-target wrap-anywhere underline-offset-4 transition-colors hover:text-accent-ink hover:underline active:text-accent-ink"
							href={url}
						>
							{name}
						</OutboundLink>
					</Heading>
					<p className="text-base leading-6 text-pretty">{does}</p>
					<p className="text-[15px] leading-6 text-pretty text-ink-2">{when}</p>
				</li>
			))}
		</ul>
	);
}

// Every skill in a pack, with a link to its source file.
export function PackSkillList({ entry }: { entry: DesignSkill }) {
	const count = packSkillCount(entry);
	const [direct, ...nested] = packSkillGroups(entry);
	if (!direct) {
		return null;
	}
	return (
		<section>
			<h2 className={sectionHeadingClass}>
				{count === 1 ? "The skill" : `All ${count} skills`}
			</h2>
			<p className="mt-2 mb-7 max-w-[62ch] text-[17px] leading-6.5 text-ink-2">
				{nested.length > 0
					? `Use the first ${direct.skills.length === 1 ? "one" : direct.skills.length} directly. The other ${count - direct.skills.length} are called on when a job needs them.`
					: "What it does, when to use it, and the source file behind each name."}
			</p>
			<SkillRows skills={direct.skills} />
			{nested.map(({ parent, skills }) => (
				<div className="mt-12" key={parent}>
					<h3 className="mb-4 text-xl font-semibold tracking-[-0.02em]">
						Called on by {parent}
					</h3>
					<SkillRows heading="h4" skills={skills} />
				</div>
			))}
		</section>
	);
}
