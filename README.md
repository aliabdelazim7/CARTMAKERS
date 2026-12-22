
## Portfolio

Sixteen client projects, confirmed by the owner, each with its own page:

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

The canonical list lives in `src/data/projects.js`, which the app and the prerender script both read. No client results or quotes are claimed unless the client gave them.

## Brand assets
Official CartMakers primary, light, monochrome, and symbol SVGs are available under `public/assets/`.

## Lead capture
The contact endpoint sends the selected platform, package, add-ons, and estimated starting total to Telegram. Configure `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in the deployment environment.

## SEO
The site updates title, description, canonical, Open Graph, Twitter, and JSON-LD metadata per route. Static `sitemap.xml` and `robots.txt` are included for launch.

Projects with `live: true` in `src/data/projects.js` link to the client's real site. Open the site and check it before turning that on.

## Niche pages
`/services/clinics` and `/services/real-estate` are driven by `src/data/niches.js` (copy) and `src/components/NichePages.jsx`. They use "نموذج مقترح" labels; do not add client names, results or prices that are not real.

## Contact endpoint
`api/contact.js` validates the lead, takes package names and prices from `src/data/packages.js` (the same catalogue the pages use), and sends it to Telegram with one retry. Env vars: see `.env.example`. Leads sent from a Vercel preview are labelled as tests.

The built-in limit (5 requests per IP in 10 minutes) is kept per server instance, so it is best effort. The hard limit is a Vercel Firewall rate limiting rule on `/api/`.

## Store checkup
`/checkup` and the homepage band send the visitor's link to `api/checkup.js`, which opens the store as a phone would (`server/inspect-store.js`) and returns what it measured. `src/data/checkup.js` grades it and words the report. Only state what was measured: page weight is a minimum, because backgrounds in style sheets and files added by scripts are not seen. The full report opens after the visitor leaves a number, which goes through `/api/contact` like any other lead.

Visitors choose the address the server opens, so every fetch must go through `server/safe-fetch.js`: public addresses only, checked when connecting, ports 80 and 443, redirects checked one by one, sizes and times capped. Limits are 8 checks per visitor and 4 per store in 10 minutes, kept per server instance.

With `PAGESPEED_API_KEY` set, `api/pagespeed.js` adds Google's mobile speed test to the report. Without it the report uses the server's own measurements.

## Security policy
`vercel.json` blocks inline scripts, except the Meta Pixel snippet in `index.html`, which is allowed by its hash. Editing that snippet changes the hash. Put JavaScript in a file or module; `npm run test:csp` fails on other inline scripts and `onclick`-style attributes. A new third-party script or analytics tool needs its domains added to the policy.

## Analytics
`public/analytics.js` loads Google Analytics 4 on cart-makers.com only, so previews and tests are not counted. `track()` in `src/lib/contact.js` sends an event to Meta Pixel and Google; `measure()` sends to Google only. Never pass anything the visitor typed. Do not also add a Tag Manager container with the same GA4 ID, or visits are counted twice.

| Event | When |
| --- | --- |
| `street_stop` (`shop`, `stop`) | The visitor stays at a shop for 1.5 seconds, once per shop. 3D street only |
| `shop_opened`, `shop_kept`, `shop_shared` | They open their shop, make its picture or film, share it |
| `estimate_opened`, `estimate_ready`, `estimate_sent` (`kind`, `package`, `platform`) | They open "محلي بكام؟", reach the price, send it on WhatsApp |
| `form_started`, `form_failed` | They enter the request form; sending it fails |
| `generate_lead` | The request is accepted |
| `checkup_started`, `checkup_done` (`platform`, `speed`, `pixel`), `checkup_failed` (`reason`) | The store checkup runs, answers, or could not open the store |
| `checkup_lead` | They leave a number for the full report (also counted in `generate_lead`) |
| `whatsapp_clicked`, `phone_clicked` | They choose to message or call |

## Checks
`npm test` (contact and checkup endpoints), then `npm run build`, `npm run test:seo`, `npm run test:csp` and `npm run test:browser`. GitHub Actions runs them on every pull request.

## The street

The homepage opens on a 3D shopping street (`src/street/engine.js`, three.js, loaded after the page). The shops, their neon signs and colours are listed in `src/data/street.js`. Visitors without WebGL, on data saver or on a slow device get the same shops as pictures.

The shopfront pictures at the top of inner pages live in `public/street/shop-*.webp`. After changing a sign or the street, redraw them with `node scripts/render-street.mjs` (needs Playwright with Chromium).

The client shops play a silent recording of the real store being browsed (`film` in `src/data/projects.js`, files in `public/films`, 960x594 H.264). A film is fetched only when the visitor stops at that shop, and not on 2G/3G. Its first frame is the picture in the window, `public/street/<slug>.webp`.

The sound (`src/street/sound.js`) is made in the browser and kept quiet, as if far away. It is on by default: it plays as soon as the street is up if the browser allows it, otherwise with the visitor's first tap, click or key anywhere on the page. The button turns it off, which is remembered for the next visit. It stops when the street is out of sight.

After opening their shop, visitors can take it away as a picture and a 7 second MP4 (`src/street/keepsake.js`). Both are painted in the browser over `public/street/mine-*.webp`; nothing is uploaded. Browsers without an H.264 encoder offer the picture only. Redraw the two pictures with `node scripts/render-street.mjs mine`.

After opening their shop, visitors can also ask "محلي بكام؟" (`src/components/Estimate.jsx`): three questions give the platform, package, price and delivery time, ready to send on WhatsApp or carry into the request form. The questions are in `src/data/estimate.js`; every price comes from `packages.js`. Shopify, Qumra, Salla and Zid have no published price, so it says so instead of giving a number.

The same questions open from the packages (`PackagePicker`), for visitors who never open a shop. Projects larger than the packages go to `/contact?project=large`, which asks for the company and what it needs.

Every visitor needs a way out of the street: prices and WhatsApp are linked under the shop's name field, the WhatsApp button appears from the second shop on, and phones have a call button in the header.

Store offer terms and the delivery time of every package live in `src/data/offer.js`.
