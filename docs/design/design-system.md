# Design system

The rules behind [`src/styles.css`](../../src/styles.css). Keep the two in sync. The site is a picture wall: real captures of each library carry the color, and the interface around them stays white, black and gray.

`src/styles.test.ts` checks the contrast of every color pair in use, in both themes.

## Color

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `background` | `#FFFFFF` | `#111111` | Page. Same values as `site.themeColors`; the light one is also in `public/manifest.json` and `og-image.html` |
| `card` | `#FFFFFF` | `#191919` | Fields, panels |
| `popover` | `#FFFFFF` | `#1E1E1D` | Overlays |
| `muted` | `#F5F5F4` | `#1E1E1D` | Behind pictures and commands, search field |
| `accent` | `#F5F5F4` | `#292928` | Hover fill |
| `well` | `#EBEBEA` | `#2B2B2A` | Pressed fill, disabled button |
| `foreground`, `primary` | `#111111` | `#EDEDEB` | Text, the primary button, the active filter pill |
| `ink-2` | `#525250` | `#B9B9B5` | Secondary body text |
| `muted-foreground` | `#666663` | `#9D9D98` | Metadata. On `well` use `ink-2` |
| `border` | `#ECECEA` | `#2B2B2A` | Hairlines between rows, around popovers and code |
| `input` | `#858580` | `#777773` | Edges of fields and outline buttons (3:1) |
| `accent-ink`, `ring` | `#2338E0` | `#9EABFF` | Links, selected state, focus |
| `accent-tint` | `#ECEEFF` | `#23284D` | Selected fill behind `accent-ink` |
| `destructive` | `#B3261E` | `#FF9A8F` | Errors and destructive actions |

- Blue means "you can act on this" or "you are here". It is never decoration.
- `accent` is shadcn's name for a hover fill. The brand color is `accent-ink`.
- The site follows the system until a visitor uses the button in the header. The choice is kept in `localStorage`, and picking the system's own theme removes it. The script in `src/lib/theme.ts` sets `.dark` on `<html>` before the first paint.
- Write colors as tokens, so both themes follow. Use `dark:` only for what has no token, such as a scrim. Text on `accent-ink` is `text-background`, never white.
- Nothing on the server knows the theme. Render both versions and let CSS show one, as `ThemeToggle` and `CapturePicture` do.
- Links: inside a sentence use `bodyLinkClass` (blue, underlined); on their own line use `sectionLinkClass` (blue, underlined on hover).

## Typography

Inter (400–700) and Geist Mono come from [`src/fonts.css`](../../src/fonts.css), with no request to another server.

- The characters that the pages use sit inside the stylesheet as a 15KB file, `src/fonts/inter-text.woff2`. A one-line script in `src/routes/__root.tsx` decodes it before the first paint, so no text moves. The command that rebuilds it is in `src/fonts.css`.
- A character outside that set loads the full file. "Inter Fallback" and "Geist Mono Fallback" are system fonts scaled to the same width and line box, for the time until a file arrives.

| Role | Style |
| --- | --- |
| Page title | `text-[clamp(38px,3.6vw,54px)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance` |
| Section heading | `sectionHeadingClass`: `text-[clamp(26px,2.3vw,32px)]`, `tracking-[-0.03em]` |
| List or panel title | `listHeadingClass`: 20px, `tracking-[-0.02em]` |
| Line of type (guideline, inspiration site) | `text-[clamp(24px,2.4vw,36px)]`, `tracking-[-0.032em]` |
| Card title | 17px, `font-semibold tracking-[-0.012em]` |
| Body | 15–17px |
| Commands and code | Geist Mono, 13px |

- Sentence case everywhere. No tracked capitals and no small label above a heading.
- Mono is for commands and code. Star counts and filter counts are Inter with `tabular-nums`.
- A long name wraps (`wrap-anywhere` or `break-words`), a count never does.

## Shape and depth

- 16px (`rounded-2xl`) for panels, 12px (`rounded-xl`) for overlays, 8px (`rounded-lg`) for buttons and fields, 6px (`rounded-md`) for pictures and commands, 4px (`rounded-sm`) for badges. Filter pills are fully round.
- Surfaces are flat. Space separates sections, a hairline separates rows.
- `shadow-overlay` is only for layers that float over the page: search palette, menus, popovers, sheets.

## Layout

- `page-shell`: 1600px maximum; gutters of 20px, 32px from 768px and 40px from 1280px, and never narrower than the notch of a phone held sideways.
- A 4px base. The header is 60px high (`h-15`), the sticky facet bar under it 56px. Both add `env(safe-area-inset-top)`.
- Focusable elements and link targets in the page carry a `scroll-margin-top` that clears those bars. Do not use `scroll-padding` on `html` for it: focus inside a sticky bar would scroll the page.
- A row that scrolls sideways uses `scroll-fade-x`, `overscroll-x-contain` and `relative`. Without `relative`, an `sr-only` text inside it widens the page.
- Card grids start with `grid-cols-1`. An implicit column grows with its longest line and overflows a phone.
- Nothing changes its size after the first paint. Pictures have a fixed frame, `scrollbar-gutter` is stable, `CopyButton` keeps the width of its widest label, and `FilterCount` takes the place of an icon of the same size.

## Pictures

- **Libraries** show a real capture of their own public page, one light and one dark (`<name>-dark`), and the page shows the one of its theme. A site that ignores the system is switched with `switchTo` in `scripts/captures/plan.ts`. Captures are credited with source and date in the caption. Never redraw one, never use AI images, never go past a login or paywall. A capture leaves the site when its owner asks.
- **Skill packs** show a picture that we draw in code from the pack's own data (`src/features/catalog/components/skill-picture/`): its palettes, its diagram types, its easing curves. The caption says that it is drawn by DesignAtlas.
- **Inspiration sites** get no picture, because they show other people's work.
- Every picture sits in `pictureFrameClass`: 4:3, 6px corners, a hairline drawn on top so that white captures keep an edge.
- `pnpm sync:captures [slug]` takes the pictures again and records URL, date and viewport. A failed capture keeps the old file and is reported.
- A recording plays over its picture: on hover or focus with a mouse, once in view on a touch screen, and never by itself under reduced motion.

## Motion

| Token | Value | Use |
| --- | --- | --- |
| default | 120ms `cubic-bezier(0.4, 0, 0.2, 1)` | Color and border changes |
| `ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | What appears: menus 180ms in and 120ms out, press 160ms, copy confirmation 160ms |
| `ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | What travels: the filter pill, 220ms |
| `ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Sheets, 300ms in and 200ms out |

- Nothing opened by keyboard animates. The search palette never does; popovers skip it through `data-instant`.
- Menus grow from their button: `origin-(--transform-origin)`, from 97% and transparent.
- `pressable` gives buttons and pills their 3% press. Do not write `active:scale` by hand.
- Sheets use Base UI's `Drawer` with `sheetClass` and `sheetBackdropClass`. They follow the finger and close on a flick.
- The filter pill is a second row of labels in ink, clipped to the active pill. Animate `clip-path`, `translate`, `scale` and `opacity`, never `width`.
- Use transitions, not keyframes, for anything that can be interrupted.
- Reduced motion is handled globally: fades and color changes stay, everything that moves is at its end at once.

## Touch

- `hover:` applies only with `(hover: hover) and (pointer: fine)`, so a tap never leaves a hover style behind. Give every control an `active:` style too: the browser's tap highlight is off.
- 40px or higher controls under `pointer-coarse:`. Where the design needs a smaller one, `touch-target` widens the tappable area to 44px.
- Text fields are 16px on touch screens. iOS zooms the page into anything smaller.
- Links stay selectable and keep the long-press menu. Buttons do not.

## Focus

`:focus-visible` is a 2px `ring` outline with a 2px offset, set globally. Do not remove it. Inside a container that clips, move it inward with `-outline-offset-2`.

## Components

- `src/components/ui/`: primitives (alert, button, input, tabs).
- `src/components/atlas/`: the site's chrome. It imports no feature and takes data as props.

| Component | Note |
| --- | --- |
| `SiteHeader` | Frosted glass (`bg-background/85 backdrop-blur-md`). `onOpenSearch` opens the palette, `onSearchIntent` preloads it |
| `NavLinks`, `MobileMenu` | Section links. The menu loads when it is first opened and closes at 768px |
| `SiteFooter` | `submissionUrl` and `issuesUrl` are required. The second is where an owner asks for a picture to be removed |
| `PageHeader` | Title and intro of an index page |
| `CommandLine` | A shell command that scrolls sideways, with a copy button |
| `CopyButton` | Every label sits in one grid cell. Announces the result. `iconOnly` for narrow places |
| `FitList`, `CheckList` | "Good for" and "Not for"; titled lists of statements |
| `BrandMark`, `BrandLink` | |

## Guideline sheets

`GuidelineSheet` sets a guideline's tokens as CSS variables on its root, so `bg-card` or `text-foreground` inside it resolve to that system. Use only the roles in `colorRoles` there: `ink-2`, `well` and other site tokens would leak in. `GuidelineVignette` draws the small interface on each index card, one per navigation pattern. `GuidelineExports` prints the same tokens as `DESIGN.md`, CSS, Tailwind v4 and DTCG JSON.

## Brand assets

The mark is a dark charcoal superellipse badge (`#2A2A30` → `#141416`, subtle white rim sheen) holding an enclosed rounded D with a rounded triangular A counter and focal dot (`cx=15, cy=20, r=3` in the inner 32-unit coordinates), scaled `0.7×` at `(5.05, 4.8)` with a soft `#FFFFFF` → `#B4CBFF` gradient. The same geometry and colors are repeated in `src/components/atlas/brand-mark.tsx`, `public/favicon.svg` and [`og-image.html`](./og-image.html); change all three together.

- `public/favicon.svg` lifts the container (`#3A3A42` → `#1D1D21`) and rim opacity under `prefers-color-scheme: dark` so the badge silhouette stays clear on dark browser tabs.
- `BrandMark` generates unique gradient IDs via React `useId()` so header and footer instances never collide in the DOM.
- `BrandLink` sets the mark at 20px beside the name in Inter 600, 20px, `tracking-[-0.03em]`, with `gap-[7px]`. On hover the inner dot rises 2.5 local units inside the A counter (`ease-out`, 200ms). Under reduced motion it stays still.

`public/og.png` (1200×630) is rendered from `og-image.html`, from the repo root:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=5000 \
  --screenshot=public/og.png "file://$PWD/docs/design/og-image.html"
```

The raster icons are rendered from the same badge. Render them again when the mark changes.

| File | Canvas | Mark (full viewBox) |
| --- | --- | --- |
| `public/logo512.png` | 512px (`#FFFFFF`) | 416px centered |
| `public/logo192.png` | 192px (`#FFFFFF`) | 156px centered |
| `public/favicon.ico` | 16, 32 and 48px PNG layers | Fills the canvas (transparent corners) |
