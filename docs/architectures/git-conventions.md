# Git conventions

Commits follow [Conventional Commits 1.0](https://www.conventionalcommits.org/en/v1.0.0/) and are atomic. Nothing enforces the message format locally (no commit hooks); CI enforces the code: `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Message format

```text
<type>(<scope>)!: <description>

<body: why the change was made>

<footers>
```

- **Types:**

  | Type | Use for |
  | --- | --- |
  | `feat` | new user-facing behaviour |
  | `fix` | bug fix |
  | `docs` | documentation only |
  | `style` | formatting, no behaviour change |
  | `refactor` | code change that neither fixes a bug nor adds behaviour |
  | `perf` | performance improvement |
  | `test` | adding or fixing tests only |
  | `build` | dependencies, build config, package scripts |
  | `ci` | CI workflow |
  | `chore` | maintenance that fits nothing above (tooling config) |
  | `revert` | reverts a commit; body names the reverted SHA |

- **Scope** (optional): the feature or area name, e.g. `catalog`, `search`, `seo`, `deps`. Use the directory name from `src/features/`.
- **Header:** at most 72 characters, imperative mood ("add", not "added"/"adds"), lowercase after the colon, no trailing period.
- **Body:** explain why, and what a reviewer can't see in the diff. Wrap at 72 columns. Skip it for self-explanatory changes.
- **Breaking changes:** add `!` after the type/scope, and a `BREAKING CHANGE: <what breaks and how to migrate>` footer (uppercase).
- **References:** footers such as `Closes #12` or `Refs #12` link the issue; `/code-review` uses them to find the spec.

## Atomic commits

An atomic commit is one logical change that builds and passes tests on its own and can be reverted alone.

- Put tests in the same commit as the code they cover.
- Separate refactors from behaviour changes: move or rename first, then change behaviour.
- If the description needs "and", split the commit.
- Split a mixed working tree with `git add -p` (`s` splits a hunk, `e` edits it). For a new file, `git add -N <file>` first, then `git add -p <file>`.
- Check each commit before moving on: `git stash --keep-index`, run `pnpm typecheck && pnpm test`, `git stash pop`.

## Generated files

Commit generated output in the same commit as the source change that produced it:

| Source change | Generated file |
| --- | --- |
| `package.json` | `pnpm-lock.yaml` |
| files in `src/routes/` | `src/routeTree.gen.ts` |
| `cloudflare.config.ts` | `.cloudflare/types/index.d.ts` |

On a merge or rebase conflict in a generated file, take either side and regenerate (`pnpm install`, `pnpm cf-typegen`, `pnpm build`). Never merge generated files by hand.

## Pull requests

- One topic per PR. Aim for about 100 to 400 changed lines; past about 1000, split it. Deleted files and generated files count less.
- Keep the commit history readable: each commit atomic, in an order that builds.
- The PR description says why, links the issue, and lists anything a reviewer must check by hand (env vars, deploy steps).

## Examples

Good:

```text
feat(catalog): keep the selected filters in the URL

A reload or a shared link lost the filters.
```

```text
fix(github-stars): fall back to the snapshot on a 403
```

```text
refactor(catalog)!: rename `slug` to `id`

BREAKING CHANGE: registry files use `id`; update entries in open branches.
```

```text
build(deps): bump zod to 4.5
```

(`pnpm-lock.yaml` is in the same commit.)

Bad:

- `update stuff`: no type, says nothing.
- `feat: add search and fix sitemap and bump deps`: three commits.
- `Fix: Added Thing.`: wrong case, past tense, trailing period.
- `package.json` in one commit and `pnpm-lock.yaml` in the next: the first commit doesn't install.

## Rules for AI agents

- Commit only when the user asks, or when a skill the user invoked says to commit (e.g. `/implement`).
- One commit per logical step. Stage files by name (`git add <paths>`), not `git add -A`, so unrelated changes in the tree stay out.
- Run the definition-of-done checks from `AGENTS.md` before each commit.
- Never bypass checks: no `--no-verify`, no disabling a lint rule to get green, no skipped tests.
- Never commit `.env`, `.env.local`, `.env.*.local`, `.dev.vars*` or any secret value. `.env.example` holds names and placeholders only.
- Never rewrite published history (`git push --force`, amending pushed commits) unless the user asks.
- Write the message in the format above; end it with any attribution lines your tool requires.
