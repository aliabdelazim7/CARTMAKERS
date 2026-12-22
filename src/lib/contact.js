import { SITE_CONFIG } from '../data/siteConfig.js';

export const waLink = (message) => `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
export const DEFAULT_WA_MESSAGE = 'أهلًا CartMakers، عندي مشروع ومحتاج أعرف أنسب حل ليا.';
export const EMAIL_HREF = `mailto:${SITE_CONFIG.email}`;
export const TEL_HREF = `tel:+${SITE_CONFIG.whatsapp}`;
export const PHONE_DISPLAY = '+20 155 833 4626';

// Google Analytics only. Never pass anything the visitor typed.
export function measure(name, params = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') window.gtag('event', name, params);
}

// Meta Pixel and Google Analytics. A request sent is `generate_lead` in Google, the name its reports know.
export function track(name, params = {}, standardEvent) {
  measure(standardEvent === 'Lead' ? 'generate_lead' : name, params);
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  if (standardEvent) window.fbq('track', standardEvent, params);
  window.fbq('trackCustom', name, params);
}

const toLatinDigits = (value) =>
  value.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));

// Accepts an Egyptian mobile (01xxxxxxxxx) or an international number with + or 00.
// Returns the cleaned number, or null when nobody could call it back.
export function cleanPhone(value) {
  const digits = toLatinDigits(value).replace(/[\s().-]/g, '').replace(/^00/, '+');
  if (/^01[0125]\d{8}$/.test(digits)) return digits;
  if (/^\+?201[0125]\d{8}$/.test(digits)) return digits.startsWith('+') ? digits : `+${digits}`;
  if (/^\+(?!20)[1-9]\d{7,14}$/.test(digits)) return digits;
  return null;
}
