// Class lists that more than one feature or route needs. Roles and rules:
// docs/design/design-system.md.

// Heading of a page section.
export const sectionHeadingClass =
	"text-[clamp(26px,2.3vw,32px)] leading-[1.15] font-semibold tracking-[-0.03em] text-balance";

// Title of a list or a small panel.
export const listHeadingClass =
	"text-xl leading-7 font-semibold tracking-[-0.02em]";

// A link on its own line, next to a heading or under a block.
export const sectionLinkClass =
	"text-base font-medium text-accent-ink underline-offset-4 hover:underline active:opacity-60";

// A link inside a sentence or a fact.
export const bodyLinkClass =
	"text-accent-ink underline decoration-accent-ink/35 underline-offset-3 transition-colors hover:decoration-accent-ink active:opacity-60";

// Every picture has the same 4:3 frame. The edge is drawn on top, so white
// screenshots keep an outline.
export const pictureFrameClass =
	"relative block aspect-4/3 overflow-hidden rounded-md bg-muted after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:inset-ring after:inset-ring-foreground/12";

// A sheet that slides in from an edge and follows the finger that swipes it
// away: 300ms in, 200ms out, and no transition while it is dragged. Popups add
// the edge: `data-starting-style:translate-y-full` behind `motion-safe:` and the same for
// `data-ending-style`. The strip behind the edge (`after:`) covers the gap when
// it is pulled too far. With reduced motion it only fades.
export const sheetClass =
	"translate-y-(--drawer-swipe-movement-y) bg-background shadow-overlay transition-[translate,opacity] duration-300 ease-drawer outline-none after:absolute after:inset-x-0 after:h-20 after:bg-background data-ending-style:duration-200 data-swiping:duration-0 data-swiping:select-none motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:opacity-0";

export const sheetBackdropClass =
	"fixed inset-0 z-50 bg-black/35 dark:bg-black/60 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 ease-drawer data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:opacity-0 data-swiping:duration-0";
