import { describe, expect, it } from "vitest";

import { parentSkill, skillName, withoutCopies } from "./sync-skills";

function skill(path: string, name: string, blob = path) {
	return { name, path, parent: null, blob };
}

describe(skillName, () => {
	it.each([
		["---\nname: alpha\ndescription: x\n---\nname: beta", "alpha"],
		["---\r\nname: 'alpha-2'\r\n---\r\n", "alpha-2"],
	])("reads the name from the frontmatter of %j", (source, name) => {
		expect(skillName(source)).toBe(name);
	});

	it("rejects a file without a name", () => {
		expect(() => skillName("# Alpha")).toThrow(/no one-line `name`/u);
	});
});

describe(parentSkill, () => {
	const paths = new Set(["a/SKILL.md", "a/b/c/SKILL.md", "d/SKILL.md"]);

	it("finds the closest folder that is a skill", () => {
		expect(parentSkill("a/b/c/SKILL.md", paths)).toBe("a/SKILL.md");
		expect(parentSkill("a/SKILL.md", paths)).toBeNull();
	});
});

describe(withoutCopies, () => {
	it("prefers the canonical folder, then the shortest path", () => {
		const kept = withoutCopies(
			[
				skill("cli/alpha/SKILL.md", "alpha"),
				skill("main/skills/alpha/SKILL.md", "alpha"),
				skill("x/beta/SKILL.md", "beta", "same"),
				skill("x/long/beta/SKILL.md", "beta-copy", "same"),
			],
			"main/"
		);
		expect(kept.map(({ path }) => path)).toStrictEqual([
			"main/skills/alpha/SKILL.md",
			"x/beta/SKILL.md",
		]);
	});
});
