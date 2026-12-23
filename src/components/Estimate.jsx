import React, { useEffect, useRef } from 'react';
import { ArrowRight, Check, MessageCircle, X } from 'lucide-react';
import { RENEWAL } from '../data/offer.js';
import { STEPS, estimate, questionAt } from '../data/estimate.js';
import { measure, waLink } from '../lib/contact.js';

const money = (n) => n.toLocaleString('en-US');

const message = (shop, r) => [
  'أهلًا CartMakers، عايز أفتح محلي بجد.',
  shop && `اسم المحل: ${shop}`,
  `النوع: ${r.label}`,
  `المنصة: ${r.platform}`,
  r.pack && `الباقة: ${r.pack.name}`,
  `${r.pack ? 'السعر المعلن' : 'السعر'}: ${r.pack ? `${money(r.pack.price)} جنيه` : 'محتاج أعرفه منكم'}`,
  `الميعاد: ${r.delivery}`,
  `محتاج:\n- ${r.needs.join('\n- ')}`,
  r.beyond && `عدد ${r.beyond} أكبر من الباقة، ومحتاج سعر الزيادة.`,
].filter(Boolean).join('\n');

// Three questions, then the shop's bill: platform, package, price and delivery, ready to send on WhatsApp.
// `callHref` turns the result into the address of the request form; the homepage has its form on the same page.
export function Estimate({ shop = '', answers, onAnswers, onClose, callHref = () => '#contact' }) {
  const dialog = useRef(null), heading = useRef(null);
  const step = answers.length, result = estimate(answers);

  useEffect(() => { dialog.current.showModal(); }, []);
  useEffect(() => { dialog.current.scrollTop = 0; heading.current.focus({ preventScroll: true }); }, [answers]);

  const seen = (r) => ({ kind: r.kind, package: r.pack?.id || 'on_scope', platform: r.ids.join('_') });
  const pick = (next) => {
    onAnswers(next);
    const r = estimate(next);
    if (r) measure('estimate_ready', seen(r));
  };
  const question = !result && questionAt(answers);
  return (
    <dialog className="estimate" ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()} aria-labelledby="estimate-title">
      <div className="estimate-body">
        <div className="estimate-top">
          {step > 0 && <button type="button" className="estimate-back" onClick={() => onAnswers(answers.slice(0, -1))}><ArrowRight size={20} aria-hidden="true" /> رجوع</button>}
          <button type="button" className="estimate-close" onClick={() => dialog.current.close()} aria-label="اقفل"><X size={22} aria-hidden="true" /></button>
        </div>
        {shop && <p className="estimate-sign"><bdi>{shop}</bdi></p>}
        {question ? (
          <div className="estimate-question" key={step}>
            <p className="estimate-step">سؤال {step + 1} من {STEPS}</p>
            <h2 id="estimate-title" ref={heading} tabIndex={-1}>{question.ask}</h2>
            <ul>{question.options.map((o, i) => <li key={o.text}><button type="button" onClick={() => pick([...answers, i])}>{o.text}</button></li>)}</ul>
          </div>
        ) : (
          <>
            <div className="bill" key={answers.join()}>
              <h2 id="estimate-title" ref={heading} tabIndex={-1}>{result.pack ? 'السعر المعلن لمحلك' : 'سعر محلك'}</h2>
              {result.pack
                ? <p className="bill-price"><strong>{money(result.pack.price)}</strong> جنيه</p>
                : <p className="bill-scope">حسب المشروع. هنبعتلك رقم واحد مكتوب قبل ما تدفع أي حاجة.</p>}
              <dl>
                <div><dt>المنصة</dt><dd>{result.platform}</dd></div>
                {result.pack && <div><dt>الباقة</dt><dd><bdi dir="ltr">{result.pack.name}</bdi></dd></div>}
                <div><dt>التسليم</dt><dd>{result.delivery}</dd></div>
                {result.pack
                  ? <div><dt>الدفع</dt><dd>{money(result.pack.price / 2)} في البداية، و{money(result.pack.price / 2)} قبل التسليم</dd></div>
                  : <div><dt>اشتراك المنصة</dt><dd>بتدفعه للمنصة مباشرة</dd></div>}
              </dl>
              {result.why && <p className="bill-note">{result.why}</p>}
              {result.pack && <p className="bill-note">الدومين والاستضافة أول سنة داخلين في السعر، وتجديدهم بعدها {RENEWAL} جنيه في السنة.{result.kind === 'academies' && ' تخزين فيديوهات الكورسات منفصل.'}</p>}
              {result.beyond && <p className="bill-note"><strong>عدد {result.beyond} عندك أكبر من الباقة. الزيادة بنسعرها ونتفق عليها قبل ما نبدأ.</strong></p>}
              {result.pack && (
                <details><summary>إيه اللي داخل في السعر؟</summary>
                  <ul className="ticks">{result.pack.shortItems.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul>
                </details>
              )}
              {result.priced && <button type="button" className="bill-swap" onClick={() => pick(result.priced)}>عايز سعر معلن؟ شوف نفس المتجر على WooCommerce</button>}
            </div>
            <div className="estimate-actions">
              <a className="btn btn-lime" href={waLink(message(shop, result))} target="_blank" rel="noopener noreferrer" onClick={() => measure('estimate_sent', seen(result))}><MessageCircle size={20} aria-hidden="true" /> ابعته على واتساب</a>
              <a className="btn btn-ghost" href={callHref(result)} onClick={() => dialog.current.close()}>اطلب مكالمة</a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
