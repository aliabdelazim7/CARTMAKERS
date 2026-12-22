import React, { useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, CircleHelp, CircleX, MessageCircle } from 'lucide-react';
import { buildReport, issuesLabel, reportText } from '../data/checkup.js';
import { measure, waLink } from '../lib/contact.js';
import { Faq, Layout, PageHero } from './Layout.jsx';
import { LeadForm } from './LeadForm.jsx';

const STATUS = { good: ['سليم', CircleCheck], warn: ['محتاج شغل', CircleAlert], bad: ['مشكلة', CircleX], unknown: ['مش مؤكد', CircleHelp] };
const NO_ANSWER = 'الفحص ماكملش. اتأكد من النت وجرب تاني.';

async function ask(endpoint, url) {
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
  return response.json();
}

function useCheckup() {
  const [state, setState] = useState({ status: 'idle' });
  const run = useRef(0);
  async function start(typed) {
    const id = ++run.current;
    const update = (next) => { if (id === run.current) setState((s) => ({ ...s, ...next })); };
    setState({ status: 'busy', typed });
    measure('checkup_started');
    let result;
    try { result = await ask('/api/checkup', typed); } catch { result = { ok: false, message: NO_ANSWER }; }
    if (id !== run.current) return;
    if (!result.ok) {
      measure('checkup_failed', { reason: result.code || 'network' });
      update({ status: 'failed', code: result.code, message: result.message || NO_ANSWER });
      return;
    }
    const { facts } = result;
    const [speed, , pixel] = buildReport(facts).cards;
    measure('checkup_done', { platform: facts.platform || 'other', speed: speed.status, pixel: pixel.status });
    update({ status: 'done', facts, google: result.pagespeed ? 'busy' : 'off' });
    if (!result.pagespeed) return;
    const google = await ask('/api/pagespeed', facts.url).catch(() => ({}));
    update({ google: google.ok ? 'done' : 'failed', speed: google.speed });
  }
  return [state, start];
}

function CheckupForm({ state, onStart }) {
  const [url, setUrl] = useState('');
  const [empty, setEmpty] = useState(false);
  const input = useRef(null);
  const busy = state.status === 'busy';
  const submit = (e) => {
    e.preventDefault();
    if (busy) return;
    if (!url.trim()) { setEmpty(true); input.current.focus(); return; }
    onStart(url.trim());
  };
  const problem = empty ? 'اكتب لينك متجرك الأول.' : state.status === 'failed' && state.message;
  return (
    <div className="checkup-ask">
      <form onSubmit={submit} noValidate>
        <label className="sr" htmlFor="checkup-url">لينك متجرك</label>
        <input id="checkup-url" ref={input} value={url} onChange={(e) => { setUrl(e.target.value); setEmpty(false); }} type="url" inputMode="url" dir="ltr" autoComplete="url" autoCapitalize="none" spellCheck={false} maxLength={400} placeholder="mystore.com" aria-invalid={problem ? true : undefined} aria-describedby="checkup-status" />
        <button className="btn btn-lime" aria-disabled={busy}>{busy ? 'بنفحص…' : 'افحص متجري'}</button>
      </form>
      <div id="checkup-status" role="status">
        {busy ? <p>بنفتح <bdi dir="ltr">{state.typed}</bdi> زي ما موبايل بيفتحه، وبنوزن ملفاته. ممكن ياخد 20 ثانية.</p>
          : problem ? <p>{problem} {['refused', 'certificate', 'down', 'social'].includes(state.code) && !empty && <a href={waLink(`أهلًا CartMakers، جربت أفحص اللينك ده: ${state.typed}`)} target="_blank" rel="noopener noreferrer">كلمنا على واتساب</a>}</p>
            : <p>مجاني، ومن غير تسجيل. بنقرا الصفحة اللي أي زائر بيشوفها بس.</p>}
      </div>
    </div>
  );
}

function Status({ status }) {
  const [label, Icon] = STATUS[status];
  return <span className={`check-status ${status}`}><Icon size={18} aria-hidden="true" /> {label}</span>;
}

function CheckupResult({ state, path }) {
  const [sent, setSent] = useState(false);
  const heading = useRef(null);
  const { facts, speed, google } = state;
  useEffect(() => { heading.current.focus({ preventScroll: true }); heading.current.scrollIntoView({ block: 'start' }); }, []);
  const report = buildReport(facts, speed);
  const open = sent || !report.issues;
  return (
    <div className="checkup-result">
      <h2 ref={heading} tabIndex={-1}>نتيجة <bdi dir="ltr">{facts.host}</bdi></h2>
      <p>فحصنا <bdi dir="ltr" className="checkup-address">{facts.url.length > 90 ? `${facts.url.slice(0, 90)}…` : facts.url}</bdi>{facts.platform && <>، والمتجر شغال على <bdi>{facts.platform}</bdi></>}.</p>
      <ul className="check-cards">
        {report.cards.map((c) => (
          <li key={c.id} className={c.status}>
            <div className="check-head"><h3>{c.area}</h3><Status status={c.status} /></div>
            <strong className="check-value">{c.value}</strong>
            <h4>{c.title}</h4>
            <p>{c.text}</p>
            {c.id === 'speed' && google === 'busy' && <p className="fine" role="status">Google بيقيس سرعته على الموبايل دلوقتي. الرقم هيتحدث هنا في خلال دقيقة.</p>}
          </li>
        ))}
      </ul>
      <div className={sent ? 'check-more sent' : 'check-more'}>
        <div>
          <h3>{report.issues ? `ولقينا كمان ${issuesLabel(report.issues)} محتاجة شغل` : 'وباقي الفحص طلع سليم'}</h3>
          {!open && <>
            <p>التقرير الكامل بيقولك إيه بالظبط اللي محتاج يتصلح في كل واحدة:</p>
            <ul className="check-topics">{report.details.filter((d) => d.status !== 'good').map((d) => <li key={d.title}>{d.title}</li>)}</ul>
          </>}
          {open && <ul className="check-details">
            {report.details.map((d) => (
              <li key={d.title}>
                <div className="check-head"><h4>{d.title}</h4><Status status={d.status} /></div>
                <p>{d.text}</p>
                {d.files && <ul className="check-files">{d.files.map((x, i) => <li key={i}><bdi dir="ltr">{x.name}</bdi><span>{x.size}</span></li>)}</ul>}
              </li>
            ))}
          </ul>}
        </div>
        {report.issues > 0
          ? <LeadForm path={path} id="checkup-lead" service="فحص متجر مجاني" preview={reportText(facts, report)} submitLabel="افتح التقرير الكامل" note="التقرير بيفتح هنا على طول، وهنكلمك مرة نشرحهولك. مش هنستخدم رقمك في حاجة تانية." onSent={() => { measure('checkup_lead'); setSent(true); }} />
          : <a className="btn btn-lime" href={waLink(`أهلًا CartMakers، فحصت متجري ${facts.host} وعايز أتكلم معاكم.`)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" /> كلمنا على واتساب</a>}
      </div>
    </div>
  );
}

// On the homepage: the question and the answer in one place.
export function CheckupBand({ path }) {
  const [state, start] = useCheckup();
  return (
    <section className="band ink checkup" id="checkup" data-hide-whatsapp>
      <div className="wrap">
        <div className="checkup-intro"><div><h2>عندك متجر؟ افحصه ببلاش</h2><p>حط اللينك، وهنقولك سرعته ووزنه، وهل متظبط على الموبايل، وهل الـ Pixel متركب.</p></div><CheckupForm state={state} onStart={start} /></div>
        {state.status === 'done' && <CheckupResult key={state.facts.url} state={state} path={path} />}
      </div>
    </section>
  );
}

export const CHECKUP_FAQ = [
  ['الفحص بيقيس إيه؟', 'الوقت اللي الموقع بياخده عشان يرد، ووزن الصفحة وصورها، وإعدادات الموبايل، وMeta Pixel وأدوات القياس، وقفل الأمان، وشكل اللينك على جوجل وواتساب. كل ده من الصفحة اللي بتحط لينكها بس.'],
  ['محتاجين باسورد أو دخول على المتجر؟', 'لأ. بنفتح الصفحة زي أي زائر، ومش بنغير فيها حاجة.'],
  ['الأرقام دي دقيقة؟', 'الأرقام مقاسة وقت الفحص، ومفيهاش تقدير. بس الفحص بيقرا كود الصفحة، فممكن ميشوفش حاجة بتشتغل بعد ما الزائر يوافق على الكوكيز، أو خلفيات متحددة في ملفات التصميم.'],
  ['ليه بتطلبوا رقمي؟', 'النتيجة الأساسية بتظهر من غيره. الرقم للتقرير الكامل، وبيه بنكلمك نشرحلك اللي طلع. لو مش محتاج مساعدة، قولنا وخلاص.'],
  ['الفحص شغال على أنهي منصات؟', 'أي موقع مفتوح للناس: WooCommerce وShopify وقُمرة وسلة وزد وغيرهم. في مواقع بتمنع الفحص الآلي، وساعتها هنقولك.'],
];

export function CheckupPage({ path }) {
  const [state, start] = useCheckup();
  return (
    <Layout path={path} whatsapp="أهلًا CartMakers، عايز حد يبص على متجري.">
      <PageHero shop="checkup" title="افحص متجرك في أقل من نص دقيقة" lede="حط اللينك، وشوف سرعته ووزنه، وهل متظبط على الموبايل، وهل الـ Pixel متركب.">
        <CheckupForm state={state} onStart={start} />
      </PageHero>
      <div data-hide-whatsapp>{state.status === 'done' && <section className="band ink checkup"><div className="wrap"><CheckupResult key={state.facts.url} state={state} path={path} /></div></section>}</div>
      <Faq items={CHECKUP_FAQ} title="عن الفحص" />
    </Layout>
  );
}
