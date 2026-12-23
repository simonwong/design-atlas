# Agent skills

This repository vendors a subset of [mattpocock/skills](https://github.com/mattpocock/skills) (MIT, notice in `.agents/skills/LICENSE-mattpocock-skills`). Skills are plain Markdown (`SKILL.md` plus reference files), so any agent that reads skills can use them.

## Where they live

- `.agents/skills/<name>/`: the files, committed. Tool-agnostic location.
- `.claude/skills/<name>`: symlinks into `.agents/skills/` so Claude Code finds them.
- Repo-specific config the skills read: `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md`, `docs/agents/domain.md`, and the `## Agent skills` section of `AGENTS.md`. `/setup-matt-pocock-skills` maintains these; edit them directly to change the tracker or labels.

Skills marked "you" below are invoked only by typing the slash command; the others the agent may also load on its own when the task matches.

## The default loop

1. `/grill-with-docs`: interview that sharpens the idea and records terms in `CONTEXT.md` and decisions in `docs/adr/`.
2. Optional detour: `/handoff` → `/prototype` in a fresh session → `/handoff` back.
3. Multi-session work: `/to-spec` (spec issue) → `/to-tickets` (tracer-bullet tickets with blocking edges) → `/implement` per ticket, each in a fresh session. Single-session work: `/implement` directly.
4. `/implement` drives `/tdd`, runs typecheck and tests, ends with `/code-review`, then commits.

Keep steps 1 to 3 in one context window. Run `/ask-matt` when unsure which skill fits.

## Vendored skills

| Skill | Invoked by | Purpose |
| --- | --- | --- |
| `ask-matt` | you | Router: which skill or flow fits the situation. |
| `grill-with-docs` | you | Relentless interview on a plan; updates `CONTEXT.md` and ADRs as terms and decisions settle. |
| `grill-me` | you | Same interview without writing any docs (for plans outside a repo). |
| `grilling` | agent | The interview primitive both grill skills run. |
| `domain-modeling` | agent | Maintains the ubiquitous language in `CONTEXT.md` and writes ADRs. |
| `to-spec` | you | Turns the conversation into a spec and publishes it to the issue tracker (`ready-for-agent`). |
| `to-tickets` | you | Splits a spec into tracer-bullet tickets with blocking edges and publishes them. |
| `implement` | you | Builds a spec or ticket: `/tdd`, typecheck, tests, `/code-review`, commit. |
| `tdd` | agent | Red-green loop and what makes a test worth keeping. |
| `code-review` | agent | Reviews a diff against a fixed point on two axes: repo standards and the originating spec. |
| `diagnosing-bugs` | agent | Hard bugs and regressions: build a failing feedback loop, then fix with a regression test. |
| `prototype` | agent | Throwaway code to answer one design question (logic/state or UI). |
| `research` | agent | Background agent reads primary sources and writes a cited Markdown note. |
| `codebase-design` | agent | Deep-module vocabulary: module, interface, seam, depth. |
| `improve-codebase-architecture` | you | Scans for deepening opportunities, reports them, then grills the one you pick. |
| `triage` | you | Moves incoming issues and PRs through the triage labels; writes agent-ready briefs. |
| `wayfinder` | you | Charts an effort too large for one session as investigation tickets. |
| `handoff` | you | Compacts the session into a handoff file for a fresh session. |
| `teach` | you | Teaches a concept over several sessions using a stateful workspace. |
| `setup-matt-pocock-skills` | you | Configures issue tracker, triage labels and domain-doc layout. Already run for this repo. |
| `writing-great-skills` | you | Reference for writing and editing skills. |

The `/code-review` standards axis reads the repo's documented standards: `AGENTS.md` and `docs/architectures/`.

## Update

```bash
npx skills@latest add mattpocock/skills  # re-vendor, or pick up skills added upstream
```

Review the diff under `.agents/skills/` and commit it alone (`chore(skills): update mattpocock skills`). Check that `.claude/skills/` symlinks still point into `.agents/skills/` and that the files in `docs/agents/` still match what the updated skills expect.

Install the skills one way only. If you also install the `mattpocock-skills` Claude Code plugin, every skill appears twice.
