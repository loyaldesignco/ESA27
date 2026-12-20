# ESA 2027: Emerson Souza BJJ website

Handoff for Claude Code. Brian Punger (Loyal Design Co) moved the site from a Webflow-CSS Astro build to **Tailwind CSS 4 + daisyUI 5**. That work was merged into `main` on Dec 17, 2026 and is live.

---

## Stack and accounts

| Piece | Details |
|---|---|
| Framework | Astro 7, static output, `@astrojs/vercel` adapter, `trailingSlash: 'never'`, `build.format: 'file'` |
| CSS | Tailwind 4.3 via `@tailwindcss/vite`, daisyUI 5.8, one custom theme `esa` |
| CMS | Sanity, project `32uvoe9x`, dataset `production`. The Studio is hosted at **souzabjj.sanity.studio**, and `/studio` redirects there. Studio v7 with the Media Browser plugin (`sanity-plugin-media`) and auto-updates on; a new major version needs `npx sanity deploy`. Keep `sanity`, `@sanity/vision` and `@sanity/astro` on versions that accept each other, or `npm ci` (and so Vercel) fails. Needs Node 22.21+ |
| Hosting | Vercel project `esa27` (`prj_s3y966ekR4hua2F7lWbP1UBXzaVj`), team `team_fqIQSncoiwvLnAKZOAfXnqqX` |
| Repo | `loyaldesignco/ESA27`. Production builds from `main` |
| Live site | **www.souzabjj.com** since Dec 19, 2026 (Settings → `siteUrl`); `souzabjj.com` redirects to it. Also on esa27.vercel.app |
| Motion | GSAP 3.13 + ScrollTrigger, Lenis 1.1 and three.js 0.149, all from CDNs |
| Fonts | Titillium Web, IBM Plex Mono and Lora (open source, from Google Fonts), downloaded at build time by Astro (`fonts` in `astro.config.mjs`) and served from the site since Dec 20, 2026. Only the weights in use are included: add a weight there before using it. The Adobe kit `poh0yjf` is no longer used |
| Forms | Waiver: Loyal Design forms service (`window.ESAForms`, `/js/forms.js`) with a Google Form as a backup copy. **Keep the service for the waiver** (Brian, Dec 19, 2026): the page can't see Google's answer, and Google rejects every copy (400, captcha) if someone turns on "Send responders a copy of their response" in that form. The Google Form's wording matches waiverPage.waiverText; change both together. Free class bookings: the academy's Google Form only, since Dec 19, 2026 (Brian's decision). Google's answer can't be read, so class names in Site settings must match the form's choices exactly |

## Where things stand

- **`main` is the daisyUI build.** `tailwind-daisyui` was fast-forwarded into it on Dec 17, 2026 (at `83f5f53`). Every page is rebuilt on daisyUI and the Webflow layer is deleted. Do new work on `main` or a feature branch.
- **Preview:** `esa27-git-tailwind-daisyui-loyaldesigncos-projects.vercel.app`. It sits behind Vercel SSO, so you have to be signed in.
- **Rollback point:** before the merge, `main` was the Webflow-CSS build at `ceed7aa`.
- **Work happens in Claude Code in Brian's local clone** (`C:\Users\brian_loyal\Documents\Github\ESA27`), on `main`. Edit, build and commit there directly; no more `.patch` files from chat sessions.

### Checks already passed on the branch

- **axe:** 0 violations at 1440px on all 10 pages (9 pages plus `/styleguide`). At 375px the only finding was the Menu label's role, fixed on Dec 20, 2026.
- **Horizontal scroll:** none at 320, 375, 414, 768, 1024, 1280, 1440 or 1920px.
- **Wrap-up cleanup:** before-and-after full-page screenshots are pixel-identical. The only differences are the live countdown and the random History particles.
- **Behaviour:**
  - The live schedule marks past and next classes and today's tab or column.
  - The booking and waiver forms post to the forms service and the Google Form, using mocks in tests.
  - The waiver shows the guardian section for minors and renumbers the sections after it.
  - The gallery carousel and the lightbox dialog support keyboard, Escape and focus return.
  - The black belt filter is CSS only. On a test build it showed 23, 12 and 11 cards.
  - The History timeline follows the event in view.

## Decisions waiting on Brian

1. ~~Opening hours.~~ Settled on Dec 17, 2026. The schedule on the old souzabjj.com site is out of date; the class schedule in Sanity is the current one. Google's hours (JSON-LD `openingHours()` in `src/lib/schema.ts`) stay computed from class times. Site settings `hours` was rewritten to match: Mon/Wed/Fri 11:15 AM–8:00 PM, Tue/Thu 6:00 AM–8:00 PM, Sat 11:15 AM–12:15 PM, closed Sunday. **If classes change, update `hours` by hand too.**
2. ~~Shorter meta descriptions.~~ All 8 published on Dec 17, 2026 (141–153 characters).
3. ~~Merge `tailwind-daisyui` into `main`.~~ Done on Dec 17, 2026.
4. ~~Run the daisyUI Blueprint audit.~~ Done on Dec 17, 2026. See `BLUEPRINT-AUDIT.md`: there were no code changes; every finding was a false positive or a known exception.

### Launch on souzabjj.com (Dec 19, 2026)

- **Old addresses:** redirects for the previous Webflow pages are in `astro.config.mjs`.
- **Analytics:** the GA4 ID is in Site settings → SEO defaults. **No Meta Pixel:** removed on Dec 20, 2026 (Brian's decision); the field and code stay, so adding an ID there turns it back on. `public/js/analytics.js` only runs on the live domain and never on noindex pages. A successful booking also sends `generate_lead` (GA4) (and `Lead` to Meta if the Pixel is on), with no form details (`window.ESALead`, called from `ds/booking.js`). Vercel Speed Insights (`@vercel/speed-insights`, in `Shell.astro`) measures load times, also not on noindex pages; it has to be enabled in the Vercel project.
- **Domain:** `www` is the main domain and `souzabjj.com` redirects to it. **Don't swap them:** the old Webflow site sent a permanent redirect the same way, browsers keep it, and the reverse gives returning visitors a redirect loop. Still to do: a real test booking and a check of GA Realtime. Keep the Webflow site running, since emersonsouzabjj.com redirects through it.
- **Store:** ask the academy about `store.souzabjj.com`. It fails to load over HTTPS and had unrelated products in 2024; if unused, delete its DNS record.
- **Privacy policy:** the site has none.

### Form submissions are private, keep them that way

The dataset is public, but Sanity never serves IDs with a dot in them without a login, and the forms service saves every submission as `submissions.<id>`. Checked on Dec 19, 2026: without a login, queries, export and direct links return none. Never copy, import or recreate a submission under an ID without a dot, and keep the Studio's "Duplicate" action off for them (`sanity.config.ts`).

### Older open items, not code

- **Sanity webhook filter.** It should be `_type != "formSubmission"` (see SETUP.md step 6). It has never been confirmed as set.
- **Content to confirm:**
  - Gallery photo 2: blue or purple belt?
  - The 1914 Kasato Maru photo.
  - Coach bios, and a photo for Karinna Rocha.
  - **Little Champs times** (ages 2–4, a new class, 2 days a week). Karina is sending the schedule. The site shows 4:20 PM Mon/Wed until then. If it changes, update `classSchedule`, the Kids page (`ageGroups`, `points`, `cta`) and Home.
- **Black belt photo:** Betsy Lantner has none.
- **Waiver wording** needs an attorney review. It still says "open mats". "Open mat" was taken off the rest of the site on Dec 17, 2026.

---

## Brian's rules (follow exactly)

- **daisyUI components come first:** btn, card, navbar, modal, badge, input, tabs and so on. Use Tailwind utilities only for layout, spacing and what daisyUI doesn't cover.
- **Theme tokens only:** `bg-base-100`, `text-base-content`, `btn-primary`… Never hardcoded Tailwind colors.
- **Pre-flight:** before writing code, list the daisyUI components and CMS fields you'll use. Ask before writing raw Tailwind when the right component is unclear.
- **Astro:** use `.astro` components with zero client JS by default. Add a `client:*` island only when it's strictly needed. The current scripts are plain `is:inline` files in `public/js/ds/`.
- **Sanity:** fetch data with GROQ in the Astro frontmatter through `src/lib/content.ts`. Never hardcode CMS content.
- **Never bypass the framework or system in place.** No shortcuts.

### daisyUI Blueprint rules this codebase follows

- **No authored CSS selectors.** `src/styles/ds.css` holds only:
  - `@import`, `@source`, `@plugin "daisyui"` with its `include:` list
  - `@plugin "daisyui/theme"`
  - `@theme` tokens
  - font-family declarations in `@layer base`
  - `@font-face` for the backup fonts: system fonts scaled to the same width, so headlines don't rewrap when the real fonts load
- **Brand look in markup.** Buttons carry `text-ui uppercase`, or size + `tracking-[…]` + `uppercase`, on the element itself.
- **No viewport-scaled type** (`vw` in font sizes). Container query units (`cqi`) are used once, on the Kids hero.
- **No visual inline styles.** Generated effects use arbitrary utilities, e.g. `bg-[radial-gradient(...)]`.
- **No `transition-all`. No extreme z-index;** the highest is `z-[110]`, used for the cursor and the drag cue.
- **One theme, `esa`.** No dark mode, no theme controller.

### Known exceptions, kept on purpose

- `--color-belt-blue`, `--color-belt-purple` and `--color-belt-brown` are fixed `@theme` colors. They are real belt colors and must not change with a theme; the rules allow fixed colors for this.
- Black belt photos have an inline `style="object-position:…"`. The value comes from the Sanity hotspot, so it can't be a static class.
- The mobile Menu and Close toggles are real `<button>`s that `menu.js` connects to the drawer checkbox (Dec 20, 2026), not daisyUI's usual `<label>`: `role="button"` isn't allowed on a label and fails Lighthouse. A `<noscript>` label over each one keeps the menu working without scripts.
- The theme's `error` / `error-content` pair (`#d9413e` / `#fff`) is 4.39:1, below 4.5:1 for small text. So form error panels use `border-error bg-base-100 text-base-content`, not `alert-error`. `text-error` is used as red text on black (`bg-secondary`) sections.

---

## Code map

```
src/
  layouts/LayoutDS.astro   site frame: daisyUI drawer (mobile menu without JS), skip link, Nav, main, Footer, BackToTop
  layouts/Shell.astro      <head>, SEO/OG, JSON-LD, window.__ESA (CMS data for scripts), script order
  components/ds/           Nav, MobileMenu, Footer, Cta, Faqs (collapse), WeekGrid, Specs, HeadRow, RailLabel,
                           Lines (masked headline lines; "*" line = red), Lineage, Benefits, Feature, Strip,
                           PointsBand, BackToTop
  components/Img.astro     Sanity image with srcset (used everywhere)
  pages/                   index, adult-classes, kids-classes, schedule, visit-us, history, instructors,
                           black-belts, waiver (noindex), styleguide (noindex)
                           + sitemap.xml.ts, robots.txt.ts, llms.txt.ts
  lib/content.ts           the only data fetching (getShared, getPage)
  lib/format.ts            nn, br, keepHyphens, weekFromSchedule, rankedRoster, rosterForScript, scheduleForScript
  lib/schema.ts            JSON-LD: one linked @graph per page (business #academy, website, webPage + page extras).
                           Pages add nodes with jsonLd and change their own page node with pageLd
  styles/ds.css            the only stylesheet (theme + tokens + daisyUI include list)
public/js/
  forms.js, roster.js      shared (forms service; black belt roster with automatic degree rollover)
  instructors-roster.js    fills coach ranks from the roster
  ds/anim.js               page motion via data-a hooks (see below)
  ds/schedule.js           live schedule in America/New_York, refreshed every 60s
  ds/menu.js, top.js, smooth.js (Lenis), booking.js, waiver.js, timeline.js (History three.js),
  ds/instructors.js        gallery carousel, lightbox dialog, coach bio dialogs (fallback only), pinned belt record, count-up
  ds/black-belts.js        recalculates degrees, stripes and order in the browser
schemas/                   Sanity content model; sanity.config.ts = Studio
seed/content.mjs           original content; fallback when no project ID is set
```

Every page file opens with a header comment that lists the Sanity fields it uses.

### Tokens (ds.css `@theme`)

- **Breakpoints:** `lg` 62rem (992px), `xl` 80rem (1280px). These are the Webflow breakpoints.
- **Fonts:** `font-heading` (Titillium), `font-body` (IBM Plex Mono, the html default), `font-quote` (Lora).
- **Text roles:**
  - `text-micro` 10px, `text-label` 11px, `text-ui` 13px. Each carries its own tracking and weight 600.
  - `text-hero-sm` / `text-hero` / `text-hero-lg` are 44 / 56 / 84px.
  - `text-title-sm` / `text-title` / `text-title-lg` / `text-title-xl` / `text-title-2xl` are 40 / 46 / 52 / 58 / 62px.
- **Theme colors:**

  | Token | Hex |
  |---|---|
  | `base-100` | `#fcfbfa` |
  | `base-200` | `#f5f4ef` |
  | `base-300` | `#eae4d7` |
  | `base-content` | `#000` |
  | `primary` | `#a0302e` |
  | `secondary` | `#000` |
  | `accent` | `#eae4d7` |
  | `neutral` | `#231f20` |
  | `info` | `#1b4fa0` |
  | `error` | `#d9413e` |

  All radii are 0, borders 1px, depth 0, noise 0.

### daisyUI components in use (the `include:` list in ds.css)

- **Base:** properties, reset, rootcolor, rootscrollgutter, rootscrolllock, scrollbar, svg.
- **Components:** alert, badge, button, card, carousel, checkbox, collapse, divider, drawer, dropdown, fieldset, footer, input, link, list, menu, modal, navbar, radio, tab, textarea.
- **Utilities:** join.

**Add a component's name to `include:` before using it, or its classes won't exist.**

### Animation hooks (`data-a="…"`, handled in `anim.js`)

- **Hero:** `heroFig` drifts on scroll inside `hero` (desktop); `corner`, `vline` / `hline` draw in; `scrollLine` loops. The nav, headline, buttons, cards and photo have **no intro on purpose** (Dec 20, 2026): hiding them to animate them in made Lighthouse's largest paint jump from about 1 s to 4 s. The old hooks (`nav`, `heroTitle`, `heroCta`, `heroCard`, `heroFigWrap`) are still in the markup but do nothing.
- **Scroll reveals:** `split` (headline lines), `rise`, `row`, `card`, `tile`, `day`, `town`.
- **Other:** `marquee`, `portraitWrap` / `portrait` / `badge`, `data-mag` (magnetic buttons). There's also a round cursor on fine pointers.
- **Reveals animate `opacity`, not `autoAlpha`,** so content that hasn't animated in yet stays reachable by keyboard.
- **Nothing runs with `prefers-reduced-motion`.**

---

## Gotchas

- **Page scripts use `defer`** and run in the order they appear. A new one needs `defer` too, or it runs before the scripts it depends on. `menu.js` is the exception: it stands alone and runs early on purpose.
- **Tailwind only generates literal class strings.**
  - Never build a class name with `${}`. Use lookup objects with full class names instead (see `swatch` / `bar` in instructors.astro and `delays` in MobileMenu.astro).
  - `@source "../../public/js/ds"` makes Tailwind scan classes that are set from scripts.
- **daisyUI `list-row`** forces its children into row 1. When you set your own `grid-cols`, add `grid-flow-row *:row-start-auto`.
- **`card-title` is flex,** which stops long titles wrapping. Add `block`.
- **Hyphenated headline words** go through `keepHyphens()`, which wraps them in `whitespace-nowrap`. That can clip on narrow screens; the Kids hero uses container units for this reason.
- **Preview branches don't rebuild when content is published in Sanity** (the deploy hook targets `main`). Push an empty commit to refresh a preview.
- **Patches from Windows** may need `git apply --ignore-whitespace` (CRLF line endings).
- **A fresh clone** needs `npm ci` before `astro build`, otherwise the build fails without saying why.
- **Local build without a `.env`:** `PUBLIC_SANITY_PROJECT_ID=32uvoe9x npx astro build`, then serve the build output.
- **reCAPTCHA in headless tests:** stub `window.grecaptcha`, or form tests hang.
- **The History particles load images from cdn.sanity.io with CORS.** On localhost that fails and you only see a red sphere. Check them on the preview.
- **Sanity Studio crashes with `useMemoCache null`** come from deployment skew: a stale tab mixing two deployments. Reload the tab.

---

## Running the daisyUI Blueprint audit (from Claude Code in this repo)

1. Check out the branch to audit.
2. `daisyui_setup_expert`: `workflowId: esa27-audit`, `projectRoot`: the repo's absolute path. It must be a root the MCP client exposes, which is why the audit failed from a chat session.
3. `daisyui_rules_enforcer` with the same `workflowId`.
4. `daisyui_quality_inspector`: `auditIntent: report_only`, files `src` and `public/js/ds`. If no browser is available, pass `renderedReview: {status: 'unavailable', …}`.
5. To fix findings: re-run with `auditIntent: fix_changes` and exact line ranges, until `_meta.finalizationAllowed` is `true`.

Expect the "Known exceptions" above to come up. Document them rather than changing them, unless Brian decides otherwise.

## Commands

```bash
npm ci
npm run dev                     # http://localhost:4321
npx astro build                 # needs PUBLIC_SANITY_PROJECT_ID (or .env)
npx sanity deploy               # after editing schemas/ or sanity.config.ts
git push origin tailwind-daisyui
```

Recommended checks after UI changes:
- axe on every page at 1440 and 375px.
- No horizontal scroll from 320 to 1920px.
- Screenshot the changed pages at desktop and phone width.

SETUP.md is the editor-facing guide (Sanity, Vercel, webhook, forms, domain). Keep it current.
