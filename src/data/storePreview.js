const img = (demo, name) => `/demos/${demo}/img/${name}.webp`;
// Sample stores for the live preview. Products and prices are illustrative.
export const TYPES = {
  fashion: {
    label: 'أزياء', sample: 'دولاب نور', hero: img('fashion', 'hero-f'), headline: 'كولكشن الشتا وصل', menu: ['جديد', 'عبايات', 'فساتين'],
    items: [['عباية بيج واسعة', 1090, img('fashion', 'p3')], ['عباية مطرزة', 980, img('fashion', 'p2')], ['فستان كلاسيك', 2150, img('fashion', 'p9')], ['طقم بالطو', 1450, img('fashion', 'p4')]],
  },
  shoes: {
    label: 'أحذية', sample: 'خطوة', hero: img('shoes', 'hero-s'), headline: 'خطوتك الجاية مريحة', menu: ['رجالي', 'حريمي', 'عروض'],
    items: [['لوفر جلد بني', 980, img('shoes', 'p3')], ['كلاسيك بني', 1250, img('shoes', 'p1')], ['كعب بيج', 1390, img('shoes', 'p8')], ['لوفر أسود', 1100, img('shoes', 'p4')]],
  },
  clinic: {
    label: 'عيادة', sample: 'عيادة ابتسامة', booking: true, hero: img('dental', 'd-hero'), headline: 'احجز كشفك في دقيقة', menu: ['الخدمات', 'الدكاترة', 'المواعيد'],
    items: [['كشف وأشعة', 300, img('dental', 'd-exam')], ['تبييض أسنان', 2500, img('dental', 'd-whiten')], ['تقويم شفاف', 9000, img('dental', 'd-align')], ['زراعة', 8000, img('dental', 'd-implant')]],
  },
  travel: {
    label: 'رحلات', sample: 'مرسى للرحلات', booking: true, hero: img('travel', 'hero'), headline: 'البحر الأحمر مستنيك', menu: ['الوجهات', 'العروض', 'الفنادق'],
    items: [['الغردقة ٤ أيام', 4200, img('travel', 'pkg-hurghada')], ['شرم الشيخ', 5100, img('travel', 'pkg-sharm')], ['الأقصر', 3600, img('travel', 'pkg-luxor')], ['سفاري', 900, img('travel', 'pkg-safari')]],
  },
};
// [name, field, text on the field]
export const COLORS = [['ليموني', '#c7f36b', '#101828'], ['مرجاني', '#ff6f4e', '#101828'], ['أزرق', '#2f5bff', '#ffffff'], ['وردي', '#f4b8cd', '#101828'], ['زيتي', '#0e5c4d', '#ffffff']];
export const egp = (n) => `${n.toLocaleString('en-US')} جنيه`;
