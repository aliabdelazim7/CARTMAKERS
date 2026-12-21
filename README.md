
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
`api/contact.js` validates the lead, takes package names and prices from `src/data/packages.js` (the same catalogue the pages use), and sends it to Telegram with one retry. Env vars: see `.env.example`. Leads sent from a Vercel preview are labelled as tests.

The built-in limit (5 requests per IP in 10 minutes) is kept per server instance, so it is best effort. The hard limit is a Vercel Firewall rate limiting rule on `/api/contact`.

## Security policy
`vercel.json` blocks inline scripts, except the Meta Pixel snippet in `index.html`, which is allowed by its hash. Editing that snippet changes the hash. Put JavaScript in a file or module; `npm run test:csp` fails on other inline scripts and `onclick`-style attributes. A new third-party script or analytics tool needs its domains added to the policy.

## Checks
`npm test` (contact endpoint), then `npm run build`, `npm run test:seo`, `npm run test:csp` and `npm run test:browser`. GitHub Actions runs them on every pull request.

## The street

The homepage opens on a 3D shopping street (`src/street/engine.js`, three.js, loaded after the page). The shops, their neon signs and colours are listed in `src/data/street.js`. Visitors without WebGL, on data saver or on a slow device get the same shops as pictures.

The shopfront pictures at the top of inner pages live in `public/street/shop-*.webp`. After changing a sign or the street, redraw them with `node scripts/render-street.mjs` (needs Playwright with Chromium).

Store offer terms (price, products, delivery) live in `src/data/offer.js`.
