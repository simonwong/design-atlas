# DesignAtlas

A public atlas that helps people pick UI component libraries, follow design guidelines and find AI skills and inspiration for design work.

## Atlas

**Atlas**:
The whole site: every entry plus the ways to browse, filter and search them.
_Avoid_: directory, marketplace

**Catalog**:
The complete set of entries, maintained in the repository and reviewed like code.
_Avoid_: database, collection

**Entry**:
One documented item in the catalog. It is a library, a guideline, a skill pack or an inspiration source.
_Avoid_: record, resource, item

**Library**:
An entry for a UI component library.
_Avoid_: package, framework, kit

**Guideline**:
An entry for published design guidance, such as a design system's principles or an interface rule set.
_Avoid_: article, doc

**Skill pack**:
An entry for a repository of one or more skills for design work.
_Avoid_: skill set, plugin, bundle

**Skill**:
One set of instructions, a `SKILL.md`, that teaches an AI agent a design task. It belongs to a skill pack and is not an entry. In `docs/agents/`, "agent skill" means the tooling this repository uses.
_Avoid_: prompt, plugin

**Inspiration source**:
An entry for a site that collects work to look at, or listen to, before designing. On pages the section is called "Inspiration".
_Avoid_: resource, inspo, Inspiration & sound

**Entry ID**:
A permanent internal number such as `C-001`. It is never shown to a visitor.
_Avoid_: catalogue number

## Libraries

**Type**:
What a library gives you. A library can have more than one.

- _Ready-made UI_: styled components for a whole product interface.
- _Unstyled UI_: behavior and accessibility without a look. You write the CSS.
- _Motion & effects_: animated components, effects and transitions to add to a UI you have.

_Avoid_: full set, kit, headless, primitives, copy-paste library

**How you get it**:
_Copy the source_: the code is written into your project and is yours to edit. _Install a package_: the code stays in `node_modules` and is updated by version. How it is delivered says nothing about its type.
_Avoid_: delivery model, copy and paste, npm, distribution

**Built on**:
The unstyled library that another library uses underneath, as its own docs state it.
_Avoid_: goes well with, primitive

## Pictures

**Capture**:
A picture or short recording taken from a library's own public page in a real browser, once light and once dark, shown with its source and date.
_Avoid_: specimen, preview, demo, mockup

**Share image**:
The Open Graph image that the site of a skill pack or an inspiration source publishes for links to it. When a site has none, the top of its home page takes its place, and the caption says so.
_Avoid_: cover, thumbnail, skill picture

## Popularity

**Star count**:
The number of GitHub stars of an entry's repository at a known time.
_Avoid_: score, rating

**Latest**:
The default order of a list: the entry that joined the catalog last comes first.
_Avoid_: featured, recommended, order added

**Most popular**:
The order by star count, highest first. Entries without a public repository come last.
_Avoid_: trending, best

**Snapshot**:
The star counts saved when the site was built, shown whenever fresher ones are unavailable.
_Avoid_: cache, backup

## Workflow

**Spec**:
The agreed description of one piece of work: problem, solution, user stories, decisions. Published to the issue tracker.
_Avoid_: PRD, requirements doc, plan

**Ticket**:
One vertical slice of a spec that can be built and verified in a single session, with the tickets that block it.
_Avoid_: task, story, subtask

**ADR**:
A short record of one hard-to-reverse decision and why it was made.
_Avoid_: design doc, RFC
