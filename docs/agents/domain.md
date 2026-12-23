# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`CONTEXT.md`** at the repo root: the domain glossary.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in. The folder appears with the first ADR.
- For implementation terms (registry, server function, binding), see `docs/architectures/glossary.md`. It is not the domain glossary; `/domain-modeling` writes only to `CONTEXT.md`.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

## File structure

Single-context repo:

```
/
├── CONTEXT.md                       ← domain glossary
├── docs/
│   ├── adr/
│   │   └── NNNN-<topic>.md          ← one decision per file
│   └── architectures/glossary.md    ← technical glossary
└── src/
```

Specs are **not** stored in-repo. `/to-spec` publishes them to the issue tracker (see `docs/agents/issue-tracker.md`).

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `CONTEXT.md`. Don't drift to synonyms the glossary explicitly avoids. For example, a **library** is one kind of **entry**; the two words are not interchangeable.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

Keep `CONTEXT.md` free of implementation detail. File paths, libraries and code shapes go in `docs/architectures/` or an ADR.

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-NNNN (<topic>), but worth reopening because…_

ADRs marked `Superseded by ADR-NNNN` record history only; follow the superseding ADR.
