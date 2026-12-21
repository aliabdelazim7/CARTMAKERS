import React, { useEffect, useRef, useState } from 'react';
import { BellRing, CalendarCheck, CircleCheck, Lock, MessageCircle, Plus, ShoppingBag } from 'lucide-react';
import { track, waLink } from '../lib/contact.js';
import { COLORS, TYPES, egp } from '../data/storePreview.js';

export function StoreBuilder({ intro, brand, onBrand }) {
  const { name, type, color } = brand;
  const [cart, setCart] = useState([]);
  const [ordered, setOrdered] = useState(null);
  const touched = useRef(false);
  const t = TYPES[type];
  const shown = name.trim() || t.sample;
  const [colorName, field, onField] = COLORS[color];
  const total = cart.reduce((sum, i) => sum + t.items[i][1], 0);
  const stop = () => { touched.current = true; };
  const changeType = (id) => { onBrand({ type: id }); setCart([]); setOrdered(null); };
  const add = (i) => { setOrdered(null); setCart(t.booking ? [i] : [...cart, i]); };

  // One pass through the activities on arrival, so the visitor sees that the store changes.
  // It ends by itself in under five seconds, and stops at the first tap, key or scroll.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return undefined;
    const tour = [['shoes', 1], ['clinic', 2], ['travel', 4], ['fashion', 0]];
    let timer;
    const next = (i) => {
      timer = setTimeout(() => {
        if (touched.current || i === tour.length) return;
        onBrand({ type: tour[i][0], color: tour[i][1] });
        next(i + 1);
      }, 1200);
    };
    const events = ['pointerdown', 'keydown', 'scroll'];
    events.forEach((e) => window.addEventListener(e, stop, { once: true, passive: true }));
    let gone = false;
    Promise.all(Object.values(TYPES).map((x) => { const i = new Image(); i.src = x.hero; return i.decode().catch(() => {}); })).then(() => { if (!gone) next(0); });
    return () => { gone = true; clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, stop)); };
  }, []);

  const message = `أهلًا CartMakers، جربت أشوف شكل مشروعي على موقعكم وعايز أبنيه بجد.\nالاسم: ${name.trim() || 'لسه مش محدد'}\nالنشاط: ${t.label}\nاللون: ${colorName}`;
  const items = (list, limit) => list.slice(0, limit).map(([title, price, src], i) => (
    <li key={src}>
      <img src={src} alt="" width="280" height="280" loading="lazy" decoding="async" />
      <b>{title}</b><span>{egp(price)}</span>
      {limit === 2 && <button type="button" onClick={() => add(i)} aria-label={`${t.booking ? 'احجز' : 'أضف للسلة'}: ${title}`}>{t.booking ? 'احجز' : <Plus size={16} aria-hidden="true" />}</button>}
    </li>
  ));

  return (
    <section className="hero" data-hide-whatsapp style={{ '--store': field, '--on-store': onField }}>
      <div className="hero-copy">
        {intro}
        <div className="builder">
          <label htmlFor="brand-name">اكتب اسم مشروعك وشوفه بنفسك</label>
          <input id="brand-name" value={name} maxLength={22} onChange={(e) => onBrand({ name: e.target.value })} placeholder="مثلًا: دولاب نور" autoComplete="off" />
          <div className="builder-row">
            <fieldset><legend className="sr">نوع النشاط</legend>
              <div className="chips">{Object.entries(TYPES).map(([id, x]) => (
                <label className="chip" key={id}><input type="radio" name="store-type" checked={type === id} onChange={() => changeType(id)} /><span>{x.label}</span></label>
              ))}</div>
            </fieldset>
            <fieldset><legend className="sr">لون المتجر</legend>
              <div className="swatches">{COLORS.map(([label, value], i) => (
                <label key={value} title={label}><input type="radio" name="store-color" checked={color === i} onChange={() => onBrand({ color: i })} /><span style={{ background: value }} /><span className="sr">{label}</span></label>
              ))}</div>
            </fieldset>
          </div>
        </div>
        <div className="actions">
          <a className="btn btn-lime" href={waLink(message)} target="_blank" rel="noopener noreferrer" onClick={() => track('store_builder_started', { type })}><MessageCircle size={20} aria-hidden="true" /> ابنوهولي بجد</a>
          <a className="btn btn-ghost" href="#work">شوف شغلنا</a>
        </div>
      </div>

      <div className="hero-stage">
        <div className="browser" aria-hidden="true">
          <div className="browser-bar"><i /><i /><i /><span><Lock size={12} /> {shown}</span></div>
          <div className="shop-nav"><strong>{shown}</strong><span>{t.menu.map((m) => <em key={m}>{m}</em>)}</span></div>
          <div className="shop-hero"><img key={t.hero} src={t.hero} alt="" width="1400" height="875" fetchPriority="high" /><div><p>{t.headline}</p><span>{t.booking ? 'احجز دلوقتي' : 'تسوق دلوقتي'}</span></div></div>
          <ul className="shop-items">{items(t.items, 4)}</ul>
        </div>
        <div className="phone" role="group" aria-label={`معاينة ${shown} على الموبايل`}>
          <div className="phone-screen">
            <div className="phone-top"><strong>{shown}</strong><span className="bag">{t.booking ? <CalendarCheck size={20} aria-hidden="true" /> : <ShoppingBag size={20} aria-hidden="true" />}{cart.length > 0 && <b>{cart.length}</b>}</span></div>
            <div className="shop-hero"><img key={t.hero} src={t.hero} alt="" width="1400" height="875" /><div><p>{t.headline}</p></div></div>
            <ul className="shop-items">{items(t.items, 2)}</ul>
            <div className="phone-pay" aria-live="polite">
              {ordered !== null
                ? <p><CircleCheck size={20} aria-hidden="true" /> {t.booking ? 'حجزك اتأكد' : 'أوردرك اتأكد'}</p>
                : cart.length > 0
                  ? <button type="button" onClick={() => { setOrdered(total); setCart([]); track('store_builder_order', { type }); }}><span>{t.booking ? 'أكد الحجز' : 'إتمام الطلب'}</span><span>{egp(total)}</span></button>
                  : <p>{t.booking ? 'اختار خدمة وجرب الحجز' : 'ضيف منتج وجرب تطلب'}</p>}
            </div>
          </div>
        </div>
        {ordered !== null && (
          <div className="owner-alert" role="status">
            <BellRing size={26} aria-hidden="true" />
            <div><small>اللي هيوصلك إنت</small><b>{t.booking ? 'حجز جديد' : 'أوردر جديد'} على {shown}</b><span>{egp(ordered)}، {t.booking ? 'الدفع في المكان' : 'الدفع عند الاستلام'}</span></div>
          </div>
        )}
        <p className="stage-note">معاينة للتجربة. المنتجات والأسعار مش حقيقية.</p>
      </div>
    </section>
  );
}
