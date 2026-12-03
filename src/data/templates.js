// Proposed design directions per niche, written in our own words (December 2026).
// These are PROPOSED examples of what CartMakers can build: page structures and features
// we can execute for a client in each niche. They are not completed client work and not
// past projects. Each example can link to a public live-preview page that illustrates the
// shape ("شوف المعاينة"); no third-party names and no copied assets appear on the site.
// previewUrl: null means the original preview is unavailable (checked December 2026).
// frameBlocked: true means the preview server sends X-Frame-Options/CSP that forbids
// embedding, so the viewer falls back to an open-in-new-tab link only.
export const TEMPLATES = {
  ecommerce: {
    items: [
      {
        title: 'متجر ملابس وتجزئة',
        previewUrl: 'https://templatekits.c-kav.com/demo3/vaya/',
        desc: 'رئيسية فيها أقسام التصنيفات وأحدث المنتجات، صفحة منتج بمعرض صور ومقاسات وألوان، سلة وCheckout بسيط، ودفع إلكتروني وتحويلات فورية.',
        fit: 'يناسب براند ملابس أو إكسسوارات محلي بيبدأ يبيع أونلاين.',
      },
      {
        title: 'متجر إلكترونيات وموبايلات',
        previewUrl: 'https://fullkit.moxcreative.com/clicknbuy/template-kit/homepage/',
        desc: 'عرض المواصفات بوضوح والمقارنة بين المنتجات، بحث وفلترة بالفئة والسعر، وأزرار شراء ثابتة على الموبايل عشان الطلب متتهش.',
        fit: 'يناسب متاجر الموبايلات والإكسسوارات والأجهزة، فئة كبيرة في مصر.',
      },
      {
        title: 'متجر متعدد الأقسام',
        previewUrl: 'https://wpglozin.com/',
        frameBlocked: true,
        desc: 'صفحات تصنيف مرنة لأكثر من خط منتجات (موضة، تجميل، أثاث)، عدادات عروض، وطلب سريع على واتساب جنب الدفع الإلكتروني.',
        fit: 'يناسب تاجر عنده أكثر من خط منتجات وعايز متجر واحد يغطيهم.',
      },
    ],
  },
  clinics: {
    items: [
      {
        title: 'موقع عيادة أسنان',
        previewUrl: 'https://templates.sparklethings.com/dentra/template-kit/home/',
        desc: 'صفحات خدمات وخطط علاج وأسعار، ملف لكل دكتور، وزر حجز موعد على واتساب في كل صفحة عشان المريض ميدورش.',
        fit: 'يناسب عيادة أسنان فردية أو سلسلة فروع صغيرة.',
      },
      {
        title: 'مركز طبي متعدد التخصصات',
        previewUrl: 'https://hrkit.rometheme.pro/zenadol/',
        desc: 'صفحة لكل تخصص، جدول مواعيد واضح، ونموذج حجز بسيط بالاسم ورقم التليفون يوصل إشعار فوري للفريق.',
        fit: 'يناسب مركز فيه أكثر من تخصص ومحتاج ينظم الحجوزات.',
      },
      {
        title: 'عيادة بخدمات مدفوعة أونلاين',
        previewUrl: 'https://salvavita.modeltheme.com/',
        desc: 'حجز مع دفع مقدم للكشف أو الجلسة، وإمكانية بيع باقات متابعة أو منتجات من نفس الموقع.',
        fit: 'يناسب عيادة عايزة تقلل الـno-show وتبيع خدماتها أونلاين.',
      },
    ],
  },
  'real-estate': {
    items: [
      {
        title: 'موقع شركة عقارات أو وسيط',
        previewUrl: 'https://kit.kitpixel.com/homely/template-kit/home/',
        desc: 'قوائم وحدات بفلترة بالمنطقة والسعر والمساحة، صفحة وحدة بمعرض صور وتفاصيل وخريطة، ونموذج استفسار يوصل للمبيعات مباشرة.',
        fit: 'يناسب شركة وساطة عندها مخزون وحدات وعايزة تعرضه منظم.',
      },
      {
        title: 'موقع مطور أو كومباوند',
        previewUrl: 'https://demoapus2.com/landing-page/houzing/',
        desc: 'صفحة لكل مشروع بالماستر بلان والوحدات المتاحة وخطط السداد، ونموذج حجز معاينة أو مكالمة مع فريق المبيعات.',
        fit: 'يناسب مطور عقاري بيبيع شقق وفلل، النموذج الشائع في مصر.',
      },
      {
        title: 'موقع عرض وحدات للبيع',
        previewUrl: 'https://dev261.kodesolution.com/realexa/intro/',
        frameBlocked: true,
        desc: 'أكثر من شكل للصفحة الرئيسية حسب الموسم أو المشروع، صفحات تفاصيل وحدات، وتواصل سريع على واتساب لكل استفسار.',
        fit: 'يناسب مسوّق عقاري بيشتغل على أكثر من مشروع في نفس الوقت.',
      },
    ],
  },
  courses: {
    items: [
      {
        title: 'منصة كورسات لصانع محتوى',
        previewUrl: 'https://validthemes.net/landing-page/learna/',
        desc: 'كتالوج كورسات، صفحات دروس منظمة في أقسام مع كويزات، وبيع بالجنيه مع دفع إلكتروني وتفعيل تلقائي للاشتراك.',
        fit: 'يناسب مدرب أو صانع محتوى بيبيع كورساته بنفسه.',
      },
      {
        title: 'موقع معهد أو مركز تدريب',
        previewUrl: 'https://skola.madrasthemes.com/',
        frameBlocked: true,
        desc: 'عرض البرامج والدورات والمدربين، نموذج تسجيل للطلاب، وصفحة لكل برنامج بالمحاور والمواعيد والرسوم.',
        fit: 'يناسب معاهد ومراكز تدريب، مش بس الأفراد.',
      },
      {
        title: 'أكاديمية أونلاين كاملة',
        previewUrl: 'https://demoapus1.com/landing-page/educrat/',
        desc: 'محتوى مقيد بالاشتراك، إدارة طلبة واختبارات وشهادات، ولوحة متابعة للطالب يشوف فيها تقدمه.',
        fit: 'يناسب مشروع تعليمي أكبر محتاج نظام إدارة تعلم كامل.',
      },
    ],
  },
  tourism: {
    items: [
      {
        title: 'موقع شركة حج وعمرة',
        previewUrl: 'https://demo.afkaristudio.com/qahira/',
        desc: 'عرض الباقات بالأسعار وتواريخ السفر، صفحة تفاصيل لكل باقة بالبرنامج والإقامة، ونموذج حجز بالبيانات الأساسية.',
        fit: 'يناسب شركات الحج والعمرة، وهو سوق كبير في مصر.',
      },
      {
        title: 'موقع رحلات سفاري وبحر أحمر',
        previewUrl: 'https://demo.deverust.com/sandtrail/template-kit/home/',
        desc: 'كتالوج رحلات يومية وباقات، صفحة تفاصيل الرحلة بالبرنامج اليومي والمشمول وغير المشمول، ونموذج حجز سريع.',
        fit: 'يناسب شركات السفاري والرحلات البحرية واليومية.',
      },
      {
        title: 'موقع رحلات نيلية ويومية',
        previewUrl: 'https://htmldesigntemplates.com/travelin/',
        frameBlocked: true,
        desc: 'تركيز على الحجز المباشر على واتساب، صفحات وجهات منظمة، ومعرض صور لكل رحلة يقنع العميل قبل ما يسأل.',
        fit: 'يناسب شركات الرحلات النيلية واليومية داخل مصر.',
      },
    ],
  },
};
