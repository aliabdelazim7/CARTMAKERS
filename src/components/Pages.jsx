import React from 'react';
import { ArrowLeft, ArrowUpLeft, Check, Mail, MessageCircle, Phone } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { projects } from '../data/projects.js';
import { qumraStores } from '../data/qumraStores.js';
import { DEMOS, SERVICE_GROUPS } from '../data/services.js';
import { TEMPLATES } from '../data/templates.js';
import { insightArticles, linkMap } from '../data/insights.js';
import { COMMERCIAL_CLAUSES, PRIVACY_SECTIONS } from '../data/policies.js';
import { DEFAULT_WA_MESSAGE, EMAIL_HREF, PHONE_DISPLAY, TEL_HREF, waLink } from '../lib/contact.js';
import { Closing, Faq, Layout, PageHero } from './Layout.jsx';
import { LeadForm } from './LeadForm.jsx';
import { PackagePicker } from './Packages.jsx';
import { Platforms } from './Platforms.jsx';
import { DemoRow, WorkCard } from './Work.jsx';

const ownWork = projects.filter((p) => p.ownWork);

function QumraStores() {
  return (
      <section className="band" id="qumra-stores"><div className="wrap">
        <div className="split-head"><h2>متاجر شغالة على منصة قُمرة</h2><p>إحنا شريك قُمرة. المتاجر دي أمثلة على المنصة، ومش من تنفيذنا.</p></div>
        <ul className="store-links">{qumraStores.map((s) => <li key={s.slug}><a href={s.url} target="_blank" rel="noopener noreferrer"><img src={s.image} alt="" width="893" height="768" loading="lazy" /><strong>{s.title}</strong><span>{s.category}</span></a></li>)}</ul>
      </div></section>
  );
}

function Qumra() {
  return (
    <section className="band">
      <div className="wrap qumra">
        <img src="/assets/qumra-logo-color.webp" alt="قُمرة" width="246" height="100" loading="lazy" />
        <div>
          <h2>إحنا شريك قُمرة</h2>
          <p>منصة مصرية للمتاجر باشتراك شهري بالجنيه، ومن غير عمولة على المبيعات. بنصمم المتجر عليها ونشغله معاك، والاشتراك بتدفعه لقُمرة مباشرة.</p>
          <a className="text-link" href="/services/qumra">متجرك على قُمرة <ArrowLeft size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

export function ServicePage({ service: s, path }) {
  const wa = s.whatsapp || `أهلًا CartMakers، محتاج تفاصيل عن: ${s.nav}`;
  const contactHref = s.platform ? `/contact?platform=${s.platform}` : '/contact';
  const templates = s.demos?.length > 1 ? null : TEMPLATES[s.templates];
  return (
    <Layout path={path} whatsapp={wa}>
      <PageHero title={s.title} lede={s.lede} shop={s.shop} crumb={['/services', 'كل الخدمات']}>
        <div className="actions">
          <a className="btn btn-lime" href={waLink(wa)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" /> {s.category ? 'كلمنا على واتساب' : 'اسأل عن السعر'}</a>
          {s.category ? <a className="btn btn-ghost" href="#packages">شوف الأسعار</a> : <a className="btn btn-ghost" href={contactHref}>اطلب مكالمة</a>}
        </div>
      </PageHero>
      <section className="band problem">
        <div className="wrap split-head"><h2>{s.problemTitle}</h2><p>{s.problem}</p></div>
        {s.painPoints && <ul className="wrap pains">{s.painPoints.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ul>}
      </section>
      <section className="band white">
        <div className="wrap outcomes-grid">
          <h2>{s.outcomesTitle || 'هتستلم إيه بالظبط؟'}</h2>
          <ul className="outcomes">{s.outcomes.map(([t, d]) => <li key={t}><Check size={22} aria-hidden="true" /><div>{d ? <><h3>{t}</h3><p>{d}</p></> : <p>{t}</p>}</div></li>)}</ul>
        </div>
      </section>
      {s.demos?.length > 0 && (
        <section className="band"><div className="wrap">
          <div className="split-head"><h2>{s.demos.some((k) => DEMOS[k].project) ? 'متاجر سلمناها' : 'قالب تقدر تفتحه دلوقتي'}</h2><p>{s.demos.some((k) => DEMOS[k].project) ? 'شغل لعملاء حقيقيين. افتح المشروع وشوف اتبنى على أنهي فكرة.' : 'قالب من Envato، مش مشروع لعميل عندنا. نقدر نبني عليه موقعك بألوانك وكلامك وبالعربي.'}</p></div>
          <DemoRow keys={s.demos} />
        </div></section>
      )}
      {templates && (
        <section className="band"><div className="wrap">
          <div className="split-head"><h2>أشكال نقدر ننفذها لنشاطك</h2><p>دي اقتراحات للنقاش، مش مشاريع منفذة.</p></div>
          <ul className="pains">{templates.items.map((t) => <li key={t.title}><h3>{t.title}</h3><p>{t.desc}</p><p>{t.fit}</p></li>)}</ul>
        </div></section>
      )}
      <section className="band ink"><div className="wrap">
        <h2>الشغل بيمشي إزاي؟</h2>
        <ol className="process">{s.steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      </div></section>
      {(s.category || s.pricing) && (
        <section className="band" id="packages"><div className="wrap">
          <div className="split-head"><h2>الأسعار</h2>{s.pricing && <p>{s.pricing}</p>}</div>
          {s.category && <PackagePicker only={s.category} />}
        </div></section>
      )}
      {s.qumra && <Qumra />}
      {s.stores && <QumraStores />}
      <Faq items={s.faq} />
      <Closing whatsapp={wa} contactHref={contactHref} />
    </Layout>
  );
}

export function ServicesPage({ path }) {
  return (
    <Layout path={path}>
      <PageHero shop="services" title="كل اللي مشروعك محتاجه عشان يبيع أونلاين" lede="من أول متجر لحد تحسين متجر شغال، على المنصة اللي تناسبك." />
      <Platforms />
      <div className="wrap hub">
        {SERVICE_GROUPS.map((g) => (
          <section key={g.title}><h2>{g.title}</h2>
            <ul>{g.items.map((s) => <li key={s.path}><a href={s.path}><h3>{s.nav}</h3><p>{s.lede}</p><ArrowLeft size={22} aria-hidden="true" /></a></li>)}</ul>
          </section>
        ))}
      </div>
      <Closing />
    </Layout>
  );
}

export function PackagesPage({ path }) {
  return (
    <Layout path={path}>
      <PageHero shop="packages" title="أسعار معلنة، ونطاق مكتوب قبل ما تدفع" lede="الأسعار بالجنيه المصري. اختار نوع مشروعك وقارن بين الباقات." />
      <section className="band"><div className="wrap"><PackagePicker details /></div></section>
      <section className="band white"><div className="wrap split-head">
        <h2>عايز Shopify أو قُمرة أو سلة أو زد؟</h2>
        <div><p>السعر بيتحدد على عدد المنتجات والربط المطلوب. احكيلنا وهنبعتلك رقم واحد مكتوب، واشتراك المنصة بتدفعه لها مباشرة.</p>
          <div className="link-row"><a className="text-link" href="/services/shopify">متاجر Shopify</a><a className="text-link" href="/services/qumra">متاجر قُمرة</a><a className="text-link" href="/services/salla">متاجر سلة</a><a className="text-link" href="/services/zid">متاجر زد</a></div></div>
      </div></section>
      <Closing title="محتار بين باقتين؟" text="ابعتلنا بتبيع إيه وعندك كام منتج، وهنقولك الأوفر ليك." />
    </Layout>
  );
}

export function PortfolioPage({ path }) {
  return (
    <Layout path={path}>
      <PageHero shop="portfolio" title="شغل نفذناه بنفسنا" lede="متاجر ومواقع لعملاء في مصر والخليج. افتح أي مشروع وشوف اتبنى على أنهي فكرة." />
      <section className="band work-band"><div className="wrap work-grid">{ownWork.map((p, i) => <WorkCard key={p.slug} project={p} eager={i < 2} />)}</div></section>
      <section className="band white"><div className="wrap">
        <div className="split-head"><h2>قوالب نقدر نبني عليها</h2><p>قوالب من Envato، مش مواقع عملاء. افتحها، ولو عجبك شكل نعمله بهويتك وبالعربي.</p></div>
        <DemoRow keys={Object.keys(DEMOS).filter((k) => DEMOS[k].href)} />
      </div></section>
      <QumraStores />
      <Closing title="مشروعك الجاي هنا" />
    </Layout>
  );
}

export function ProjectPage({ project: p, path }) {
  const next = ownWork[(ownWork.indexOf(p) + 1) % ownWork.length];
  return (
    <Layout path={path}>
      <section className="project-hero" style={{ '--field': p.color }}>
        <div className="wrap">
          <div><nav className="crumb"><a href="/portfolio">أعمالنا</a></nav><h1><bdi>{p.title}</bdi></h1><p className="lede">{p.summary}</p>{p.live && <a className="btn btn-ghost" href={p.url} target="_blank" rel="noopener noreferrer">افتح الموقع الحقيقي <ArrowUpLeft size={18} aria-hidden="true" /></a>}</div>
          <img src={p.image} alt={`الصفحة الرئيسية لموقع ${p.title}`} width="893" height="768" fetchPriority="high" />
        </div>
      </section>
      {p.film && <section className="band ink"><div className="wrap project-film">
        <h2>المتجر وهو شغال</h2>
        <video src={p.film} poster={`/street/${p.slug}.webp`} width="960" height="594" controls muted loop playsInline preload="none" aria-label={`تصوير من موقع ${p.title}`} />
      </div></section>}
      <section className="band"><div className="wrap outcomes-grid">
        <div><h2>الفكرة</h2><p className="big">{p.brief}</p><p>{p.insight}</p></div>
        <ul className="outcomes">{p.features.map((f) => <li key={f}><Check size={22} aria-hidden="true" /><div><p>{f}</p></div></li>)}</ul>
      </div></section>
      <section className="band white"><div className="wrap"><div className="split-head"><h2>المشروع اللي بعده</h2></div><div className="work-grid single"><WorkCard project={next} /></div></div></section>
      <Closing title="عايز حاجة بالمستوى ده؟" whatsapp={`أهلًا CartMakers، شفت مشروع ${p.title} وعايز حاجة شبهه.`} />
    </Layout>
  );
}

export function ContactPage({ path }) {
  return (
    <Layout path={path}>
      <section className="contact-band page"><div className="wrap contact-grid">
        <div>
          <h1>احكيلنا عن مشروعك</h1>
          <p>سيب اسمك ورقمك. هنكلمك في نفس يوم العمل، من السبت للخميس، ونقولك المنصة المناسبة والسعر والميعاد.</p>
          <ul className="channels">
            <li><a href={waLink(DEFAULT_WA_MESSAGE)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" /><span>واتساب<bdi dir="ltr">{PHONE_DISPLAY}</bdi></span></a></li>
            <li><a href={TEL_HREF}><Phone aria-hidden="true" /><span>اتصل بينا<bdi dir="ltr">{PHONE_DISPLAY}</bdi></span></a></li>
            <li><a href={EMAIL_HREF}><Mail aria-hidden="true" /><span>إيميل<bdi dir="ltr">{SITE_CONFIG.email}</bdi></span></a></li>
          </ul>
          <p>{SITE_CONFIG.location}</p>
        </div>
        <LeadForm path={path} full />
      </div></section>
    </Layout>
  );
}

export function AboutPage({ path }) {
  const points = [
    ['بنبدأ من طريقة بيعك', 'العميل بيدخل منين، وبيسأل عن إيه، وبيقف فين. التصميم بييجي بعد الإجابات دي.'],
    ['بنقول السعر الأول', 'أسعار الباقات معلنة، والنطاق مكتوب قبل الدفع. واللي مش هنعرف نعمله بنقوله.'],
    ['بنسلم حاجة شغالة', 'أوردر تجريبي على الموبايل قدامك هو علامة التسليم، مش صور للتصميم.'],
    ['بنسيبك مستقل', 'الموقع والدومين ملكك بعد التسليم، ومعاك بيانات الدخول وشرح بالفيديو. تكمل معانا لأنك عايز، مش لأنك مضطر.'],
  ];
  const { founder } = SITE_CONFIG;
  return (
    <Layout path={path}>
      <PageHero shop="about" title="بنبني متاجر ومواقع تشتغل من أول يوم" lede="CartMakers شركة تصميم مواقع ومتاجر إلكترونية من المنصورة، وبنشتغل مع عملاء في كل محافظات مصر والخليج. ممكن تلاقي اسمنا مكتوب Cart Makers أو كارت ميكرز." />
      <section className="band"><div className="wrap outcomes-grid"><h2>إزاي بنشتغل</h2><ul className="outcomes">{points.map(([t, d]) => <li key={t}><Check size={22} aria-hidden="true" /><div><h3>{t}</h3><p>{d}</p></div></li>)}</ul></div></section>
      {founder.name && <section className="band white"><div className="wrap founder">{founder.photo && <img src={founder.photo} alt={founder.name} width="320" height="320" loading="lazy" />}<div><h2>{founder.name}</h2><p>{founder.title}</p><p className="big">{founder.bio}</p></div></div></section>}
      <section className="band work-band"><div className="wrap"><div className="split-head"><h2>من شغلنا</h2><a className="text-link" href="/portfolio">كل الأعمال <ArrowLeft size={18} aria-hidden="true" /></a></div><div className="work-grid">{ownWork.slice(0, 2).map((p) => <WorkCard key={p.slug} project={p} />)}</div></div></section>
      <Qumra />
      <Closing />
    </Layout>
  );
}

const readingMinutes = (a) => Math.max(1, Math.round([a.title, a.intro, ...a.sections.flat(2), ...(a.faq || []).flat()].join(' ').split(/\s+/).length / 180));
const minutesLabel = (n) => (n === 1 ? 'دقيقة قراءة' : n === 2 ? 'دقيقتين قراءة' : `${n} دقايق قراءة`);
const dateLabel = (d) => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d));

export function InsightsPage({ path }) {
  const list = Object.values(insightArticles).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <Layout path={path}>
      <PageHero shop="insights" title="نصايح تبيع بيها أكتر، من غير كلام نظري" lede="الدفع عند الاستلام والشحن والإعلانات وسرعة المتجر، بخطوات تطبقها النهارده." />
      <div className="wrap articles">{list.map((a) => <a key={a.path} href={a.path}><h2>{a.title}</h2><p>{a.description}</p><span>{minutesLabel(readingMinutes(a))}</span></a>)}</div>
      <Closing />
    </Layout>
  );
}

export function ArticlePage({ article: a, path }) {
  return (
    <Layout path={path}>
      <article className="article">
        <header><nav className="crumb"><a href="/insights">المدونة</a></nav><h1>{a.title}</h1><p className="meta">فريق CartMakers{a.date && <>، <time dateTime={a.date}>{dateLabel(a.date)}</time></>}، {minutesLabel(readingMinutes(a))}</p><p className="lede">{a.intro}</p></header>
        {a.sections.map(([title, body, points]) => <section key={title}><h2>{title}</h2><p>{body}</p>{points && <ul>{points.map((x) => <li key={x}>{x}</li>)}</ul>}</section>)}
        {a.faq && <section><h2>أسئلة شائعة</h2>{a.faq.map(([q, x]) => <div key={q}><h3>{q}</h3><p>{x}</p></div>)}</section>}
        {a.related && <nav className="link-row" aria-label="روابط ليها علاقة">{a.related.map((k) => <a className="text-link" key={k} href={linkMap[k][1]}>{linkMap[k][0]}</a>)}</nav>}
      </article>
      <Closing title={a.cta} />
    </Layout>
  );
}

export function PoliciesPage({ path }) {
  return (
    <Layout path={path}>
      <PageHero shop="policies" title="السياسات والخصوصية" lede="بنتعامل مع بياناتك إزاي، وبنتفق على إيه قبل ما نبدأ." />
      <div className="wrap policy">
        <nav aria-label="محتوى الصفحة"><a href="#privacy">الخصوصية</a><a href="#terms">بنود الاتفاق</a></nav>
        <div>
          <section id="privacy"><h2>الخصوصية وحماية البيانات</h2>{PRIVACY_SECTIONS.map((s) => <div key={s.num}><h3>{s.title}</h3><p>{s.body}</p></div>)}</section>
          <section id="terms"><h2>بنود الاتفاق</h2>{COMMERCIAL_CLAUSES.map(([n, t, b]) => <div key={n}><h3>{t}</h3><p>{b}</p></div>)}<p className="fine">الصفحة دي توضيح تجاري عام، ومش بديل عن مراجعة قانونية. تفاصيل كل مشروع بتتكتب في العرض أو الاتفاق قبل التنفيذ.</p></section>
        </div>
      </div>
      <Closing title="في بند مش واضح؟" text="اسألنا عنه قبل ما تدفع أي حاجة." />
    </Layout>
  );
}

export function NotFoundPage({ path }) {
  return (
    <Layout path={path}>
      <PageHero shop="closed" title="المحل ده مش هنا" lede="الصفحة اللي بتدور عليها مش موجودة. يمكن الرابط اتغير أو اتكتب غلط. دي أقرب أماكن تكمل منها.">
        <div className="actions"><a className="btn btn-lime" href="/">الصفحة الرئيسية</a><a className="btn btn-ghost" href="/services">خدماتنا</a><a className="btn btn-ghost" href="/portfolio">أعمالنا</a></div>
      </PageHero>
    </Layout>
  );
}
