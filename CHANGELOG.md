# Changelog (branch chore/pin-deps-and-repo-cleanup)

## v3 - Honesty pass and template shortlists (commit e787cbe)

### Added
- /services/courses and /services/tourism niche pages: Arabic-first, WhatsApp-first CTA, "نموذج مقترح" mockups labeled as illustrative (not client work), FAQ, prerendered, in sitemap, linked from footer and nav.
- Per-niche "قوالب جاهزة قابلة للتخصيص" section (src/data/templates.js + src/components/NicheTemplates.jsx) on all 5 niche pages: 3 third-party Envato templates each, clearly labeled as NOT CartMakers work, linking only to the original item and live-preview URLs, no copied or hotlinked assets. RTL support is stated only where the source item page states it; partially-stated items (Reland, Learna, Educrat, Barokah) are marked for testing before use.
- src/data/projects.js as the single source of truth for the 16 portfolio entries, imported by main.jsx and scripts/prerender.mjs.
- "قيّم تجربتك" review-collection block on the home page linking to WhatsApp; renders nothing until a real client sends a review.
- Founder/About structure in ExtraPages that renders only when SITE_CONFIG.founder.name is filled in (empty by default, so nothing fake shows).
- Privacy page: new section disclosing that contact/Brief form submissions are sent as Telegram notifications; the analytics section now states GA4 and Meta Pixel are in use (Pixel deferred).

### Removed
- All speed scores, badges, "+90", "96/100", and Core Web Vitals claims site-wide: home hero/control room, PlatformsBar, TrustAndCompare guarantee card, About pillar, portfolio cards, project pages, blueprint data, schema, and README.
- "Production Build" / "Live Blueprint" labels and per-project tech/payment stack claims on project pages (Ali did not build these sites, so the claims were unverifiable).

### Changed
- Portfolio relabeled "نماذج مرجعية" (reference samples) with an honest disclaimer; project pages carry a "نموذج مرجعي" kicker and a reference-note explaining these are third-party sites used for inspiration, not CartMakers builds.
- Testimonial copy fixed to singular ("رأي عميل حقيقي باسمه" instead of plural "تجارب عملاء"); the single existing testimonial (محمد صبحي, LocalBrand Startup) is kept but unverified - the owner must confirm it is real before launch.
- Launch sprint renamed "خطة إطلاق من 5 لـ 10 أيام" with per-package durations matching packages.js (Starter 5-7, Business 7, Premium 7-10 working days); the same range now appears on home, contact, and platform sections.
- Project count unified at 16 everywhere (was 14 vs 15/16).
- Home hero rewritten in Egyptian dialect: WhatsApp-first CTA, "من 5,000 جنيه" price line, one true trust line; the COMMERCE CONTROL ROOM panel no longer shows speed metrics and is hidden on small mobile screens.

### Needs the owner
- Confirm the محمد صبحي / LocalBrand Startup testimonial is real, or remove it.
- Fill in SITE_CONFIG.founder (name, title, photo, bio) if an About/founder section is wanted.
- Test RTL on Reland, Learna, Educrat, and Barokah before using them in a client project.
- Re-measure real Lighthouse after deploy before publishing any speed number.

## v2

## Added
- /services/clinics and /services/real-estate: Arabic-first, WhatsApp-first CTA, "نموذج مقترح" mockups, FAQ, Service + FAQPage schema, prerendered, in sitemap, linked from footer.
- Local business schema (Organization + ProfessionalService, Mansoura/Dakahlia, Egypt) on every page via src/data/schema.js.
- CHANGELOG, .env.example, README notes.

## Changed
- Niche pages state "تبدأ باقاتنا المعلنة من 5,000 جنيه", computed from src/data/packages.js (owner confirmed 5,000/7,000/10,000; the 4,000 figure was an old price).
- Instagram: owner confirmed car.tmakers; the old prerender schema used cart.makers, now all read siteConfig.js.
- Dependencies pinned to the lockfile versions (vite 8.3.2, react/react-dom 19.3.0, lucide-react 1.52.0, plugin-react 6.1.2), engines node>=22.
- Contact API: server-side price calculation from package/add-on ids, per-IP rate limit (5 / 10 min, best effort), message field forwarded to Telegram, page source added, email validation, no wildcard CORS, no echo of personal data in the response.
- Performance: woff2 fonts (about 1.4MB to 0.47MB) with woff fallback and correct format hints, preload of the two main Arabic fonts, Meta Pixel deferred until load+2.5s or first interaction, route-level code splitting (ExtraPages and niche pages are separate chunks), immutable cache headers for fonts and hashed assets.
- SEO: one source of truth for social links (siteConfig.js), removed meta keywords, new pages in sitemap.
- Security headers: X-Frame-Options, Permissions-Policy.
- Repo: legacy WordPress theme/plugin moved to /legacy, *.zip ignored (untrack with `git rm --cached *.zip`).

## Needs the owner
- Make the repo private or move strategy docs; run gitleaks on history.
- Add Vercel WAF rate-limit rule; set TELEGRAM_* env vars.
