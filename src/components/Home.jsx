import React, { useCallback, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { OFFER } from '../data/offer.js';
import { projects } from '../data/projects.js';
import { COLORS, TYPES } from '../data/storePreview.js';
import { Faq, Layout } from './Layout.jsx';
import { LeadForm } from './LeadForm.jsx';
import { OrderJourney } from './OrderJourney.jsx';
import { PackagePicker } from './Packages.jsx';
import { Platforms } from './Platforms.jsx';
import { StoreBuilder } from './StoreBuilder.jsx';
import { DemoRow, WorkCard } from './Work.jsx';

const PRICE = OFFER.price.toLocaleString('en-US');
const RECEIVE = [
  [`أول ${OFFER.products} منتج مرفوعين`, 'بالصور والأسعار والأقسام. وتقدر تضيف بعدهم بنفسك.'],
  ['الدفع والشحن جاهزين', 'الدفع عند الاستلام وInstaPay، وسعر شحن لكل محافظة.'],
  ['أوردر تجريبي قدامك', 'بنطلب من المتجر زي أي عميل، قبل ما تدفع الباقي.'],
  [`${OFFER.followUpDays} يوم متابعة`, 'أي مشكلة في التشغيل بعد التسليم بنحلها معاك.'],
];
export const HOME_FAQ = [
  ['المتجر هيبقى باسمي؟', 'أيوه. الدومين والاستضافة ولوحة التحكم باسمك. ولو اخترت Shopify أو سلة أو زد، الحساب بيتفتح باسمك إنت.'],
  [`سعر ${PRICE} جنيه نهائي؟`, `ده سعر باقة Starter للمتاجر على WooCommerce، شامل الدومين والاستضافة أول سنة وأول ${OFFER.products} منتج. أي زيادة بنسعرها ونتفق عليها قبل ما نبدأ.`],
  ['إمتى المتجر يبقى جاهز؟', `${OFFER.delivery} من استلام المحتوى في باقة Starter. لو اتأخرنا بسببنا، بنكمل الشغل وبنضيف شهر متابعة على حسابنا.`],
  ['مش عندي صور كويسة للمنتجات', 'ابعت صور الموبايل زي ما هي. معاك دليل تصوير بالموبايل، وبنبدأ بالمنتجات الجاهزة.'],
  ['بكام متجر Shopify أو سلة أو زد؟', 'حسب عدد المنتجات والربط المطلوب. بنبعتلك رقم واحد مكتوب قبل ما تبدأ، واشتراك المنصة بتدفعه لها مباشرة.'],
  ['بتضمنوا مبيعات؟', 'لأ. بنضمن التنفيذ والميعاد المكتوب. المبيعات بتتأثر بالسعر والإعلان والسوق.'],
];

export function HomePage({ path }) {
  // The store the visitor makes in the hero follows them down the page and into the form.
  const [brand, setBrand] = useState({ name: '', type: 'fashion', color: 0 });
  const onBrand = useCallback((next) => setBrand((b) => ({ ...b, ...next })), []);
  const name = brand.name.trim();
  const own = projects.filter((p) => p.ownWork);
  return (
    <Layout path={path}>
      <StoreBuilder brand={brand} onBrand={onBrand} intro={<>
        <h1>شوف متجرك قبل ما نبنيه</h1>
        <p className="lede">CartMakers بتصمم وتبني متاجر ومواقع في مصر على WordPress وShopify وسلة وزد. من {PRICE} جنيه، وبتستلم بعد أوردر تجريبي قدامك.</p>
      </>} />

      <section className="band work-band" id="work">
        <div className="wrap">
          <div className="split-head"><h2>مواقع نفذناها، كل واحد بشخصيته</h2><a className="text-link" href="/portfolio">كل الأعمال <ArrowLeft size={18} aria-hidden="true" /></a></div>
          <div className="work-grid">{own.map((p) => <WorkCard key={p.slug} project={p} />)}</div>
          <div className="split-head sub"><h3>وجرّب نماذج شغالة بإيدك</h3><p>افتحها من موبايلك، وضيف للسلة، واطلب. دي نماذج عرض من تصميمنا، مش متاجر عملاء.</p></div>
          <DemoRow keys={['fashion', 'shoes', 'dental', 'travel']} />
        </div>
      </section>

      <Platforms />

      <section className="offer" id="offer">
        <div className="wrap offer-grid">
          <div>
            <h2>متجر بيستقبل أوردرات في {OFFER.delivery}</h2>
            <p className="offer-price"><strong>{PRICE}</strong> جنيه</p>
            <p>شامل الدومين والاستضافة أول سنة. نص المبلغ في البداية، والنص عند التسليم.</p>
            <a className="btn btn-ink" href="/contact?package=wc-5000">ابدأ بالعرض ده</a>
          </div>
          <ul>{RECEIVE.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ul>
        </div>
      </section>

      <section className="band" id="packages">
        <div className="wrap">
          <div className="split-head"><h2>اختار على قد شغلك</h2><p>أسعار معلنة بالجنيه المصري. مفيش دفع قبل ما نتفق على النطاق مكتوب.</p></div>
          <PackagePicker />
        </div>
      </section>

      <OrderJourney brand={brand} />

      <section className="band quote" id="testimonials">
        <figure className="wrap">
          <blockquote>المعاملة كانت فوق الممتازة. السايت معمول زي ما كنت محتاج وأحسن، وفضلوا معايا حتى بعد ما خلص.</blockquote>
          <figcaption><strong>محمد صبحي</strong> LocalBrand Startup</figcaption>
        </figure>
      </section>

      <Faq items={HOME_FAQ} />

      <section className="contact-band" id="contact">
        <div className="wrap contact-grid">
          <div><h2>{name ? `خلينا نبني ${name} بجد` : 'سيب رقمك، والباقي علينا'}</h2><p>هنكلمك من السبت للخميس، نفهم مشروعك، ونقولك المنصة المناسبة والسعر والميعاد.</p></div>
          <LeadForm path={path} preview={name ? `جرب المعاينة: ${name}، ${TYPES[brand.type].label}، لون ${COLORS[brand.color][0]}` : ''} />
        </div>
      </section>
    </Layout>
  );
}
