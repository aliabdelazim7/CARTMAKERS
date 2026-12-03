import { SITE_CONFIG } from './siteConfig.js';

const { url: ORIGIN } = SITE_CONFIG;

// Organization + local business node (Mansoura, serves all of Egypt). No street address or geo is
// published because none was provided; add `streetAddress` / `geo` when available.
export function organizationNode() {
  return {
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${ORIGIN}/#organization`,
    name: 'CartMakers',
    description: 'شركة تصميم مواقع في مصر: بناء وتطوير المواقع والمتاجر الإلكترونية وأنظمة التجارة للبراندات النامية.',
    url: ORIGIN,
    alternateName: ['Cart Makers', 'كارت ميكرز'],
    logo: `${ORIGIN}/assets/cartmakers-new-logo.webp`,
    image: `${ORIGIN}/assets/cartmakers-social-cover.png`,
    email: SITE_CONFIG.email,
    telephone: `+${SITE_CONFIG.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE_CONFIG.cityEn,
      addressRegion: 'Dakahlia',
      addressCountry: SITE_CONFIG.country,
    },
    areaServed: { '@type': 'Country', name: 'Egypt' },
    knowsLanguage: ['ar', 'en'],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: `+${SITE_CONFIG.whatsapp}`,
      email: SITE_CONFIG.email,
      availableLanguage: ['Arabic', 'English'],
    },
    sameAs: [SITE_CONFIG.social.facebook, SITE_CONFIG.social.instagram, SITE_CONFIG.social.tiktok],
  };
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': `${ORIGIN}/#website`,
    name: 'CartMakers',
    alternateName: ['Cart Makers', 'كارت ميكرز'],
    url: ORIGIN,
    inLanguage: 'ar-EG',
    publisher: { '@id': `${ORIGIN}/#organization` },
  };
}

export function nicheSchema(niche) {
  const url = `${ORIGIN}${niche.path}`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name: niche.serviceName,
      serviceType: niche.serviceType,
      description: niche.description,
      url,
      inLanguage: 'ar-EG',
      areaServed: { '@type': 'Country', name: 'Egypt' },
      audience: { '@type': 'BusinessAudience', audienceType: niche.audienceType },
      provider: { '@id': `${ORIGIN}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: niche.faq.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ];
}
