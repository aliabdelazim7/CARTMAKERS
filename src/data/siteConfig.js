// Single source of truth for contact and social data (used by the app, prerender and schema).
export const SITE_CONFIG = {
  url: 'https://www.cart-makers.com',
  email: 'contact@cart-makers.com',
  whatsapp: '201558334626',
  social: {
    facebook: 'https://www.facebook.com/cart.makerss/',
    // NOTE: confirm this handle. It is the one visitors click today (car.tmakers).
    // The old prerender schema used cart.makers; both now read from here.
    instagram: 'https://www.instagram.com/car.tmakers/',
    tiktok: 'https://www.tiktok.com/@cart.makers',
  },
  location: 'المنصورة، مصر · خدمة لجميع المحافظات',
  city: 'المنصورة',
  cityEn: 'Mansoura',
  region: 'الدقهلية',
  country: 'EG',
};
