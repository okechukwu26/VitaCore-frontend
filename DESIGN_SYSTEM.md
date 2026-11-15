# VitalCore Design System

Source of truth for all frontend UI. Stack: Next.js, Tailwind (v4), shadcn/ui, lucide-react.
Every screen must use the tokens in `globals.css`. Never hardcode colors.

## 1. Direction

A hospital operations tool. Calm, dense, legible, trustworthy. Closer to a good EMR or an accounting product than a startup landing page.

- One accent color (petrol teal). Everything else is neutral.
- Status colors (green/amber/red/blue) are used only to communicate status, never decoration.
- Flat surfaces, 1px borders, almost no shadow. Hierarchy comes from spacing, type weight, and borders.
- Content is left-aligned by default. Center only short empty states and auth cards.
- Text is plain and specific. No hype, no unverifiable claims.

## 2. Color tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| background | #F6F7F9 | #0D1316 | App/page background |
| card | #FFFFFF | #131B20 | Panels, tables, dialogs |
| foreground | #101828 | #E8EDF1 | Primary text |
| muted-foreground | #5B6675 | #93A1AE | Secondary text, labels |
| muted / secondary | #EEF1F4 | #1A242B | Subtle fills, table headers |
| border | #E1E5EA | #24303A | All dividers and card edges |
| input | #CBD2DA | #33424D | Form control borders |
| primary | #0F5C6E | #5BB8CC | Primary buttons, links, active nav |
| primary-foreground | #FFFFFF | #08242B | Text on primary |
| accent | #E3F0F3 | #16313A | Hover/selected fills |
| destructive | #B42318 | #F97066 | Errors, delete |
| success / warning / info | #067647 / #B54708 / #175CD3 | lighter equivalents | Status only |

Each status has a `-subtle` background token (`bg-success-subtle text-success`).

## 3. Typography

- Sans: IBM Plex Sans. Mono: IBM Plex Mono (MRNs, IDs, invoice numbers, timestamps).
- Scale: page title `text-2xl font-semibold` (marketing hero `text-4xl sm:text-5xl font-semibold tracking-tight`), section title `text-xl font-semibold`, card title `text-base font-semibold`, body `text-sm`, caption `text-xs`.
- Minimum text size is 12px (`text-xs`). Never use `text-[9px]`, `text-[10px]`, `text-[11px]`.
- No `font-extrabold`. Max weight is `font-semibold`.
- No ALL CAPS except table column headers (`text-xs font-medium uppercase tracking-wide` is allowed there only).
- Numbers in tables: `tabular-nums`.

## 4. Shape, spacing, elevation

- Radius: controls `rounded-md` (8px), cards/panels `rounded-lg` (10px) or `rounded-xl` for marketing panels. Never `rounded-2xl`/`rounded-3xl`.
- Spacing is a 4px grid. Cards use `p-5` or `p-6`. Page sections `py-16 sm:py-24` (marketing), `space-y-6` (app).
- Borders: `border` (token color). No translucent borders (`border-border/60`).
- Shadows: none by default. Dialogs and popovers `shadow-lg`. Nothing else.
- Page container: `mx-auto max-w-6xl px-4 sm:px-6 lg:px-8` (marketing), `max-w-7xl` (app).

## 5. Forbidden (the "AI look")

Delete or never write:
- Any gradient (`bg-gradient-*`, `text-gradient-*`), including on buttons and icon tiles
- `backdrop-blur`, glassmorphism, `glass-card`, `glow-*`, blurred ambient blobs
- Translucent card fills (`bg-card/60`, `bg-background/50`)
- Colored shadows (`shadow-sky-600/25`)
- Hover lift (`hover:-translate-y-*`), `group-hover:scale-*` on icons
- Pill badges with sparkle icons, "Next-Generation", "Enterprise-grade" copy
- Rainbow icon tiles (each card a different color). Icons are monochrome `text-muted-foreground` or `text-primary`.
- Fake traffic-light window chrome around screenshots
- Centered everything. Three equal feature cards with colored icons as the only layout idea.
- Scroll-reveal on every element. Use at most on hero.
- Hardcoded demo numbers in the UI (e.g. nav badges "4", "3"). Badges must come from real data.
- Claims we cannot back up (uptime %, compliance badges, "mathematically isolated"). Verify before publishing.

## 6. Component rules

**Button.** Default = solid `primary`. Secondary actions = `outline`. Tertiary = `ghost`. One primary button per view region. Height `h-9` app, `h-10`/`h-11` marketing. No custom gradient classes.

**Card.** `rounded-lg border bg-card`. Header title `text-base font-semibold`, description `text-sm text-muted-foreground`. No shadow.

**Table.** Wrapped in a bordered card. Header row `bg-muted/50`, `text-xs font-medium text-muted-foreground`. Row dividers `divide-y`. Row hover `hover:bg-muted/40`. Right-align numbers. Row actions in a trailing `ghost` icon button.

**Form.** Label above input, `text-sm font-medium`. Helper/error `text-xs`; error `text-destructive`. Inputs `h-10`. Group related fields; two columns at `md+`.

**Badge / status chip.** `rounded-md px-2 py-0.5 text-xs font-medium` with `-subtle` bg + status text color. Statuses: success (completed, active), warning (pending, waiting), destructive (cancelled, overdue), info (in progress), muted (draft).

**Sidebar.** 256px expanded, 64px collapsed. Group labels `text-xs font-medium text-muted-foreground` (not uppercase). Active item `bg-primary/10 text-primary font-medium`. Inactive hover `bg-muted`.

**Dialog.** `rounded-lg`, `shadow-lg`, title `text-base font-semibold`. Footer actions right-aligned; primary rightmost.

**Empty state.** Icon in `size-10 rounded-md bg-muted`, one-line title, one-line help, one primary action.

**Page header (app).** Title `text-2xl font-semibold`, description `text-sm text-muted-foreground`, actions right-aligned, `border-b pb-5`.

**Alerts.** `rounded-lg border` with `-subtle` bg of the status color and matching icon. Never amber for generic info.

## 7. Responsiveness

- Mobile first. Breakpoints: single column < 640, two columns `sm`/`md`, three+ `lg`.
- Tables: horizontal scroll inside a bordered wrapper (`overflow-x-auto`), never break the page width.
- Touch targets at least 40px high.
- Sidebar: icon-only below `lg`; labels at `lg+`.

## 8. Accessibility

- Text contrast 4.5:1 minimum (all tokens above pass).
- Visible focus: `focus-visible:ring-2 ring-ring ring-offset-2`.
- Icon-only buttons need `aria-label` or `sr-only` text.
- Do not communicate status by color alone; include text.

## 9. Copy

- Say what the feature does. "Prescriptions are checked against dispensary stock" beats "Seamless pharmacy workflows".
- Sentence case everywhere (buttons, headings, nav).
- Use real product terms: encounter, MRN, triage, dispensing, rota.

## 10. Migration checklist for existing screens

1. Replace `globals.css` token block with the provided one; delete `glass-card`, `glow-cyan`, `text-gradient-cyan` utilities.
2. Wire IBM Plex via `next/font/google` in the root layout (see snippet in `globals.css` header comment).
3. Search and remove: `gradient`, `backdrop-blur`, `glass-card`, `glow-`, `/60`, `/70`, `/80` opacity fills on cards, `rounded-2xl`, `rounded-3xl`, `font-extrabold`, `text-\[(9|10|11)px\]`, `shadow-.*/\d+`.
4. Replace per-feature rainbow colors with `text-primary` or `text-muted-foreground`.
5. Map statuses to the status chip pattern.
6. Dashboard shell (`staff dashboard page`): change `<main className="... bg-background/50">` to `bg-background`, keep `max-w-7xl` container.
7. Remove `console.log` calls left in auth code.

## 11. Prompt to give Antigravity

> Read `DESIGN_SYSTEM.md` and `globals.css`. Restyle every page and component in this repo to comply with them. Do not change logic, data fetching, routing, or props. Only change classNames, layout structure, and copy that violates section 5 or 9. Work one route at a time, starting with the files in `/redesign`, which are the reference implementation. When unsure, copy the patterns from those files.