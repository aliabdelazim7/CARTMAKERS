# Changelog (branch chore/pin-deps-and-repo-cleanup)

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
