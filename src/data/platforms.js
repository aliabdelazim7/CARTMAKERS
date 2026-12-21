// Platform facts are kept to what each platform publishes about itself. No fees are quoted,
// because they change and are paid to the platform, not to CartMakers.
export const PLATFORMS = [
  {
    id: 'wordpress', name: 'WordPress', sub: 'مع WooCommerce للمتاجر', path: '/services/wordpress',
    best: 'اللي عايز يملك متجره بالكامل',
    pays: 'مفيش اشتراك للمنصة. استضافة ودومين بس',
    market: 'مصر وأي سوق تاني',
    payments: 'Paymob وInstaPay والدفع عند الاستلام',
  },
  {
    id: 'shopify', name: 'Shopify', sub: 'شوبيفاي', path: '/services/shopify',
    best: 'اللي عايز يبيع كتير من غير هم تقني',
    pays: 'اشتراك شهري لشوبيفاي بالدولار',
    market: 'مصر والأسواق العالمية',
    payments: 'Paymob والدفع عند الاستلام',
  },
  {
    // From qumra.cloud, December 2026: no commission on sales, free trial, Paymob and PayTabs, Bosta, Mylerz and Aramex.
    id: 'qumra', name: 'قُمرة', sub: 'Qumra، إحنا شريك ليها', path: '/services/qumra',
    best: 'اللي بيبيع في مصر وعايز يبدأ بسرعة',
    pays: 'اشتراك شهري بالجنيه، ومن غير عمولة على المبيعات',
    market: 'مصر',
    payments: 'Paymob وPayTabs وبوابات تانية',
  },
  {
    id: 'salla', name: 'سلة', sub: 'Salla', path: '/services/salla',
    best: 'اللي بيبيع في السعودية',
    pays: 'باقة مجانية، وباقات باشتراك',
    market: 'السعودية',
    payments: 'وسائل الدفع السعودية بعد توثيق المتجر',
  },
  {
    id: 'zid', name: 'زد', sub: 'Zid', path: '/services/zid',
    best: 'تاجر سعودي عنده شحن وفروع كتير',
    pays: 'باقة مجانية، وباقات باشتراك',
    market: 'السعودية',
    payments: 'وسائل الدفع السعودية بعد ربط السجل التجاري',
  },
];

export const CHOOSER = {
  market: { label: 'هتبيع فين؟', options: [['eg', 'مصر'], ['sa', 'السعودية'], ['intl', 'أكتر من بلد']] },
  priority: { label: 'إيه الأهم ليك؟', options: [['own', 'أملك كل حاجة'], ['easy', 'تشغيل من غير هم تقني']] },
};

export function recommendPlatforms({ market, priority }) {
  if (priority === 'own') return { ids: ['wordpress'], why: 'الموقع والبيانات ملكك، ومفيش اشتراك شهري لمنصة. المقابل إن التحديثات والصيانة مسؤوليتك.' };
  if (market === 'sa') return { ids: ['salla', 'zid'], why: 'الاتنين معمولين للسوق السعودي: الدفع والشحن المحلي جاهزين. بنختار بينهم حسب الشحن والفروع عندك.' };
  if (market === 'eg') return { ids: ['qumra', 'shopify'], why: 'الاتنين شايلين الاستضافة والتحديثات. قُمرة منصة مصرية واشتراكها بالجنيه، وShopify أنسب لو ناوي تبيع بره مصر.' };
  return { ids: ['shopify'], why: 'المنصة شايلة الاستضافة والتحديثات والحماية. المقابل اشتراك شهري بالدولار.' };
}
