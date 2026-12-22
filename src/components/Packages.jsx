import React, { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { DELIVERY } from '../data/offer.js';
import { PACKAGE_CATEGORIES } from '../data/packages.js';

export function PackagePicker({ initial = 'stores', only, details = false }) {
  const [active, setActive] = useState(only || initial);
  const tabs = useRef(null);
  const category = PACKAGE_CATEGORIES.find((c) => c.id === active);
  const onKey = (e) => {
    const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = PACKAGE_CATEGORIES.findIndex((c) => c.id === active);
    const next = (i + step + PACKAGE_CATEGORIES.length) % PACKAGE_CATEGORIES.length;
    setActive(PACKAGE_CATEGORIES[next].id);
    tabs.current.children[next].focus();
  };
  return (
    <div className="packages">
      {!only && (
        <div className="tabs" role="tablist" aria-label="نوع المشروع" ref={tabs} onKeyDown={onKey}>
          {PACKAGE_CATEGORIES.map((c) => (
            <button key={c.id} id={`tab-${c.id}`} type="button" role="tab" aria-selected={c.id === active} aria-controls="package-panel" tabIndex={c.id === active ? 0 : -1} onClick={() => setActive(c.id)}>{c.label}</button>
          ))}
        </div>
      )}
      <div id="package-panel" className="package-grid" role={only ? undefined : 'tabpanel'} aria-labelledby={only ? undefined : `tab-${active}`}>
        {category.list.map((p) => (
          <article key={p.id} className={p.featured ? 'package featured' : 'package'}>
            <header>
              <h3><bdi dir="ltr">{p.name}</bdi></h3>
              {p.featured && <span className="tag">الأكثر طلبًا</span>}
            </header>
            <p className="price"><strong>{p.price.toLocaleString('en-US')}</strong> جنيه</p>
            <p className="package-for">{p.headline}</p>
            <ul className="ticks">{p.shortItems.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul>
            <p className="package-time">التسليم خلال {DELIVERY} من استلام المحتوى</p>
            <a className={p.featured ? 'btn btn-ink' : 'btn btn-line'} href={`/contact?package=${p.id}`}>ابدأ بباقة <bdi dir="ltr">{p.name.split(' ')[0]}</bdi></a>
            {details && p.sections && (
              <details className="package-more">
                <summary>كل اللي في الباقة</summary>
                {p.sections.map((s) => <div key={s.title}><h4>{s.title.replace(/^[^:]+:\s*/, '')}</h4><ul>{s.items.map((item) => <li key={item}>{item}</li>)}</ul></div>)}
              </details>
            )}
          </article>
        ))}
      </div>
      {category.note && <p className="fine">{category.note}</p>}
    </div>
  );
}
