// "محلي بكام؟": three questions that lead to a published package. Every price, delivery time and
// platform comes from packages.js, offer.js and platforms.js, so nothing here can disagree with the packages page.
import { DELIVERY } from './offer.js';
import { PACKAGE_CATEGORIES } from './packages.js';
import { PLATFORMS, recommendPlatforms } from './platforms.js';

// Each answer names the smallest package that covers it (0, 1 or 2). The larger of the two answers wins.
// `beyond` marks an answer larger than our largest package, whose extra work is priced separately.
const QUESTIONS = {
  stores: [
    {
      ask: 'هتبيع فين، وإزاي؟',
      options: [
        { text: 'في مصر، وأملك كل حاجة', choose: { market: 'eg', priority: 'own' } },
        { text: 'في مصر، من غير هم تقني', choose: { market: 'eg', priority: 'easy' } },
        { text: 'في السعودية', choose: { market: 'sa', priority: 'easy' } },
        { text: 'في أكتر من بلد', choose: { market: 'intl', priority: 'easy' } },
      ],
    },
    {
      ask: 'محتاج إيه من أول يوم؟',
      options: [
        { text: 'أبدأ أبيع: منتجاتي والدفع والشحن', tier: 0 },
        { text: 'دفع بالكارت، ومقاسات وألوان، وأعرف الأوردر جه من أنهي إعلان', tier: 1 },
        { text: 'صفحات لحملاتي، وتذكير للي ساب السلة', tier: 2 },
      ],
    },
  ],
  sites: [
    {
      ask: 'موقعك فيه كام صفحة تقريبًا؟',
      options: [{ text: 'لحد 5 صفحات', tier: 0 }, { text: 'من 6 لـ 8', tier: 1 }, { text: 'من 9 لـ 12', tier: 2 }, { text: 'أكتر من 12', tier: 2, beyond: 'الصفحات' }],
    },
    {
      ask: 'عايز الموقع يعملك إيه؟',
      options: [
        { text: 'يعرّف الناس بيا ويخليهم يكلموني', tier: 0 },
        { text: 'يعرض أعمالي ويستقبل طلبات عروض الأسعار', tier: 1 },
        { text: 'أضيف مشاريعي بنفسي، وأعمل صفحات لحملاتي', tier: 2 },
      ],
    },
  ],
  clinics: [
    {
      ask: 'عيادتك حجمها إيه؟',
      options: [{ text: 'عيادة واحدة', tier: 0 }, { text: 'مركز فيه أكتر من تخصص', tier: 1 }, { text: 'أكتر من فرع', tier: 2 }],
    },
    {
      ask: 'أهم حاجة من الموقع؟',
      options: [
        { text: 'المريض يعرف المواعيد ويحجز على واتساب', tier: 0 },
        { text: 'خدماتي مجهزة للبحث، وأعرف الحجز جه منين', tier: 1 },
        { text: 'صفحات لعروضي وإعلاناتي، وتقرير بكل حجز', tier: 2 },
      ],
    },
  ],
  travel: [
    {
      ask: 'بتعرض برامج قد إيه؟',
      options: [{ text: 'كام برنامج أساسي', tier: 0 }, { text: 'برامج كتير لكذا وجهة', tier: 1 }],
    },
    {
      ask: 'أهم حاجة من الموقع؟',
      options: [
        { text: 'الزائر يشوف البرنامج ويبعت طلب حجز', tier: 0 },
        { text: 'يصفّي البرامج، وأعرف الحجز جه منين', tier: 1 },
        { text: 'صفحة لكل عرض وحملة، وتقارير كاملة', tier: 2 },
      ],
    },
  ],
  academies: [
    {
      ask: 'هتبدأ بكام كورس؟',
      options: [{ text: 'لحد 5 كورسات', tier: 0 }, { text: 'من 6 لـ 10', tier: 1 }, { text: 'من 11 لـ 20', tier: 2 }, { text: 'أكتر من 20', tier: 2, beyond: 'الكورسات' }],
    },
    {
      ask: 'الطالب هيدفع إزاي؟',
      options: [
        { text: 'يحوّل، وأنا أأكد التسجيل بنفسي', tier: 0 },
        { text: 'يدفع أونلاين والكورس يفتح لوحده', tier: 1 },
        { text: 'باقات واشتراكات، وصفحة لكل عرض', tier: 2 },
      ],
    },
  ],
};

const FIRST = {
  ask: 'محلك هيقدّم إيه؟',
  options: [['stores', 'منتجات بتتباع'], ['sites', 'خدمات شركة أو مكتب'], ['clinics', 'عيادة أو مركز طبي'], ['travel', 'رحلات وسياحة'], ['academies', 'كورسات']].map(([kind, text]) => ({ kind, text })),
};
export const STEPS = 3;

// `answers` holds the number of the option picked for each question so far.
export const questionAt = (answers) => (answers.length ? QUESTIONS[FIRST.options[answers[0]].kind][answers.length - 1] : FIRST);

// Null until the three questions are answered. `pack` is null where we publish no fixed price.
export function estimate(answers) {
  if (answers.length < STEPS) return null;
  const { kind } = FIRST.options[answers[0]];
  const picked = QUESTIONS[kind].map((question, i) => question.options[answers[i + 1]]);
  const category = PACKAGE_CATEGORIES.find((c) => c.id === kind);
  const { ids, why } = recommendPlatforms(picked[0].choose || { priority: 'own' });
  const ours = ids[0] === 'wordpress';
  const pack = ours ? category.list[Math.max(...picked.map((o) => o.tier || 0))] : null;
  const names = PLATFORMS.filter((p) => ids.includes(p.id)).map((p) => p.name).join(' أو ');
  const beyond = picked.find((o) => o.beyond)?.beyond || '';
  return {
    kind, label: category.label, pack, ids,
    platform: ours && kind === 'stores' ? 'WordPress مع WooCommerce' : names,
    why: kind === 'stores' ? why : '',
    delivery: beyond ? 'بنتفق عليه مكتوب قبل ما نبدأ' : `${DELIVERY} من استلام المحتوى`,
    beyond,
    needs: picked.map((o) => o.text),
    // Someone selling in Egypt can see a published price for the same needs on WooCommerce.
    priced: !ours && picked[0].choose.market === 'eg' ? [answers[0], 0, answers[2]] : null,
  };
}
