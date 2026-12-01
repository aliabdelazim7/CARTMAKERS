export const projectBlueprints = {
  'her-majesty-world': {
    speedScore: '96/100',
    stack: ['WooCommerce', 'Paymob', 'Bosta', 'RTL'],
    conversionFocus: 'تصفح الكولكشن بصريًا مع تقليل خطوات الـ Checkout لرفع إتمام الطلب من الموبايل',
    badgeLabel: 'Production Build',
  },
  'eg-moms-recipes': {
    speedScore: '98/100',
    stack: ['WordPress', 'SEO', 'GA4', 'Schema'],
    conversionFocus: 'هيكلة الوصفات والتصنيفات لتحسين الظهور في البحث وزيادة مدة بقاء القارئ',
    badgeLabel: 'Live Blueprint',
  },
  vervac: {
    speedScore: '95/100',
    stack: ['WooCommerce', 'Tap Payments', 'Academy', 'RTL'],
    conversionFocus: 'ربط المحتوى التعليمي بمسار الشراء لبناء الثقة ورفع متوسط قيمة السلة',
    badgeLabel: 'Production Build',
  },
  velora: {
    speedScore: '97/100',
    stack: ['WooCommerce', 'Paymob', 'Wishlist', 'RTL'],
    conversionFocus: 'تقسيم المتجر حسب المناسبة لتسريع اختيار الهدية وإتمام الدفع في نفس الجلسة',
    badgeLabel: 'Production Build',
  },
  'pharaohs-stone': {
    speedScore: '96/100',
    stack: ['WordPress', 'SEO', 'WhatsApp', 'RTL'],
    conversionFocus: 'تحويل زيارات المشاريع والخدمات إلى طلبات تسعير مباشرة عبر WhatsApp',
    badgeLabel: 'Production Build',
  },
  'islamisch-akademisch': {
    speedScore: '97/100',
    stack: ['WordPress', 'Lead Form', 'GA4', 'SEO'],
    conversionFocus: 'تأهيل أولياء الأمور عبر نموذج تقييم مجاني يجمع بيانات الطالب قبل المكالمة',
    badgeLabel: 'Production Build',
  },
  ufuqar: {
    speedScore: '94/100',
    stack: ['WordPress', 'SEO', 'GA4', 'RTL'],
    conversionFocus: 'ترتيب الأخبار العاجلة والتصنيفات الكثيفة لتحميل سريع وتصفح مريح على الموبايل',
    badgeLabel: 'Live Blueprint',
  },
  'selim-marketing': {
    speedScore: '95/100',
    stack: ['WooCommerce', 'Paymob', 'Account', 'RTL'],
    conversionFocus: 'تقسيم الخدمات حسب المنصة لتحويل الباقات التسويقية إلى منتجات قابلة للشراء الفوري',
    badgeLabel: 'Production Build',
  },
  '9ten': {
    speedScore: '96/100',
    stack: ['WooCommerce', 'Paymob', 'Bosta', 'RTL'],
    conversionFocus: 'اختصار أول قرار للزائر بتقسيم رجالي ونسائي واضح مع سياسات استبدال ترفع الثقة',
    badgeLabel: 'Production Build',
  },
  'black-horses': {
    speedScore: '96/100',
    stack: ['WordPress', 'SEO', 'GA4', 'RTL'],
    conversionFocus: 'إبراز المشاريع الهندسية الموثقة لتعزيز مصداقية الشركة وتحفيز طلبات التعاقد',
    badgeLabel: 'Production Build',
  },
  'sandy-collection': {
    speedScore: '97/100',
    stack: ['WooCommerce', 'Paymob', 'Quick View', 'Wishlist'],
    conversionFocus: 'تقريب قرار الشراء عبر Quick View وWishlist وعرض بصري يبرز تفاصيل القطع',
    badgeLabel: 'Production Build',
  },
  'la-maison-francaise': {
    speedScore: '98/100',
    stack: ['WordPress', 'WhatsApp', 'GA4', 'SEO'],
    conversionFocus: 'إزالة تردد ولي الأمر بشرح المتابعة والفئات العمرية قبل دعوة الحصة التجريبية',
    badgeLabel: 'Live Blueprint',
  },
  opreva: {
    speedScore: '95/100',
    stack: ['WooCommerce', 'Paymob', 'Bosta', 'Wishlist'],
    conversionFocus: 'ربط المكونات الفعالة بالفئات والعروض لتبسيط اختيار روتين البشرة وزيادة التحويل',
    badgeLabel: 'Production Build',
  },
  'ms-uniforms': {
    speedScore: '95/100',
    stack: ['WooCommerce', 'Paymob', 'Bosta', 'RTL'],
    conversionFocus: 'تسهيل اختيار المقاس واللون داخل صفحة المنتج لتقليل التردد وإتمام الطلب بسرعة',
    badgeLabel: 'Production Build',
  },
  'quran-academy': {
    speedScore: '96/100',
    stack: ['WordPress', 'SEO', 'WhatsApp', 'GA4'],
    conversionFocus: 'توزيع أزرار التسجيل عبر رحلة شرح البرامج لالتقاط الطالب في لحظة الاقتناع',
    badgeLabel: 'Live Blueprint',
  },
  'shopping-online-store': {
    speedScore: '94/100',
    stack: ['WooCommerce', 'Paymob', 'Blog', 'RTL'],
    conversionFocus: 'دمج محتوى التخييم مع كتالوج الأسعار لمساعدة العميل على اختيار المعدات بثقة',
    badgeLabel: 'Live Blueprint',
  },
};

const defaultBlueprintMeta = {
  speedScore: '95/100',
  stack: ['WordPress', 'SEO', 'GA4', 'RTL'],
  conversionFocus: 'بنية متوافقة مع الموبايل تركز على وضوح المسار وتقليل احتكاك التحويل',
  badgeLabel: 'Live Blueprint',
};

export function getBlueprintMeta(slug) {
  return projectBlueprints[slug] ?? defaultBlueprintMeta;
}
