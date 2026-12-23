import { skillCopy, skillFiles } from "../data";
import type { DesignSkill } from "../schemas";

export interface PackSkill {
	name: string;
	does: string;
	when: string;
	// The SKILL.md at the commit the list was read from.
	url: string;
}

export interface PackSkillGroup {
	// Name of the skill that calls on these. Undefined for the skills that a
	// visitor installs and uses directly.
	parent?: string;
	skills: readonly PackSkill[];
}

type Pack = Pick<DesignSkill, "repo">;

export function packSkillCount({ repo }: Pack): number {
	return skillFiles[repo]?.skills.length ?? 0;
}

// Every skill of a pack: first the ones to use directly, then the ones that
// another skill calls on.
export function packSkillGroups({ repo }: Pack): PackSkillGroup[] {
	const pack = skillFiles[repo];
	if (!pack) {
		return [];
	}
	const nameByPath = new Map(pack.skills.map(({ name, path }) => [path, name]));
	const parents = [...new Set(pack.skills.map(({ parent }) => parent))];
	return parents.map((parent) => ({
		parent: parent ? nameByPath.get(parent) : undefined,
		skills: pack.skills
			.filter((skill) => skill.parent === parent)
			.map(({ name, path }) => {
				const copy = skillCopy[`${repo}/${path}`];
				return {
					name,
					does: copy?.does ?? "",
					when: copy?.when ?? "",
					url: `https://github.com/${repo}/blob/${pack.commit}/${path}`,
				};
			}),
	}));
}
