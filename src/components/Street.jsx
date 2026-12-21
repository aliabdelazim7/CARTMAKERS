import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { SHOPS, SIGN_COLORS } from '../data/street.js';
import { track } from '../lib/contact.js';

const STOPS = [['mine', 'محلك'], ['work', 'شغلنا'], ['platforms', 'المنصات'], ['offer', 'العرض']].map(([group, label]) => [Math.max(0, SHOPS.findIndex((s) => s.group === group)), label]);
const INTRO = { work: 'محل إحنا فتحناه', platforms: 'محل ممكن يبقى محلك', offer: 'وده أول محل ليك' };

// The camera rests in front of each shop and moves between them.
const restful = (p) => { const i = Math.floor(p), f = Math.min(1, Math.max(0, (p - i - 0.22) / 0.56)); return i + f * f * (3 - 2 * f); };

export function Street({ brand, onBrand, title, lede }) {
  const [mode, setMode] = useState('waiting'); // waiting, live, or flat (pictures only)
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const root = useRef(null), canvas = useRef(null), street = useRef(null), field = useRef(null), opened = useRef(false);
  const name = brand.name.trim();
  const color = SIGN_COLORS[brand.color][1];

  useEffect(() => {
    const flat = () => { street.current?.destroy(); street.current = null; setMode('flat'); };
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe || navigator.connection?.saveData) { flat(); return undefined; }
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gone = false, visible = true;
    const place = () => {
      const box = root.current.getBoundingClientRect(), stage = canvas.current.clientHeight;
      const p = Math.min(1, Math.max(0, -(box.top - 76) / Math.max(1, box.height - stage))) * (SHOPS.length - 1);
      street.current?.setPlace(restful(p));
      setAt(Math.round(restful(p)));
    };
    const run = () => street.current?.run(visible && !document.hidden);
    const pointer = (e) => { if (e.pointerType === 'mouse') street.current?.setPointer(e.clientX / window.innerWidth - 0.5); };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    import('../street/engine.js').then(({ createStreet }) => createStreet(canvas.current, { shops: SHOPS, reducedMotion, onSlow: flat })).then((s) => {
      if (gone) { s.destroy(); return; }
      street.current = s; if (opened.current) s.open(); place(); seen.observe(root.current); run(); setMode('live');
    }).catch(flat);
    canvas.current.addEventListener('webglcontextlost', flat, { once: true });
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    window.addEventListener('pointermove', pointer, { passive: true });
    document.addEventListener('visibilitychange', run);
    return () => {
      gone = true; seen.disconnect(); street.current?.destroy(); street.current = null;
      window.removeEventListener('scroll', place); window.removeEventListener('resize', place); window.removeEventListener('pointermove', pointer); document.removeEventListener('visibilitychange', run);
    };
  }, []);

  // Drawing neon is the slow part of typing, so it waits for a short pause.
  useEffect(() => {
    if (mode !== 'live' || (!name && !brand.color)) return undefined;
    const timer = setTimeout(() => street.current?.setSign(name || SHOPS[0].sign, color), 60);
    return () => clearTimeout(timer);
  }, [mode, name, color]);

  const goTo = (i) => {
    if (mode === 'flat') { root.current.querySelectorAll('.stop')[i].scrollIntoView(); return; }
    const box = root.current.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top - 76 + (box.height - canvas.current.clientHeight) * (i / (SHOPS.length - 1)) });
  };
  const submit = (e) => {
    e.preventDefault();
    if (!name) { field.current.focus(); return; }
    field.current.blur(); setOpen(true); opened.current = true; goTo(0); street.current?.open();
    import('../street/sound.js').then((m) => m.openingSound());
    track('shop_opened');
  };
  const stop = (i) => ({ className: `stop${mode === 'flat' || at === i ? ' on' : ''}`, onFocus: (e) => { if (mode !== 'flat' && at !== i && e.target.matches(':focus-visible')) goTo(i); } });
  const picture = (id, first) => mode === 'flat' && <img className="stop-picture" src={`/street/shop-${id}.webp`} alt="" width="1920" height="1000" loading={first ? 'eager' : 'lazy'} />;

  return (
    <section className={`street ${mode}${open ? ' opened' : ''}`} ref={root} style={{ '--stops': SHOPS.length, '--neon': color }} data-hide-whatsapp>
      <div className="street-stage">
        <picture className="street-poster" aria-hidden="true">
          <source media="(max-width: 700px)" srcSet="/street/shop-street-tall.webp" width="780" height="1240" />
          <img src="/street/shop-street.webp" alt="" width="1920" height="1000" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <nav className="street-nav" aria-label="محلات الشارع">
          {STOPS.map(([i, label], n) => <button key={label} type="button" aria-current={at >= i && (n === STOPS.length - 1 || at < STOPS[n + 1][0]) ? 'true' : undefined} onClick={() => goTo(i)}>{label}</button>)}
        </nav>
        <div {...stop(0)}>
          {picture('street', true)}
          <div className="stop-text">
            <div className="before" hidden={open}>
              <h1>{title}</h1>
              <p>{lede}</p>
              <form onSubmit={submit}>
                <input ref={field} value={brand.name} maxLength={16} onChange={(e) => onBrand({ name: e.target.value })} placeholder="اسم مشروعك" aria-label="اسم مشروعك" autoComplete="off" />
                <button className="btn btn-lime">افتح المحل</button>
              </form>
            </div>
            {open && (
              <div className="after" role="status">
                <h2>{name} فتح. ومش هيقفل تاني.</h2>
                <fieldset><legend>لون اليافطة</legend>
                  <div className="swatches">{SIGN_COLORS.map(([label, value], i) => <label key={value} title={label}><input type="radio" name="sign-color" checked={brand.color === i} onChange={() => onBrand({ color: i })} /><span style={{ background: value }} /><span className="sr">{label}</span></label>)}</div>
                </fieldset>
                <div className="actions"><a className="btn btn-lime" href="#contact">ابنوهولي بجد</a><button type="button" className="btn btn-ghost" onClick={() => goTo(1)}>اتمشى في الشارع</button></div>
              </div>
            )}
          </div>
        </div>
        {SHOPS.slice(1).map((s, n) => (
          <div key={s.id} {...stop(n + 1)}>
            {picture(s.id)}
            <div className="stop-text">
              <p className="stop-intro">{INTRO[s.group]}</p>
              <h2><bdi>{s.title}</bdi></h2>
              <p>{s.text}</p>
              <a className="btn btn-lime" href={s.href}>{s.action} <ArrowLeft size={18} aria-hidden="true" /></a>
            </div>
          </div>
        ))}
        {at === 0 && !open && <button type="button" className="street-down" onClick={() => goTo(1)}>اتمشى في الشارع <ChevronDown size={18} aria-hidden="true" /></button>}
      </div>
    </section>
  );
}
