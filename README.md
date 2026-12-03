
## Portfolio

The Arabic-first site includes sixteen selected public portfolio references with local presentation snapshots and individual project pages:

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

The portfolio language is intentionally careful: each project is presented as a visual/information-architecture reference. Client results, implementation technologies, and outcomes are not claimed unless separately documented.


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
