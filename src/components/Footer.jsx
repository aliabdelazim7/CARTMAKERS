import React from 'react';
import { AtSign, Mail, MessageCircle, Music2, Share2 } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

export const CONTACT = {
  email: 'contact@cart-makers.com',
  emailHref: 'mailto:contact@cart-makers.com',
  whatsapp: '201558334626',
  whatsappDisplay: '+201558334626',
  whatsappHref:
    'https://wa.me/201558334626?text=%D8%A3%D9%87%D9%84%D9%8B%D8%A7%D8%8C%20محتاج%20أعرف%20أنسب%20حل%20لموقعي%20أو%20متجري.%20ممكن%20تفاصيل%20الباقات%20والخطوات؟',
  facebook: 'https://www.facebook.com/cart.makerss/',
  instagram: SITE_CONFIG.social.instagram,
  tiktok: 'https://www.tiktok.com/@cart.makers',
};

const SOCIAL_LINKS = [
  { label: 'Facebook', href: CONTACT.facebook, Icon: Share2 },
  { label: 'Instagram', href: CONTACT.instagram, Icon: AtSign },
  { label: 'TikTok', href: CONTACT.tiktok, Icon: Music2 },
];

export function trackEvent(name, params = {}) {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('trackCustom', name, params);
  }
}

export function ContactFooter({ packageName }) {
  const whatsappHref = packageName
    ? `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
        `أهلًا، مهتم بباقة ${packageName} لموقعي أو متجري. ممكن تفاصيل الخطوات؟`
      )}`
    : CONTACT.whatsappHref;

  return (
    <>
      <a
        className="whatsapp-float"
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل معنا على واتساب"
        title="تواصل معنا على واتساب"
        onClick={() => trackEvent('whatsapp_clicked', { placement: 'floating' })}
      >
        <MessageCircle size={22} strokeWidth={2.4} />
        <span>كلّمنا على واتساب</span>
      </a>
      <footer className="footer shell" dir="rtl">
        <div className="footer-top">
          <a className="brand footer-brand" href="/#top">
            <img
              className="brand-logo"
              src="/assets/cartmakers-new-logo.webp"
              alt="CartMakers — اللوجو الرسمي"
            />
          </a>
          <nav className="footer-links" aria-label="روابط الموقع">
            <a href="/about">من نحن</a>
            <a href="/portfolio">النماذج</a>
            <a href="/insights">المدونة</a>
            <a href="/services/clinics">مواقع عيادات</a>
            <a href="/services/real-estate">مواقع عقارات</a>
            <a href="/services/courses">منصات كورسات</a>
            <a href="/services/tourism">مواقع سياحة</a>
            <a href="/contact">تواصل معنا</a>
            <a className="footer-policy" href="/policies">
              السياسة والخصوصية
            </a>
          </nav>
          <div className="footer-contact">
            <div className="footer-contact-actions">
              <a href={CONTACT.emailHref}>
                <Mail size={14} /> {CONTACT.email}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('whatsapp_clicked')}
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
            <div className="footer-socials" aria-label="قنوات التواصل الاجتماعي">
              {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label}>
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>WordPress &amp; WooCommerce · مصر</span>
          <span>{SITE_CONFIG.location}</span>
          <span>© 2026 CartMakers</span>
        </div>
      </footer>
    </>
  );
}

/* ============================================================================
   1. ContactUsPage (/contact)
   ============================================================================ */

