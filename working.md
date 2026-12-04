# Joey Matterhorn Website Rebuild — Working Tracker (`working.md`)

**Reference Guide:** [Stage1-Headless-WP-Astro-Vercel-Template-Setup-Guide.pdf](file:///Users/jamesgreen/software_engineer/matterhorn/Stage1-Headless-WP-Astro-Vercel-Template-Setup-Guide.pdf) (SOP-TEMPLATE-STAGE-1 v1.1.0, Good Rep Media pattern)  
**Target Domain:** `https://joeymatterhorn.com`  
**Frontend Stack:** Astro 7 (Vite-powered SSG) + React 19 islands + Self-hosted Fontsource (`Poppins` / `Open Sans`) + `isomorphic-dompurify` + `gsap` + `material-symbols` + `@astrojs/sitemap`

---

## Important Reminders & Action Items Before Launch

> [!IMPORTANT]
> 1. **Switch WordPress API URL to `wp.joeymatterhorn.com`:** `.env` and `.env.example` currently point `PUBLIC_WORDPRESS_API_URL` to live `https://joeymatterhorn.com/wp-json/wp/v2` so builds work immediately against existing published posts. **Remember to switch `.env` and Vercel environment variables to `https://wp.joeymatterhorn.com/wp-json/wp/v2` (or `https://wp.joeymatterhorn.com/graphql` once whitelisted in Wordfence/WAF)** after `wp.joeymatterhorn.com` is provisioned.
> 2. **Provision Dedicated GA4 Measurement ID:** `PUBLIC_GA_MEASUREMENT_ID` is intentionally blank in `.env`. Create an isolated GA4 Data Stream for Joey Matterhorn and set `PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in `.env` and Vercel (`TrackingHead.astro` skips rendering `gtag.js` until set; never reuse another client's ID).
> 3. **Confirm Public Contact Details:** `src/config/site.js` uses reference details (`Support@joeymatterhorn.com`, `(888) 393-2388`) from `joeymatterhorn.com`; confirm final email, phone, and mailing address with the client.
> 4. **Verify Gravity Forms IDs:** Confirm `formId` and `GF_FIELD_IDS` in `src/components/ContactForm.jsx` against the Joey Matterhorn Gravity Form once configured on `wp.joeymatterhorn.com`, and verify Gravity Forms confirmations are set to **Text** (not Page/Redirect).
> 5. **Migrate Legacy Divi Pages:** Live `joeymatterhorn.com/wp-json/wp/v2/pages?slug=home` currently returns Divi shortcodes (`[et_pb_section ...]`), and `about` is not yet published. `src/lib/api.js` detects `[et_pb_` shortcodes and cleanly falls back to structured `FALLBACK_PAGES` copy until Gutenberg/ACF (`templatePageFields`) replaces Divi on `wp.joeymatterhorn.com`.
> 6. **Legacy URL Redirects Before DNS Cutover:** Add `301` redirects in `vercel.json` (or dedicated Astro routes) for legacy WordPress URLs (`/pricing/` → `/#memberships`, `/features/` → `/#tools`, `/matterhorn-membership/` → `/#memberships`, `/joe-delfgauw/` → `/about/`, `/media-buyers-academy/` → `/#memberships`).
> 7. **Local Node Version Note:** Default `nvm` shell Node is `v25.7.0`, while `/usr/local/bin/node` is `v24.12.0`. `package.json` pins `"engines": { "node": "22.x || 24.x" }` for Vercel compatibility. Run `nvm install 24 && nvm use 24` (or `PATH="/usr/local/bin:$PATH"`) locally when building.

---

## UI & Design System Rules

- **Strict `border-radius: 10px` Rule (No Pills):** Avoid pills, pill buttons (`border-radius: 9999px`), and high border-radius elements everywhere in the UI. All rounded elements (buttons, eyebrow badges, cards, form inputs, media frames, mobile menu button, popover drawer, stat blocks, and partner logo tiles) must use `--radius-base: 10px`.
  - *Document Conflict Note:* Section 5.4 of `Stage1-Headless-WP-Astro-Vercel-Template-Setup-Guide.pdf` specifies `border-radius: 9999px` on `.btn`; we explicitly override that convention to `border-radius: 10px` per project design direction.
- **Brand Color System (Derived from `joeymatterhorn.com` & Summit Brand Assets):**
  - Dark surfaces: Midnight Obsidian `#0f1320` and Deep Ink `#141827`
  - Primary brand accents: Matterhorn Royal Purple `#6b139a` / `#7915ac` and Electric Magenta `#a10dab` / `#b70ec2`
  - Supporting accents: Electric Blue `#1b5fd6` (light surfaces) / Sky Blue `#7cc7ff` (dark surfaces), plus Alpine Crimson `#da394d` (from the summit flag in the official logo)
  - Light surfaces & text: Soft Lavender-White `#f6f4fb`, Pure White `#ffffff`, Deep Ink `#141827`, Slate `#333a4f` / `#555e76`
- **Hero Composition Rule:**
  - Full-bleed background uses `public/joey-matterhorn-hero-background.webp` behind a directional contrast scrim.
  - `.hero-mockup__media` renders `public/BWJoe.webp` directly (no framing box) aligned flush (`0px` bottom padding/margin) against the bottom border of `.hero-mockup` so the portrait cuts off cleanly at the waist across `375px`, `768px`, `1024px`, and `1440px`.

---

## Architecture Decisions

- **Framework:** Astro 7 (`astro@^7.3.8`, powered by Vite) + React 19 islands (`@astrojs/react@^7.0.1`), matching the Good Rep Media Stage 1 template.
- **Location:** Scaffolded directly in the existing repository root (`/Users/jamesgreen/software_engineer/matterhorn`, branch `main`).
- **WordPress Backend Artifacts:** Generated from `wordpress-headless-theme copy/` and Guide Sections 2.4–2.5:
  - `wordpress-headless-theme/` (`style.css`, `index.php`, `functions.php`) — Joey Matterhorn headless routing theme (`301` redirect to `https://joeymatterhorn.com/`, `post-thumbnails`, guarded `jm_` Vercel Deploy Hook UI watching `post`, `page`, and `category` changes).
  - `wordpress-mu-plugins/headless-cms-config.php` — Must-Use plugin (`post-thumbnails`, `graphql_connection_max_query_amount` = `500`, CORS allowlist for `joeymatterhorn.com`, `www.joeymatterhorn.com`, `localhost:4321`, `localhost:3000`, `*.vercel.app`, ACF `templatePageFields`, and guarded `JM_VERCEL_DEPLOY_LOADED` deploy hook).
- **Navigation & Form UX:**
  - Single semantic `<nav>` tree in `src/components/Header.astro` using native Popover (`popover="auto"`) on narrow viewports with `ResizeObserver`-measured `.is-wide` inline switching and Astro `astro:page-load` lifecycle hooks.
  - `src/components/ContactForm.jsx` supports WPGraphQL `submitGfForm` primary + Gravity Forms REST `/wp-json/gf/v2/forms/{id}/submissions` (`redirect: 'manual'`) fallback, `DOMPurify` input sanitization, blur/submit-only accessible validation (`aria-invalid` + dynamic `aria-describedby` + polite live region), and `/thankyou/` redirect.

---

## Workspace Asset & Reference Inventory

Existing directories preserved untouched in the repo root:
- `public/joey-matterhorn-hero-background.webp` (`2560x1600`) and `public/BWJoe.webp` (`1216x1216`, alpha-transparent waist-up portrait) — primary hero background and foreground assets.
- `public/images/` — Curated WebP/PNG assets organized into `brand/`, `homepage/`, and `partners/` subdirectories.
- `jm-files-01/` — 17 brand logos and graphics (including `JoeyMatterhorn_Logo_Black-3.webp`, `JoeyMatterhorn_Logo_White.webp`, `JoeyMatterhorn_logo_1000x500-03.webp`, `logo-green.webp`, `HOPE-Logo.png`, `Text-Calibur-logo-05.png`, and screenshots).
- `jm-files-02/` — 20 photography, Eventbrite banner, and background texture assets (including `EventBriteSquare.webp`, `JMEventbriteWebBanner*.webp`, `IMG_*.webp`, `1681981.webp`, `texture.webp`).
- `wordpress-headless-theme copy/` — Original Good Rep Media WordPress headless theme reference kept intact.
- `Stage1-Headless-WP-Astro-Vercel-Template-Setup-Guide.pdf` — Stage 1 setup guide.

---

## Stage 1 Verification Checklist (from Guide Section 6)

- [x] **1. Local environment verified:** Verified under `/usr/local/bin/node` (`v24.12.0`). `npm install` completed with exit code `0` (`254` packages added, `0 vulnerabilities`).
- [ ] **2. WordPress backend running (`wp.joeymatterhorn.com`):** Currently using live `https://joeymatterhorn.com/wp-json/wp/v2`; `wp.joeymatterhorn.com` subdomain + "Discourage search engines" still need to be configured on hosting.
- [ ] **3. Theme, plugins & MU-plugin active on WordPress:** Local files prepared in `wordpress-headless-theme/` and `wordpress-mu-plugins/headless-cms-config.php`; pending upload and plugin activation on `wp.joeymatterhorn.com`. (Note: local `php` CLI was not installed to run `php -l`.)
- [x] **4. REST endpoint returns data:** Verified `https://joeymatterhorn.com/wp-json/wp/v2/posts` returns HTTP `200` with `169` published posts. (`/graphql` currently returns `404` until WPGraphQL is installed on `wp.joeymatterhorn.com`.)
- [ ] **5. Local dev server runs (`npm run dev`):** Not started in this step (production build verified instead).
- [x] **6. Offline fallback tested:** `PUBLIC_WORDPRESS_API_URL=https://invalid.local/graphql npm run build` succeeded (`4 page(s) built in 30.84s`), logging the GraphQL -> REST -> `FALLBACK_PAGES` chain and rendering `/` and `/about/` without errors.
- [x] **7. Production build succeeds (`npm run build`):** Live-connected `npm run build` succeeded (`4 page(s) built in 4.26s`), outputting `dist/index.html`, `dist/about/index.html`, `dist/contact/index.html`, `dist/thankyou/index.html` (`noindex,follow`), `dist/sitemap-index.xml`, and `dist/sitemap-0.xml` (excluding `/thankyou/`). Zero `goodrep`, `G-JP63DEKVVF`, or `et_pb_` leaks found in `dist/`.
- [ ] **8. Vercel environment variables confirmed:** Pending Vercel project import.
- [ ] **9. Vercel preview deployment succeeds:** Pending GitHub push & Vercel import.
- [x] **10. Featured Images enabled & resolved (code + live REST verified):** Confirmed existing posts expose featured images via `_embedded['wp:featuredmedia']`; `add_theme_support('post-thumbnails')` added to both `wordpress-headless-theme/functions.php` and `wordpress-mu-plugins/headless-cms-config.php` (still verify Post Editor panel on WordPress once theme/MU-plugin are uploaded).
- [ ] **11. Vercel Deploy Hook verified end-to-end:** Pending Vercel Deploy Hook URL creation & WP Admin test.
- [ ] **12. Scheduled-post WP-Cron active:** Pending 5-minute cPanel cron setup on `wp.joeymatterhorn.com`.
- [ ] **13. Gravity Forms submission & fallback verified:** Pending live form ID verification and HTTPS preview test.

---

## Change Log

### 2026-12-03 — Marketing Academy Content Rewrite (Home, About, Contact & Sitewide)
- Integrated **Joey Matterhorn's Marketing Academy** (`LEARN → IMPLEMENT → SCALE` at `$9 / $99 / $999/month`) across the site, routing Academy enrollment CTAs to `https://www.skool.com/joe-delfgauw/about`.
- Created `src/data/about.js`, `src/components/AcademyProgression.astro`, `src/components/MembershipTiers.astro` (including an accessible `@container`-responsive comparison table), and `src/components/SaasToolsSection.astro` (4 uniform cards for **LeadBranch**, **LanderPage**, **LanderForms**, and **Validiform**).
- Rewrote `src/data/homepage.js` and `src/pages/index.astro` (replacing `GrowthFrameworkSection` and `FeaturedGuidesSection` with the Progression, Membership Tiers, SaaS Tools, and Tier 3 Enterprise Support sections while keeping `/joey-matterhorn-hero-background.webp` + flush `/BWJoe.webp` hero).
- Rewrote `src/pages/about.astro` and updated `src/pages/contact.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/HomeHero.astro`, `src/components/MatterhornDifference.astro`, `src/components/MediaGallerySection.astro`, `src/components/NewsletterCtaSection.astro`, `src/config/site.js`, `src/lib/api.js`, `wordpress-mu-plugins/headless-cms-config.php`, and `src/styles/global.css`.
- Verified `npm run build` (`4 page(s) built in 2.19s`), confirmed zero `9999px` / `50%` radii in `src/` and `dist/`, and verified `dist/index.html`, `dist/about/index.html`, and `dist/contact/index.html` contain the Skool enrollment URL, all 3 tiers (`$9` / `$99` / `$999`), all 4 SaaS tools, Tier 3 support details, and the accessible `role="region"` comparison table.

### 2026-11-23 — Homepage Mockup Design & Component Build
- Documented Joey Matterhorn brand identity, strict `--radius-base: 10px` (no pill buttons/radii) override, and hero flush waist-cutoff design rule in `working.md`.
- Updated `src/layouts/MainLayout.astro` to import `@fontsource/poppins/500.css`.
- Created WordPress-ready placeholder homepage dataset in `src/data/homepage.js`.
- Rewrote `src/styles/global.css` with Joey Matterhorn brand tokens (`#0f1320`, `#141827`, `#7915ac`, `#a10dab`, `#1b5fd6`, `#7cc7ff`, `#da394d`), `--radius-base: 10px` everywhere, mobile-first grids, CSS subgrid card alignment, reduced-motion safeguards, and flush-bottom `.hero-mockup__portrait` framing.
- Created/updated homepage components in `src/components/`: `Header.astro`, `HomeHero.astro`, `PartnerStrip.astro`, `BrandStorySection.astro`, `GrowthFrameworkSection.astro`, `MatterhornDifference.astro`, `MediaGallerySection.astro`, `FeaturedGuidesSection.astro`, `NewsletterCtaSection.astro`, and `Footer.astro`.
- Built `src/pages/index.astro` composing the full responsive homepage mockup using `/joey-matterhorn-hero-background.webp`, `/BWJoe.webp`, and `public/images/{brand,homepage,partners}/`.
- Verified `npm run build` (`4 page(s) built in 2.16s`, then `2.03s` after `Header.astro` `ResizeObserver` rAF refinement) with zero `9999px` / `50%` pill radii in `src/` and `dist/`.
- Verified initial build in browser across `375x812`, `768x1024`, `1024x900`, and `1440x900` (`0px` horizontal overflow, `0px` bottom offset between `BWJoe.webp` and `.hero-mockup` content bottom at all 4 widths, HTTP `200` on all `24` images, `10px` radii, mobile popover toggle, keyboard focus, and newsletter validation; follow-up reload after `Header.astro` rAF refinement was blocked by `NO_ACTIVE_BROWSER_WINDOW`).

### 2026-11-23 — Initial Project Scaffolding & Build Verification
- Created project configuration: `package.json`, `tsconfig.json`, `astro.config.mjs`, `vercel.json`, `.gitignore`, `.env`, `.env.example`.
- Created WordPress backend artifacts: `wordpress-headless-theme/style.css`, `wordpress-headless-theme/index.php`, `wordpress-headless-theme/functions.php`, and `wordpress-mu-plugins/headless-cms-config.php`.
- Created static public assets: `public/favicon.svg`, `public/robots.txt`.
- Created frontend core: `src/config/site.js`, `src/lib/api.js`, `src/styles/global.css`.
- Created components & layout: `src/components/BaseHead.astro`, `src/components/TrackingHead.astro`, `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/ContactForm.jsx`, `src/layouts/MainLayout.astro`.
- Created core pages: `src/pages/index.astro`, `src/pages/about.astro`, `src/pages/contact.astro`, `src/pages/thankyou.astro`.
- Created and updated this tracking file (`working.md`).
- Verified `npm install` (`0` vulnerabilities under Node `v24.12.0`), live `npm run build` (`4` static routes + `sitemap-index.xml`, `3` live Joey Matterhorn posts rendered, Divi shortcodes on `home` safely bypassed via fallback), and offline fallback `npm run build` (`https://invalid.local/graphql`).
