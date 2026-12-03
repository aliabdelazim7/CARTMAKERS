// Per-project analysis notes. Only design/UX observations are kept here.
// Speed scores, badge labels ("Production Build" / "Live Blueprint") and per-project tech/payment
// stacks were removed: they were not verifiable, and CartMakers did not build all of these sites.
const projectInsights = {
  'her-majesty-world': 'تصفح الكولكشن بصريًا مع تقليل خطوات الـ Checkout لرفع إتمام الطلب من الموبايل',
  'eg-moms-recipes': 'هيكلة الوصفات والتصنيفات لتحسين الظهور في البحث وزيادة مدة بقاء القارئ',
  vervac: 'ربط المحتوى التعليمي بمسار الشراء لبناء الثقة ورفع متوسط قيمة السلة',
  velora: 'تقسيم المتجر حسب المناسبة لتسريع اختيار الهدية وإتمام الدفع في نفس الجلسة',
  'pharaohs-stone': 'تحويل زيارات المشاريع والخدمات إلى طلبات تسعير مباشرة عبر WhatsApp',
  'islamisch-akademisch': 'تأهيل أولياء الأمور عبر نموذج تقييم مجاني يجمع بيانات الطالب قبل المكالمة',
  ufuqar: 'ترتيب الأخبار العاجلة والتصنيفات الكثيفة لتحميل سريع وتصفح مريح على الموبايل',
  'selim-marketing': 'تقسيم الخدمات حسب المنصة لتحويل الباقات التسويقية إلى منتجات قابلة للشراء الفوري',
  '9ten': 'اختصار أول قرار للزائر بتقسيم رجالي ونسائي واضح مع سياسات استبدال ترفع الثقة',
  'black-horses': 'إبراز المشاريع الهندسية الموثقة لتعزيز مصداقية الشركة وتحفيز طلبات التعاقد',
  'sandy-collection': 'تقريب قرار الشراء عبر Quick View وWishlist وعرض بصري يبرز تفاصيل القطع',
  'la-maison-francaise': 'إزالة تردد ولي الأمر بشرح المتابعة والفئات العمرية قبل دعوة الحصة التجريبية',
  opreva: 'ربط المكونات الفعالة بالفئات والعروض لتبسيط اختيار روتين البشرة وزيادة التحويل',
  'ms-uniforms': 'تسهيل اختيار المقاس واللون داخل صفحة المنتج لتقليل التردد وإتمام الطلب بسرعة',
  'quran-academy': 'توزيع أزرار التسجيل عبر رحلة شرح البرامج لالتقاط الطالب في لحظة الاقتناع',
  'shopping-online-store': 'دمج محتوى التخييم مع كتالوج الأسعار لمساعدة العميل على اختيار المعدات بثقة',
};

const defaultInsight = 'بنية متوافقة مع الموبايل تركز على وضوح المسار وتقليل احتكاك التحويل';

export function getBlueprintMeta(slug) {
  return { conversionFocus: projectInsights[slug] ?? defaultInsight };
}
