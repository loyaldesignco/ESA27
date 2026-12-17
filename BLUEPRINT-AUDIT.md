# daisyUI Blueprint audit: `tailwind-daisyui` @ 2152271

Run 2026-12-17 from Claude Code. Workflow `esa27-audit`, Blueprint server 1.8.2, `report_only`, scope `src` + `public/js/ds` (35 files).
Result: 28 errors and 26 warnings were reported. After checking each one against the source, **no code change is needed**. Every finding is a scanner false positive or one of the documented exceptions.
Rendered manual checks were not repeated in this run. The axe, overflow and screenshot checks in CLAUDE.md already cover them.

## Errors (28)

| Finding | Where | Verdict |
|---|---|---|
| Unknown class `dropdown-hover`, `dropdown-content` | Nav.astro:32,37 | **False positive.** Both are canonical daisyUI 5 dropdown classes. |
| Unknown class `select-none` | history.astro:87 | **False positive.** It is a Tailwind utility, not a daisyUI class. |
| Dynamic class (`${micro}`, `${row}`, `${field}`, `${fieldLabel}`, `${opt}`, `${grid}`, `${open}`/`delays[i]`), 18 hits | index, schedule, instructors, history, visit-us, waiver, Specs, MobileMenu | **Pattern kept on purpose.** Each variable is a complete literal class string in the same file (e.g. `const micro = 'text-micro uppercase'`), so Tailwind generates every class. Nothing is built from fragments. `delays` is the lookup object CLAUDE.md recommends. |
| Orphan `drawer-side`, `drawer-overlay` | MobileMenu.astro:26-27 | **False positive.** The `drawer` root is in LayoutDS.astro, which renders MobileMenu inside it. |
| Orphan `card-body` | kids-classes.astro:70 | **False positive.** The parent `<article>` sets `card` through `class:list`, which the scanner doesn't read. |
| Custom CSS: `html`, `h1–h6`, `blockquote`, `@source` | ds.css:10,114-120 | **Allowed by the house rules.** These are the font-family declarations in `@layer base` plus the `@source` directive. Blueprint itself allows "font declarations". |
| Form control without a name: `#nav-drawer` | LayoutDS.astro:18 | **daisyUI drawer pattern.** The checkbox is `aria-hidden`, `tabindex=-1`, and the visible `<label>` toggle names it. It ties to the known `aria-allowed-role` exception. |
| Form control without a name: `_gotcha` | visit-us.astro:83, waiver.astro:104 | **On purpose.** These are honeypot fields, hidden from AT and keyboard. A label would defeat them. |

## Warnings (26)

| Finding | Verdict |
|---|---|
| `<Img>` "no alt" (15 hits) | **False positive.** Img.astro always outputs `alt={alt ?? altOf(image)}`, and `altOf` falls back to `''`. axe found 0 violations. **Content note:** an image with no Sanity alt text becomes decorative (`alt=""`). It's worth checking that editors fill in alt text on the hero and portrait images. |
| Image "missing object-fit / reserved size" (11 hits) | **Not needed.** The hits are SVG logos sized `h-8 w-auto` / `h-auto w-full`, the Google reviews badge (has width/height), and the lightbox and holo images (filled by script inside fixed containers). One hit is a hidden `<img class="hidden">` the History particles use as a source. |
| Color density on index.astro (24 treated elements) | **Brand design.** Primary red and black/accent bands are the site's visual identity, and all colors are theme tokens. |

## Known exceptions not flagged this run

- Fixed belt colors in `@theme`
- Inline `object-position` on black belt photos
- `z-[110]`
- `cqi` on the Kids hero

They stay as documented in CLAUDE.md.
