// Turns what api/checkup.js measured into the report a visitor reads. Every line states something that was
// measured or read from the store's page; there is no overall score. Statuses: good, warn, bad, unknown.
const MB = (bytes) => (bytes >= 100_000 ? `${(bytes / 1e6).toFixed(1)} ميجا` : `${Math.round(bytes / 1000)} كيلو`);
const seconds = (ms) => `${(ms / 1000).toFixed(1)} ثانية`;
const WHERE = { fra1: 'فرانكفورت', iad1: 'أمريكا' };
const count = (n, one, two, few, many) => (n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`);
export const issuesLabel = (n) => count(n, 'حاجة واحدة', 'حاجتين', 'حاجات', 'حاجة');
const imagesLabel = (n) => count(n, 'صورة واحدة', 'صورتين', 'صور', 'صورة');
const grade = (value, good, warn) => (value <= good ? 'good' : value <= warn ? 'warn' : 'bad');
const worst = (...list) => ['bad', 'warn', 'unknown'].find((s) => list.includes(s)) || 'good';

// Response time: Google's own bands (web.dev/ttfb). Mobile LCP: Google's Core Web Vitals bands.
const responseGrade = (ms) => grade(ms, 800, 1800);
const weightGrade = (bytes) => grade(bytes, 3e6, 6e6);
const lcpGrade = (ms) => grade(ms, 2500, 4000);

export function speedCard(f, speed) {
  if (speed) {
    const status = lcpGrade(speed.lcpMs);
    return {
      id: 'speed', area: 'السرعة', status, value: seconds(speed.lcpMs),
      title: { good: 'بيفتح بسرعة على الموبايل', warn: 'بيفتح أبطأ من المطلوب', bad: 'بطيء على الموبايل' }[status],
      text: `ده الوقت لحد ما أكبر جزء في الصفحة يظهر على موبايل، من اختبار Google PageSpeed. المطلوب 2.5 ثانية أو أقل. درجة جوجل ${speed.score} من 100، ووزن الصفحة ${MB(f.pageBytes)} على الأقل.`,
    };
  }
  const response = responseGrade(f.responseMs), weight = weightGrade(f.pageBytes);
  const status = worst(response, weight);
  const from = WHERE[f.region] ? ` من سيرفرنا في ${WHERE[f.region]}` : ' من سيرفرنا';
  return {
    id: 'speed', area: 'السرعة', status, value: weight === 'good' || response === 'bad' ? seconds(f.responseMs) : MB(f.pageBytes),
    title: status === 'good' ? 'الموقع بيرد بسرعة وصفحته خفيفة' : response === 'bad' ? 'الموقع بيرد ببطء' : weight !== 'good' ? (weight === 'bad' ? 'الصفحة تقيلة على باقة الموبايل' : 'الصفحة محتاجة تخف') : 'الموقع محتاج يرد أسرع',
    text: `الموقع بدأ يرد بعد ${seconds(f.responseMs)}${from}، والصفحة الرئيسية لحد آخرها وزنها ${MB(f.pageBytes)} على الأقل.`,
  };
}

function mobileCard(f) {
  const content = (f.viewport || '').toLowerCase().replace(/\s/g, '');
  const fits = /width=device-width/.test(content);
  const noZoom = /user-scalable=(no|0)|maximum-scale=1(\.0*)?(,|$)/.test(content);
  if (!fits) return { id: 'mobile', area: 'الموبايل', status: 'bad', value: 'مش مظبوط', title: 'الصفحة مش متظبطة على مقاس الموبايل', text: 'الصفحة ما بتقولش للموبايل يعرضها على مقاس شاشته، فبتظهر صغيرة والزائر لازم يكبرها بإيده.' };
  if (noZoom) return { id: 'mobile', area: 'الموبايل', status: 'warn', value: 'الزووم مقفول', title: 'متظبط على الموبايل، بس التكبير مقفول', text: 'الصفحة بتاخد مقاس الشاشة، لكن فيها إعداد بيمنع العميل يكبر صورة المنتج بصوابعه على موبايلات كتير.' };
  return { id: 'mobile', area: 'الموبايل', status: 'good', value: 'مظبوط', title: 'الصفحة بتاخد مقاس الموبايل', text: 'الإعداد الأساسي موجود، والتكبير مفتوح. شكل كل جزء على الشاشة محتاج عين تبص عليه.' };
}

function pixelCard(f) {
  const base = { id: 'pixel', area: 'Meta Pixel' };
  if (f.pixelIds.length > 1) return { ...base, status: 'warn', value: `${f.pixelIds.length} Pixel`, title: 'أكتر من Pixel على نفس الصفحة', text: `لقينا الأرقام دي: ${f.pixelIds.join('، ')}. لو مش مقصودة، بيانات إعلاناتك بتتقسم أو بتروح لحساب مش بتاعك.` };
  if (f.pixelIds.length) return { ...base, status: 'good', value: 'موجود', title: 'الـ Pixel متركب', text: `رقمه ${f.pixelIds[0]}. راجع إنه رقم حسابك. هل بيسجل الشراء والقيمة صح؟ دي محتاجة أوردر تجريبي.` };
  if (f.pixelCode) return { ...base, status: 'unknown', value: 'مش مؤكد', title: 'في كود Pixel من غير رقم واضح', text: 'لقينا كود Meta في الصفحة، بس ما لقيناش رقم الـ Pixel. راجعه من Events Manager.' };
  if (['سلة', 'زد', 'قُمرة'].includes(f.platform)) return { ...base, status: 'unknown', value: 'مش باين', title: 'ما لقيناش Pixel في كود الصفحة', text: `متاجر ${f.platform} ممكن تشغله من جواها من غير ما يبان في الكود. راجعه من إعدادات المتجر، لأن من غيره إعلانات Meta مش بتعرف مين اشترى.` };
  return { ...base, status: 'bad', value: 'مش موجود', title: 'ما لقيناش Pixel في الصفحة', text: 'لو بتعمل إعلانات على فيسبوك أو إنستجرام، Meta مش هتعرف مين اشترى ولا هترجعلك الزائر اللي مشي. لو إنت متأكد إنه متركب، ممكن يكون بيشتغل بعد موافقة الزائر.' };
}

function details(f) {
  const list = [];
  const add = (status, title, text) => list.push({ status, title, text });

  if (f.heavyImages.length) add(f.heavyImages[0].bytes > 1e6 ? 'bad' : 'warn', 'صور تقيلة', 'دي أكبر الصور. تصغيرها وتحويلها لـ WebP بيخفف الصفحة من غير فرق باين في الشكل.');
  else if (f.images) add('good', 'أحجام الصور', 'مفيش صورة لقيناها أكبر من 300 كيلو.');
  if (f.heavyImages.length) list.at(-1).files = f.heavyImages.map((i) => ({ name: i.name, size: MB(i.bytes) }));
  if (f.oldFormatImages > 3) add('warn', 'صيغة الصور', `${imagesLabel(f.oldFormatImages)} لسه JPG أو PNG. نفس الصور بصيغة WebP بتبقى أخف.`);
  if (f.eagerImages > 15) add('warn', 'تحميل الصور', `${imagesLabel(f.eagerImages)} بتتحمل أول ما الصفحة تفتح، حتى اللي تحت خالص. الأحسن كل صورة تتحمل لما الزائر يقرب منها.`);
  if (f.scripts > 40) add('warn', 'ملفات البرمجة', `الصفحة بتنده على ${f.scripts} ملف JavaScript. غالبًا في إضافات مش مستخدمة ممكن تتشال.`);
  if (f.uncached > 10) add('warn', 'الزيارة التانية', `${f.uncached} ملف مش بيتخزن على موبايل الزائر لأكتر من أسبوع، فبيتحمل من تاني لما يرجع.`);
  if (!f.compressed) add('warn', 'ضغط الصفحة', 'الصفحة بتتبعت من غير ضغط. تفعيله إعداد على السيرفر.');

  if (!f.https) add('bad', 'قفل الأمان', 'الموقع بيفتح من غير https، والمتصفح بيكتب لزوارك إنه غير آمن.');
  else if (f.redirectsToHttps === false) add('warn', 'قفل الأمان', 'https شغال، بس اللي يدخل على العنوان القديم http بيفضل على نسخة غير آمنة. محتاج تحويل تلقائي.');
  else if (f.redirectsToHttps) add('good', 'قفل الأمان', 'الموقع آمن، وأي زائر بيتحول للنسخة الآمنة لوحده.');

  if (f.noindex) add('bad', 'الظهور على جوجل', 'الصفحة فيها إعداد بيقول لجوجل ما تظهرهاش في البحث.');
  else if (!f.title || !f.description) add('warn', 'الظهور على جوجل', `الصفحة ناقصها ${!f.title && !f.description ? 'عنوان ووصف' : f.title ? 'وصف' : 'عنوان'} لنتيجة البحث، فجوجل بيختار الكلام من عنده.`);
  else add('good', 'الظهور على جوجل', 'الصفحة ليها عنوان ووصف، ومفيش إعداد مانعها من البحث.');
  add(f.shareImage ? 'good' : 'warn', 'شكل اللينك لما يتبعت', f.shareImage ? 'في صورة متحددة بتظهر مع اللينك على واتساب وفيسبوك.' : 'مفيش صورة متحددة للينك، فممكن يتبعت على واتساب من غير صورة أو بصورة عشوائية.');
  if (f.whatsapp || f.phone) add('good', 'طريقة التواصل', `لقينا ${f.whatsapp && f.phone ? 'لينك واتساب ورقم بيتصل' : f.whatsapp ? 'لينك واتساب' : 'رقم بيتصل'} في الصفحة الرئيسية.`);
  else add('warn', 'طريقة التواصل', 'ما لقيناش لينك واتساب ولا رقم بيتصل في كود الصفحة الرئيسية.');
  const others = [f.analytics && 'Google Analytics', f.tiktok && 'TikTok Pixel', f.snapchat && 'Snap Pixel'].filter(Boolean);
  add(others.length ? 'good' : 'warn', 'أدوات القياس التانية', others.length ? `لقينا: ${others.join('، ')}.` : 'ما لقيناش Google Analytics ولا TikTok ولا Snap. يعني صعب تعرف الزوار جايين منين.');

  const order = ['bad', 'warn', 'good'];
  return list.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));
}

export function buildReport(facts, speed) {
  const more = details(facts);
  return { cards: [speedCard(facts, speed), mobileCard(facts), pixelCard(facts)], details: more, issues: more.filter((d) => d.status !== 'good').length };
}

// What the team receives with the visitor's number.
export function reportText(facts, report) {
  const bad = report.details.filter((d) => d.status !== 'good');
  return [
    `فحص متجر: ${facts.url.slice(0, 300)}`,
    facts.platform && `المنصة: ${facts.platform}`,
    ...report.cards.map((c) => `${c.area}: ${c.title} (${c.value})`),
    bad.length && `محتاج شغل: ${bad.map((d) => d.title).join('، ')}`,
  ].filter(Boolean).join('\n');
}
