// Single source of truth for contact and social data (used by the app, prerender and schema).
export const SITE_CONFIG = {
  url: 'https://www.cart-makers.com',
  email: 'contact@cart-makers.com',
  whatsapp: '201558334626',
  social: {
    facebook: 'https://www.facebook.com/cart.makerss/',
    // Confirmed by the owner (3 Dec 2026): car.tmakers is correct. App, footer and schema all read this value.
    instagram: 'https://www.instagram.com/car.tmakers/',
    tiktok: 'https://www.tiktok.com/@cart.makers',
  },
  location: 'المنصورة، مصر · خدمة لجميع المحافظات',
  city: 'المنصورة',
  cityEn: 'Mansoura',
  region: 'الدقهلية',
  country: 'EG',
  // Founder block: the About page renders this section ONLY when `name` is set.
  // Fill with real data only (name, title, photo path, bio). Leave empty until then.
  founder: { name: '', title: '', photo: '', bio: '' },
};
