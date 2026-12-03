
## Portfolio

The Arabic-first site includes sixteen public reference samples (نماذج مرجعية) with local presentation snapshots and individual project pages:

- `/projects/her-majesty-world`
- `/projects/black-horses`
- `/projects/sandy-collection`
- `/projects/la-maison-francaise`
- `/projects/eg-moms-recipes`
- `/projects/opreva`
- `/projects/ms-uniforms`
- `/projects/9ten`
- `/projects/quran-academy`
- `/projects/ufuqar`
- `/projects/selim-marketing`
- `/projects/islamisch-akademisch`
- `/projects/pharaohs-stone`
- `/projects/velora`
- `/projects/vervac`
- `/projects/shopping-online-store`

The portfolio language is intentionally careful: these are third-party sites used as visual and information-architecture references for inspiration. CartMakers did not build all of them, and no client results, speed scores, or implementation technologies are claimed unless separately documented. The canonical list lives in `src/data/projects.js`, which both the app (`src/main.jsx`) and the prerender script (`scripts/prerender.mjs`) read, so counts and routes cannot drift apart.


## Brand assets
Official CartMakers primary, light, monochrome, and symbol SVGs are available under `public/assets/`.

## Lead capture
The contact endpoint sends the selected platform, package, add-ons, and estimated starting total to Telegram. Configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in the deployment environment.

## SEO
The site updates title, description, canonical, Open Graph, Twitter, and JSON-LD metadata per route. Static `sitemap.xml` and `robots.txt` are included for launch.

## Niche pages
`/services/clinics` and `/services/real-estate` are driven by `src/data/niches.js` (copy) and `src/components/NichePages.jsx`. They use "نموذج مقترح" labels; do not add client names, results or prices that are not real.

## Contact endpoint
`api/contact.php` computes package/add-on prices server-side from ids, rate-limits per IP (best effort, add a Vercel WAF rule too) and forwards the message to Telegram. Env vars: see `.env.example`.
