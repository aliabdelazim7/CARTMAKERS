import { SITE_CONFIG } from './data/siteConfig.js';
import { organizationNode, websiteNode, nicheSchema } from './data/schema.js';
import { SERVICES } from './data/services.js';
import { projects } from './data/projects.js';
import { insightArticles } from './data/insights.js';

// Titles, descriptions and structured data for every public page. The build writes them into
// the HTML, and nothing changes them later in the browser.
const ORIGIN = SITE_CONFIG.url;
const ORG = { '@id': `${ORIGIN}/#organization` };
const DEFAULT_IMAGE = `${ORIGIN}/assets/cartmakers-share.png`;
const faqNode = (url, faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${url}#faq`, mainEntity: faq.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) });
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${ORIGIN}${path}` })) });

const page = (path, title, description, extra = {}) => {
  const url = `${ORIGIN}${path}`;
  return {
    path, title, description, url, type: 'website', image: DEFAULT_IMAGE,
    schema: [{ '@context': 'https://schema.org', '@type': extra.schemaType || 'WebPage', '@id': `${url}#webpage`, name: title, description, url, inLanguage: 'ar-EG', publisher: ORG, isPartOf: { '@id': `${ORIGIN}/#website` } }],
    ...extra,
  };
};

export function allPages(homeFaq, checkupFaq) {
  const own = projects.filter((p) => p.ownWork);
  return [
    page('/', 'تصميم متاجر ومواقع في مصر: Shopify وسلة وWordPress | CartMakers', 'شركة تصميم متاجر إلكترونية ومواقع في مصر على WordPress وShopify وقُمرة وسلة وزد. أسعار معلنة من 5,000 جنيه، وأوردر تجريبي قبل التسليم.', {
      schema: [{ '@context': 'https://schema.org', ...organizationNode() }, { '@context': 'https://schema.org', ...websiteNode() }, faqNode(`${ORIGIN}/`, homeFaq)],
    }),
    page('/services', 'خدمات تصميم المتاجر والمواقع | CartMakers', 'كل خدمات CartMakers: متاجر WooCommerce وShopify وقُمرة وسلة وزد، مواقع شركات وعيادات وعقارات ورحلات، ومنصات كورسات.', { schemaType: 'CollectionPage' }),
    ...SERVICES.map((s) => {
      const url = `${ORIGIN}${s.path}`;
      const service = s.niche ? nicheSchema(s.niche) : [
        { '@context': 'https://schema.org', '@type': 'Service', '@id': `${url}#service`, name: s.nav, serviceType: s.nav, description: s.metaDescription, url, inLanguage: 'ar-EG', areaServed: s.platform === 'salla' || s.platform === 'zid' ? ['EG', 'SA'] : 'EG', provider: ORG },
        faqNode(url, s.faq),
      ];
      return page(s.path, s.metaTitle, s.metaDescription, { schema: [...service, crumbs([['الرئيسية', '/'], ['الخدمات', '/services'], [s.nav, s.path]])] });
    }),
    page('/packages', 'أسعار تصميم المواقع والمتاجر في مصر | CartMakers', 'أسعار باقات تصميم المتاجر ومواقع الشركات والعيادات والرحلات ومنصات الكورسات بالجنيه المصري، وتفاصيل كل باقة ومدة التسليم.'),
    page('/portfolio', 'أعمالنا: متاجر ومواقع نفذناها | CartMakers', 'متاجر ومواقع من تنفيذ CartMakers: 9TEN وVelora وPharaohs Stone وVervac، ونماذج شغالة تقدر تجربها من موبايلك.', { schemaType: 'CollectionPage' }),
    ...own.map((p) => page(`/projects/${p.slug}`, `${p.title}: ${p.tag} | أعمال CartMakers`, `${p.summary} مشروع من تنفيذ CartMakers.`, { type: 'article', image: `${ORIGIN}${p.image}`, schemaType: 'CreativeWork' })),
    page('/about', 'عن CartMakers | كارت ميكرز لتصميم المواقع', 'CartMakers، أو كارت ميكرز، شركة تصميم متاجر إلكترونية ومواقع من المنصورة بتشتغل مع عملاء في كل محافظات مصر والخليج.', { schemaType: 'AboutPage' }),
    page('/checkup', 'افحص متجرك ببلاش: السرعة والموبايل والـ Pixel | CartMakers', 'حط لينك متجرك، وشوف في أقل من نص دقيقة سرعته ووزن صفحته، وهل متظبط على الموبايل، وهل Meta Pixel متركب. مجاني ومن غير تسجيل.', { schema: [faqNode(`${ORIGIN}/checkup`, checkupFaq)] }),
    page('/contact', 'تواصل معنا واحكي عن مشروعك | CartMakers', 'اطلب مكالمة أو كلمنا على واتساب. هنقولك المنصة المناسبة لمتجرك أو موقعك، والسعر، وميعاد التسليم.', { schemaType: 'ContactPage' }),
    page('/insights', 'مدونة CartMakers: نصايح للمتاجر الإلكترونية', 'مقالات عملية عن المتاجر الإلكترونية في مصر: الدفع عند الاستلام، الشحن، سرعة الموبايل، وقياس الإعلانات.', { schemaType: 'CollectionPage' }),
    ...Object.values(insightArticles).map((a) => {
      const url = `${ORIGIN}${a.path}`;
      const article = { '@context': 'https://schema.org', '@type': 'Article', '@id': `${url}#article`, headline: a.title, description: a.description, url, image: DEFAULT_IMAGE, inLanguage: 'ar-EG', ...(a.date && { datePublished: a.date, dateModified: a.date }), author: ORG, publisher: ORG, mainEntityOfPage: url };
      return page(a.path, `${a.title} | CartMakers`, a.description, { type: 'article', schema: a.faq ? [article, faqNode(url, a.faq)] : [article] });
    }),
    page('/policies', 'السياسات والخصوصية وبنود الاتفاق | CartMakers', 'سياسة الخصوصية وبنود التعامل مع CartMakers: الدفع، النطاق، التعديلات، التسليم، والملكية.'),
  ];
}
export const NOT_FOUND = page('/404', 'الصفحة مش موجودة | CartMakers', 'الرابط ده مش موجود على موقع CartMakers.', { noindex: true });
