import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, MessageCircle } from 'lucide-react';
import { ContactFooter, CONTACT, trackEvent } from './Footer.jsx';
import { NICHES } from '../data/niches.js';
import { NicheTemplates } from './NicheTemplates.jsx';

function waHref(msg) {
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
}

export function NichePage({ slug, SiteHeader }) {
  const n = NICHES[slug];
  const [open, setOpen] = useState(0);
  if (!n) return null;
  const wa = waHref(n.whatsappMsg);
  const onWa = (placement) => () => trackEvent('whatsapp_clicked', { placement, niche: n.slug });
  return (
    <div dir="rtl" className="service-page niche-page">
      <SiteHeader />
      <main>
        <section className="service-hero shell">
          <div>
            <div className="section-kicker lime">{n.label}</div>
            <h1>
              {n.titleLines[0]}
              <br />
              {n.titleLines[1]}
              <br />
              <em>{n.titleLines[2]}</em>
            </h1>
            <p>{n.description}</p>
            <div className="hero-actions">
              <a className="button primary niche-wa" href={wa} target="_blank" rel="noopener noreferrer" onClick={onWa('hero')}>
                <MessageCircle size={18} /> اعرف سعر مشروعك على واتساب
              </a>
              <a className="text-link" href="/#contact" onClick={() => trackEvent('service_cta_clicked', { service: n.slug })}>
                أو اطلب مكالمة <ArrowLeft size={17} />
              </a>
            </div>
          </div>
          <aside className="niche-mock" aria-label={n.mockLabel}>
            <span className="niche-mock-tag">{n.mockLabel}</span>
            <strong>{n.mock.title}</strong>
            <small>{n.mock.sub}</small>
            <dl>
              {n.mock.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <a className="niche-mock-cta" href={wa} target="_blank" rel="noopener noreferrer" onClick={onWa('mock')}>
              <MessageCircle size={16} /> {n.mock.cta}
            </a>
            <p>الشكل ده للتوضيح فقط. مش شغل عميل ومفيهوش بيانات حقيقية.</p>
          </aside>
        </section>

        <section className="section shell service-intro">
          <div>
            <div className="section-kicker">المشكلة قبل الحل</div>
            <h2>{n.problemTitle}</h2>
          </div>
          <p>{n.problem}</p>
        </section>

        <section className="section shell">
          <div className="niche-grid">
            {n.painPoints.map(([t, d], i) => (
              <article key={t}>
                <span>0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section dark">
          <div className="shell">
            <div className="section-head">
              <div>
                <div className="section-kicker lime">WHAT WE BUILD</div>
                <h2>{n.buildTitle}</h2>
              </div>
              <p>كل نقطة هنا بتتحدد معاك في النطاق قبل ما نبدأ. اللي مش محتاجه مبنحطوش.</p>
            </div>
            <ul className="niche-features">
              {n.features.map((f) => (
                <li key={f}>
                  <Check size={18} /> {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <NicheTemplates nicheKey={n.slug} />

        <section className="section shell">
          <div className="section-head">
            <div>
              <div className="section-kicker">الطريقة</div>
              <h2>ثلاث خطوات<br />واضحة.</h2>
            </div>
            <p>{n.pricing}</p>
          </div>
          <div className="steps">
            {n.steps.map(([num, t, d]) => (
              <div className="step" key={num}>
                <span>{num}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <p className="niche-note">
            <a href="/#packages">شوف الباقات المعلنة</a> · <a href="/policies">سياسات التعامل والدفع</a>
          </p>
        </section>

        <section className="section shell" id="faq">
          <div className="section-head">
            <div>
              <div className="section-kicker">أسئلة طبيعية</div>
              <h2>قبل ما<br />نبدأ.</h2>
            </div>
            <p>لو سؤالك مش هنا، ابعتهولنا على واتساب وهنرد بصراحة.</p>
          </div>
          <div className="faq-list">
            {n.faq.map(([q, a], i) => (
              <div className={open === i ? 'faq open' : 'faq'} key={q}>
                <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                  {q} <ChevronDown size={18} />
                </button>
                {open === i && <p>{a}</p>}
              </div>
            ))}
          </div>
        </section>

        <section className="section shell niche-final">
          <h2>جاهز نبدأ؟</h2>
          <p>ابعتلنا على واتساب بتخصصك أو نوع مشروعك، ونرد عليك بخطة مبدئية.</p>
          <a className="button primary niche-wa" href={wa} target="_blank" rel="noopener noreferrer" onClick={onWa('final')}>
            <MessageCircle size={18} /> كلّمنا على واتساب
          </a>
        </section>
      </main>
      <ContactFooter />
    </div>
  );
}
