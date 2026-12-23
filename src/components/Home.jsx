import React, { useCallback, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { estimate } from '../data/estimate.js';
import { DELIVERY, OFFER, RENEWAL } from '../data/offer.js';
import { SIGN_COLORS } from '../data/street.js';
import { CheckupBand } from './Checkup.jsx';
import { Faq, Layout } from './Layout.jsx';
import { LeadForm } from './LeadForm.jsx';
import { PackagePicker } from './Packages.jsx';
import { Street } from './Street.jsx';
import { DemoRow } from './Work.jsx';

const PRICE = OFFER.price.toLocaleString('en-US');
const RECEIVE = [
  [`بنضيفلك أول ${OFFER.products} منتج`, 'بالصور والأسعار والأقسام. ده اللي علينا إحنا، والمتجر مش واقف عندهم: ضيف بعدهم براحتك.'],
  ['الدفع والشحن جاهزين', 'الدفع عند الاستلام وInstaPay، وسعر شحن لكل محافظة.'],
  ['أوردر تجريبي قدامك', 'بنطلب من المتجر زي أي عميل، قبل ما تدفع الباقي.'],
  [`${OFFER.followUpDays} يوم متابعة`, 'أي مشكلة في التشغيل بعد التسليم بنحلها معاك.'],
];
const PROCESS = [
  ['تبعت المحتوى', 'صور المنتجات والأسعار وبيانات الشحن. العد بيبدأ من هنا.'],
  ['نصمم ونرفع', 'المتجر بهويتك، والمنتجات والدفع والشحن.'],
  ['نجرب أوردر', 'من صفحة المنتج لحد التأكيد، على الموبايل.'],
  ['تستلم وتبيع', 'بيانات الدخول كلها معاك، ومتابعة بعد التسليم.'],
];
export const HOME_FAQ = [
  ['المتجر هيبقى باسمي؟', 'أيوه. بعد التسليم الموقع والدومين وكل بياناتك ملكك. الموقع بيتعمل على استضافتنا، وبتاخد دخول عليها خاص بموقعك إنت بس. ولو اخترت Shopify أو قُمرة أو سلة أو زد، الحساب بيتفتح باسمك إنت.'],
  [`سعر ${PRICE} جنيه نهائي؟`, `ده سعر باقة Starter للمتاجر على WooCommerce، شامل الدومين والاستضافة أول سنة، وإحنا اللي بنضيفلك أول ${OFFER.products} منتج. الرقم ده مش حد للمتجر، تقدر تضيف بعدهم بنفسك. من تاني سنة، تجديد الاستضافة والدومين ${RENEWAL} جنيه في السنة. أي زيادة بنسعرها ونتفق عليها قبل ما نبدأ.`],
  ['إمتى المتجر يبقى جاهز؟', `${DELIVERY} من استلام المحتوى، وأحيانًا بنخلص في 3 أيام. لو اتأخرنا بسببنا، بنكمل الشغل وبنضيف شهر متابعة على حسابنا.`],
  ['مش بفهم في التقنية، هعرف أدير المتجر؟', 'أيوه. بندربك على إضافة المنتجات ومتابعة الطلبات، ومعاك فيديو شرح ترجعله في أي وقت. ومش محتاج تكتب كود.'],
  ['لو الشكل ماعجبنيش؟', 'بتراجع الشغل قبل التسليم وبنعدل في حدود اللي اتفقنا عليه. الدفعة الأولى مش بترجع بعد ما نبدأ التنفيذ، إلا لو إحنا اللي ماقدرناش ننفذ. عشان كده بنكتب كل حاجة قبل ما تدفع.'],
  ['مش عندي صور كويسة للمنتجات', 'ابعت صور الموبايل زي ما هي. معاك دليل تصوير بالموبايل، وبنبدأ بالمنتجات الجاهزة.'],
  ['بكام متجر Shopify أو قُمرة أو سلة أو زد؟', 'حسب عدد المنتجات والربط المطلوب. بنبعتلك رقم واحد مكتوب قبل ما تبدأ، واشتراك المنصة بتدفعه لها مباشرة.'],
  [`وبعد الـ ${OFFER.followUpDays} يوم متابعة؟`, 'المتجر بيفضل شغال وتديره بنفسك. لو عايز صيانة مستمرة أو إضافات جديدة، بنتفق عليها لوحدها بسعر مكتوب.'],
  ['بتضمنوا مبيعات؟', 'لأ. بنضمن التنفيذ والميعاد المكتوب. المبيعات بتتأثر بالسعر والإعلان والسوق.'],
];

export function HomePage({ path }) {
  // The shop the visitor opens at the top follows them down the page and into the form.
  const [brand, setBrand] = useState({ name: '', color: 0 });
  const onBrand = useCallback((next) => setBrand((b) => ({ ...b, ...next })), []);
  const name = brand.name.trim();
  // So does the price they worked out for it.
  const [answers, setAnswers] = useState([]);
  const priced = estimate(answers);
  const pick = priced && { packageId: priced.pack?.id || '', platform: priced.ids.length === 1 ? priced.ids[0] : 'unsure' };
  const preview = [name && `فتح محل على الموقع باسم: ${name}، لون ${SIGN_COLORS[brand.color][0]}`, priced && `محلي بكام: ${priced.label}، ${priced.platform}. محتاج: ${priced.needs.join(' + ')}`].filter(Boolean).join('\n');
  return (
    <Layout path={path}>
      <Street brand={brand} onBrand={onBrand} answers={answers} onAnswers={setAnswers} title="المحل ده مستني اسمك" lede={`بنعملك متجر أو موقع يستقبل طلبات عملائك، من ${PRICE} جنيه. اكتب اسم مشروعك وشوف محلك بيفتح.`} />

      <section className="band" id="work">
        <div className="wrap">
          <div className="split-head"><h2>محلك ممكن يبقى كده</h2><p>متاجر سلمناها لعملاء، وقوالب Envato نقدر نبني عليها موقعك بألوانك وكلامك.</p></div>
          <DemoRow keys={['shoes', 'skincare', 'dental', 'travel']} />
        </div>
      </section>

      <CheckupBand path={path} />

      <section className="offer" id="offer">
        <div className="wrap offer-grid">
          <div>
            <h2>متجر بيستقبل أوردرات في {DELIVERY}</h2>
            <p className="offer-price"><strong>{PRICE}</strong> جنيه</p>
            <p>شامل الدومين والاستضافة أول سنة، والتجديد بعدها {RENEWAL} جنيه في السنة. نص المبلغ في البداية، والنص قبل التسليم.</p>
            <a className="btn btn-ink" href="/contact?package=wc-5000">ابدأ بالعرض ده</a>
          </div>
          <ul>{RECEIVE.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ul>
        </div>
      </section>

      <section className="band" id="packages">
        <div className="wrap">
          <div className="split-head"><h2>اختار على قد شغلك</h2><p>أسعار معلنة بالجنيه المصري. مفيش دفع قبل ما نتفق على النطاق مكتوب.</p></div>
          <PackagePicker quiz={{ shop: name, answers, onAnswers: setAnswers, callHref: undefined }} />
        </div>
      </section>

      <section className="band ink" id="process">
        <div className="wrap">
          <h2>من صور المنتجات لأول أوردر</h2>
          <ol className="process">{PROCESS.map(([head, body]) => <li key={head}><h3>{head}</h3><p>{body}</p></li>)}</ol>
        </div>
      </section>

      <section className="band quote" id="testimonials">
        <figure className="wrap">
          <blockquote>المعاملة كانت فوق الممتازة. السايت معمول زي ما كنت محتاج وأحسن، وفضلوا معايا حتى بعد ما خلص.</blockquote>
          <figcaption><strong>محمد صبحي</strong> LocalBrand Startup</figcaption>
        </figure>
      </section>

      <Faq items={HOME_FAQ} />

      <section className="contact-band" id="contact">
        <div className="wrap contact-grid">
          <div><h2>{name ? `خلينا نفتح ${name} بجد` : 'سيب رقمك، والباقي علينا'}</h2><p>هنكلمك من السبت للخميس، نفهم مشروعك، ونقولك المنصة المناسبة والسعر والميعاد.</p></div>
          <LeadForm path={path} preview={preview} pick={pick} />
        </div>
      </section>
    </Layout>
  );
}
