# ESA 2027 — Setup guide (Astro + Sanity + Vercel)

This is the Emerson Souza BJJ site, first rebuilt from the Webflow export and now built on **Tailwind CSS 4 + daisyUI 5**. Content lives in **Sanity** (the CMS) and the site is hosted on **Vercel**.

**How the pieces fit**

```
Sanity Studio (souzabjj.sanity.studio)  ──publish──▶  webhook  ──▶  Vercel rebuilds the site (~1 min)
            ▲                                                         │
     you edit content here                                  visitors get fast static pages
```

- **Astro** turns the content into plain HTML pages at build time.
- **Sanity** stores the content. The editor ("Studio") is hosted by Sanity at **souzabjj.sanity.studio**, separate from the website, so a site rebuild never interrupts someone who is editing. (`yoursite.com/studio` redirects there.)
- **Vercel** hosts the site and rebuilds it whenever the code changes on GitHub or someone hits *Publish* in Sanity.

> The site works before Sanity is connected — it falls back to the content in `seed/content.mjs`, which is the same content. So you can deploy first and connect Sanity second.

---

## 1. Get the code on GitHub

The repo is `loyaldesignco/ESA27`. If the code isn't in it yet, the easiest way is **GitHub Desktop**: *File → Add local repository* → pick this folder → *Publish / Push*.

## 2. Deploy to Vercel (5 min)

1. Go to **vercel.com/new** → *Import Git Repository* → choose **ESA27**.
2. Vercel detects **Astro** automatically. Don't change any settings.
3. Click **Deploy**. In about a minute you get a `…vercel.app` URL with the full site.

## 3. Create the Sanity project (5 min)

1. Go to **sanity.io/manage** and sign in (Google login is fine).
2. **Create new project** → name it `ESA 2027` → choose the **Free** plan → dataset name **`production`** (public).
3. On the project page, copy the **Project ID** (8 characters, e.g. `a1b2c3d4`).
4. Still in sanity.io/manage → your project → **API → CORS origins → Add CORS origin**. Add each of these with **"Allow credentials" checked**:
   - your Vercel URL, e.g. `https://esa27.vercel.app`
   - your real domain, with and without www: `https://www.souzabjj.com` and `https://souzabjj.com`
   - `http://localhost:4321` (only needed if you run the site on your own computer)

## 4. Connect Vercel to Sanity

1. Vercel → your project → **Settings → Environment Variables**. Add:

   | Name | Value |
   |---|---|
   | `PUBLIC_SANITY_PROJECT_ID` | the Project ID from step 3 |
   | `PUBLIC_SANITY_DATASET` | `production` |
   | `PUBLIC_SITE_URL` | `https://www.souzabjj.com` |

2. **Deployments** tab → ⋯ on the latest one → **Redeploy**.

## 5. Load the content into Sanity (one time)

This copies every page's copy, the schedule, the black belt roster, the gallery and all 37 images into Sanity. You need Node.js (nodejs.org → LTS) on your computer.

```bash
# in the project folder
npm install
cp .env.example .env            # then put your Project ID in .env
npx sanity login                # opens the browser once
npm run seed:build              # packs content + images → seed/esa-seed.tar.gz
npm run seed:import             # uploads it to the "production" dataset
```

Then trigger one more redeploy in Vercel (or publish anything in the Studio once step 6 is done). The site is now reading from Sanity.

> Run the import **only once**. It uses `--replace`, so running it again later would overwrite edits made in the Studio with the original content.

## 6. Make "Publish" rebuild the site

1. Vercel → project → **Settings → Git → Deploy Hooks** → name `Sanity publish`, branch `main` → **Create** → copy the URL.
2. sanity.io/manage → project → **API → Webhooks → Create webhook**:
   - **URL:** the deploy hook URL
   - **Dataset:** `production`
   - **Trigger on:** Create, Update, Delete
   - **Filter:** `_type != "formSubmission"`. Form submissions are saved straight into Sanity, and without this every waiver, free class request, status change or note would rebuild the site.
   - **Drafts:** off
   - **HTTP method:** POST
   - Leave everything else as is → **Save**.

Now every time someone clicks **Publish** in the Studio, the live site updates about a minute later.

## 7. Editing content

**First time only:** in the project folder run `npx sanity deploy` (after `npx sanity login` from step 5). It builds the Studio and puts it online at souzabjj.sanity.studio. Run it again whenever `schemas/` or `sanity.config.ts` change; content edits never need it.

Go to **`https://souzabjj.sanity.studio`** and sign in with the same Sanity account. (Invite other editors in sanity.io/manage → Members.)

| In the Studio | What it controls |
|---|---|
| **Pages → Home, Adult classes, …** | All copy and images on that page, split into *Hero / Sections / Bottom CTA / SEO* tabs |
| **Class schedule** | Every "Up next" widget, the weekly grids on Home and Schedule, and the opening hours Google sees |
| **Black belts** | The roster. Enter the black-belt date and degrees add themselves on each anniversary (IBJJF 3-3-3-5-5-5). Coaches on the Instructors page link to these records. |
| **Site settings** | Phone, email, address, hours, towns list, social links, footer, the scrolling marquee, and the booking form |

**Headline trick:** headlines are one line per row (each row animates in on its own). Start a row with `*` to make it red — e.g.

```
World
champion
jiu-jitsu
*in Baldwin
```

## 8. The booking form (Google Forms)

The *Book a free class* form on /visit-us submits straight into the existing Google Form — same form and field IDs the Webflow site used, so responses keep landing in the same Google Sheet. This is the only place bookings go, so the academy must keep **Responses → ⋮ → Get email notifications for new responses** on, signed in with its own Google account. The IDs live in **Site settings → Booking form**.

If you ever change the Google Form, to find the new IDs:

1. Open the form in Google Forms → ⋮ menu → **Get pre-filled link**.
2. Type `NAME`, `PHONE` etc. into the fields, pick a class, click **Get link** → **Copy link**.
3. The link contains pieces like `entry.701788627=NAME` — the `entry.701788627` part is the field ID. Paste each into Site settings.
4. **Form response URL** = the form's URL with `/viewform…` replaced by `/formResponse`.
5. If the form collects email addresses automatically, keep **Email field** as `emailAddress`.
6. Each **Class option** has the label shown on the site and the **exact** choice text from the Google Form, commas included. If they differ, Google drops the booking and the visitor still sees the thank-you message.

## 9. Custom domain

Vercel → project → **Settings → Domains** → `www.souzabjj.com` is the main domain (Production) and `souzabjj.com` redirects to it. Don't swap them: the old site redirected the same way and browsers remember it, so returning visitors would get a redirect loop. **Site settings → Live site URL** must match the main domain, and both are in Sanity CORS (step 3.4).

## 10. Google Analytics and Meta Pixel

The IDs go in **Site settings → SEO defaults**. The Meta Pixel is off (removed December 20, 2026); only Google Analytics is in use. Clear a field and publish to turn that one off. Visits are only counted on the domain in **Live site URL** (with or without www), so previews and esa27.vercel.app never show up in the reports. The waiver page is never tracked. Each free class booking that goes through is also counted: `generate_lead` in Google Analytics (and `Lead` in Meta if the Pixel is on), with no names or contact details.

---

## For developers

```bash
npm run dev        # http://localhost:4321
npx sanity dev     # Studio locally at http://localhost:3333
npm run build      # static build → .vercel/output
npx sanity deploy  # publish Studio changes to souzabjj.sanity.studio (after editing schemas/ or sanity.config.ts)
```

- `src/pages/*.astro` — one file per page, built from daisyUI components + Tailwind utilities. Each file's header comment lists the Sanity fields it uses. `/styleguide` (not indexed) shows the theme and components.
- `src/layouts/LayoutDS.astro` (page frame: nav, mobile menu drawer, footer) and `Shell.astro` (head, SEO, JSON-LD, scripts).
- `src/components/ds/` — shared sections (Cta, Faqs, WeekGrid, Specs, PointsBand…).
- `src/styles/ds.css` — the only stylesheet: the `esa` daisyUI theme, `@theme` tokens (fonts, type sizes, belt colors) and the list of daisyUI components in use (`include:`). Add a component's name there before using it. No custom CSS selectors (daisyUI Blueprint rules): styling goes in markup.
- `public/js/ds/` — page scripts (GSAP / Lenis / three.js, live schedule, forms), reading CMS data from `window.__ESA`. `public/js/forms.js` and `roster.js` are shared.
- `/sitemap.xml`, `/robots.txt` and `/llms.txt` are generated from Sanity at build time.
- `schemas/` — Sanity content model. `sanity.config.ts` — Studio layout.
- `seed/content.mjs` — the original content; also the fallback when no Project ID is set.
- `src/lib/content.ts` — the only place pages fetch data.
