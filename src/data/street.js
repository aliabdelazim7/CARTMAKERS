import { DELIVERY, OFFER } from './offer.js';
import { PLATFORMS } from './platforms.js';
import { projects } from './projects.js';

// The shops on the homepage street, in walking order. `window` is a picture behind the glass;
// `room` is the wall colour of a shop you can see into.
// A client's shop plays a recording of the real store being browsed (public/films, listed by `film` in projects.js).
const NEON = { opreva: ['OPREVA', '#7ff0e0'], velora: ['Velora', '#ff9cc0'], vervac: ['Vervac', '#ff6b7e'], 'her-majesty-world': ['Her Majesty', '#d59bff'] };
const PLATFORM_LOOK = { wordpress: ['#5cc4ff', '#1b5a7a'], shopify: ['#a6e35f', '#3f6a26'], qumra: ['#8fa8ff', '#24307a'], salla: ['#7ff0d8', '#0b5f66'], zid: ['#d59bff', '#4a2368'] };

export const MINE = { id: 'mine', sign: 'اسم مشروعك', color: '#c7f36b' };
export const SHOPS = [
  MINE,
  ...Object.keys(NEON).map((slug) => projects.find((p) => p.slug === slug)).map((p) => ({ id: p.slug, sign: NEON[p.slug][0], color: NEON[p.slug][1], window: p.slug, film: p.film, title: p.title, text: p.tag, href: `/projects/${p.slug}`, action: 'ادخل المشروع', group: 'work' })),
  ...PLATFORMS.map((p) => ({ id: p.id, sign: p.name, color: PLATFORM_LOOK[p.id][0], room: PLATFORM_LOOK[p.id][1], title: `متاجر ${p.name}`, text: `الأنسب لـ: ${p.best}`, href: p.path, action: 'ادخل واعرف التفاصيل', group: 'platforms' })),
  { id: 'offer', sign: `من ${OFFER.price.toLocaleString('en-US')} جنيه`, color: '#c7f36b', room: '#33420f', title: `متجرك يفتح في ${DELIVERY}`, text: `شامل الدومين والاستضافة أول سنة، وبنضيفلك أول ${OFFER.products} منتج، وتكمل بعدهم براحتك.`, href: '/contact?package=wc-5000', action: 'ابدأ بالعرض ده', group: 'offer' },
];

export const SIGN_COLORS = [['ليموني', '#c7f36b'], ['مرجاني', '#ff7a5c'], ['أزرق', '#6fa8ff'], ['وردي', '#ff9cc8'], ['دهبي', '#ffd166']];

// Storefront pictures at the top of inner pages, drawn by scripts/render-street.mjs.
export const STOREFRONTS = {
  ecommerce: { sign: 'متجرك', color: '#c7f36b', window: 'fashion' },
  wordpress: SHOPS.find((s) => s.id === 'wordpress'), shopify: SHOPS.find((s) => s.id === 'shopify'), qumra: SHOPS.find((s) => s.id === 'qumra'), salla: SHOPS.find((s) => s.id === 'salla'), zid: SHOPS.find((s) => s.id === 'zid'),
  website: { sign: 'شركتك', color: '#6fa8ff', window: 'pharaohs-stone' },
  clinics: { sign: 'عيادتك', color: '#7ff0d8', window: 'clinics' },
  travel: { sign: 'رحلاتك', color: '#ffd166', window: 'travel' },
  realestate: { sign: 'عقاراتك', color: '#ff8a45', room: '#6b4a2b' },
  academies: { sign: 'أكاديميتك', color: '#d59bff', room: '#3b2a63' },
  checkout: { sign: 'الكاشير', color: '#ffd166', room: '#5a4413' },
  tracking: { sign: 'شايف كل حاجة', color: '#6db8ff', room: '#173a5e' },
  services: { sign: 'خدماتنا', color: '#c7f36b', room: '#2c3a5c' },
  packages: { sign: 'الباقات', color: '#ffd166', room: '#4b3b16' },
  portfolio: { sign: 'أعمالنا', color: '#ff8a45', window: '9ten' },
  about: { sign: 'CartMakers', color: '#c7f36b', room: '#2c3a5c' },
  insights: { sign: 'المدونة', color: '#ff9cc8', room: '#5a2742' },
  checkup: { sign: 'افحص متجرك', color: '#7ff0d8', room: '#0b4a4f' },
  policies: { sign: 'السياسات', color: '#6fa8ff', room: '#223456' },
  closed: { sign: 'مقفول', color: '#ff7a5c', shut: true },
  street: { sign: 'اسم مشروعك', color: '#c7f36b', shut: true, dark: true },
};
