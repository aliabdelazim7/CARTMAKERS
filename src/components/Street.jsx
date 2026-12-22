import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, MessageCircle, Volume2, VolumeX } from 'lucide-react';
import { SHOPS, SIGN_COLORS } from '../data/street.js';
import { DEFAULT_WA_MESSAGE, measure, track, waLink } from '../lib/contact.js';
import { Estimate } from './Estimate.jsx';
import { Keepsake } from './Keepsake.jsx';

const STOPS = [['mine', 'محلك'], ['work', 'شغلنا'], ['platforms', 'المنصات'], ['offer', 'العرض']].map(([group, label]) => [Math.max(0, SHOPS.findIndex((s) => s.group === group)), label]);
const INTRO = { work: 'متجر حقيقي إحنا عملناه', platforms: 'محل ممكن يبقى محلك', offer: 'وده أول محل ليك' };

// The camera rests in front of each shop and moves between them.
const restful = (p) => { const i = Math.floor(p), f = Math.min(1, Math.max(0, (p - i - 0.12) / 0.76)); return i + f * f * (3 - 2 * f); };

// Whether the visitor turned the sound off, kept for their next visit. Storage can be blocked.
const quiet = () => { try { return localStorage.getItem('street-muted') === 'yes'; } catch { return false; } };
const remember = (muted) => { try { localStorage.setItem('street-muted', muted ? 'yes' : 'no'); } catch { /* it lasts for this visit only */ } };

export function Street({ brand, onBrand, answers, onAnswers, title, lede }) {
  const [mode, setMode] = useState('waiting'); // waiting, live, or flat (pictures only)
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState(''); // what is open over the street: keepsake or estimate
  const [loud, setLoud] = useState(false);
  const [audible, setAudible] = useState(false);
  const [muted, setMuted] = useState(false);
  const root = useRef(null), canvas = useRef(null), street = useRef(null), field = useRef(null), opened = useRef(false), typing = useRef(null), covered = useRef(false), rerun = useRef(() => {}), sound = useRef(null), play = useRef(null), visited = useRef(new Set());
  const name = brand.name.trim();
  const color = SIGN_COLORS[brand.color][1];

  useEffect(() => {
    const flat = () => { street.current?.destroy(); street.current = null; sound.current?.close(); sound.current = null; setMode('flat'); };
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe || navigator.connection?.saveData) { flat(); return undefined; }
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gone = false, visible = true;
    const place = () => {
      if (typing.current) return;
      const box = root.current.getBoundingClientRect(), stage = canvas.current.clientHeight;
      const p = Math.min(1, Math.max(0, -(box.top - 76) / Math.max(1, box.height - stage))) * (SHOPS.length - 1);
      street.current?.setPlace(restful(p));
      setAt(Math.round(restful(p)));
    };
    const run = () => { const on = visible && !document.hidden && !covered.current; street.current?.run(on); sound.current?.run(on); };
    rerun.current = run;
    const pointer = (e) => { if (e.pointerType === 'mouse') street.current?.setPointer(e.clientX / window.innerWidth - 0.5); };
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    import('../street/engine.js').then(({ createStreet }) => createStreet(canvas.current, { shops: SHOPS, reducedMotion, onSlow: flat, onShop: (mine) => sound.current?.shop(mine), onIndoors: (inside) => sound.current?.indoors(inside) })).then((s) => {
      if (gone) { s.destroy(); return; }
      street.current = s; if (opened.current) s.open(); place(); seen.observe(root.current); run(); setMode('live');
    }).catch(flat);
    canvas.current.addEventListener('webglcontextlost', flat, { once: true });
    window.addEventListener('scroll', place, { passive: true });
    window.addEventListener('resize', place);
    window.addEventListener('pointermove', pointer, { passive: true });
    document.addEventListener('visibilitychange', run);
    return () => {
      gone = true; seen.disconnect(); street.current?.destroy(); street.current = null; sound.current?.close(); sound.current = null;
      window.removeEventListener('scroll', place); window.removeEventListener('resize', place); window.removeEventListener('pointermove', pointer); document.removeEventListener('visibilitychange', run);
    };
  }, []);

  // While the name is being typed the visitor stays at their own shop. Phones scroll the page to show the
  // field above the keyboard, and that must not count as walking down the street.
  useEffect(() => {
    if (open || mode === 'flat') return undefined;
    const input = field.current, text = input.closest('.stop-text'), view = window.visualViewport;
    let timer = 0;
    const lift = () => {
      if (!typing.current) return;
      const raised = parseFloat(text.style.getPropertyValue('--lift')) || 0;
      const seen = view ? view.offsetTop + view.height : window.innerHeight;
      const by = Math.max(0, input.form.getBoundingClientRect().bottom + raised + 12 - seen);
      text.style.setProperty('--lift', `${by}px`);
      text.classList.toggle('lifted', by > 0);
    };
    const start = () => { clearTimeout(timer); typing.current ??= { y: window.scrollY }; lift(); };
    const release = () => {
      typing.current = null;
      text.style.removeProperty('--lift'); text.classList.remove('lifted');
      window.dispatchEvent(new Event('scroll'));
    };
    // The keyboard closing moves the page as well, so it is put back until that settles.
    const stopTyping = () => {
      const back = () => window.scrollTo({ top: typing.current?.y ?? window.scrollY, behavior: 'instant' });
      back(); clearTimeout(timer); timer = setTimeout(() => { back(); release(); }, 450);
    };
    // Unless they scroll on purpose: then the keyboard goes away and the street moves with them.
    const walk = (e) => { if (!typing.current || (e.type === 'touchmove' && input.form.contains(e.target))) return; input.blur(); clearTimeout(timer); window.scrollTo({ top: typing.current.y, behavior: 'instant' }); release(); };
    input.addEventListener('focus', start); input.addEventListener('blur', stopTyping);
    window.addEventListener('wheel', walk, { passive: true }); window.addEventListener('touchmove', walk, { passive: true });
    window.addEventListener('resize', lift); view?.addEventListener('resize', lift); view?.addEventListener('scroll', lift);
    if (document.activeElement === input) start();
    return () => {
      input.removeEventListener('focus', start); input.removeEventListener('blur', stopTyping);
      window.removeEventListener('wheel', walk); window.removeEventListener('touchmove', walk);
      window.removeEventListener('resize', lift); view?.removeEventListener('resize', lift); view?.removeEventListener('scroll', lift);
    };
  }, [open, mode]);

  // Drawing neon is the slow part of typing: the unlit sign follows the letters, the lit one waits for a pause.
  useEffect(() => {
    if (mode !== 'live' || (!name && !brand.color)) return undefined;
    const text = name || SHOPS[0].sign;
    if (open) { street.current?.setSign(text, color); return undefined; }
    const plain = setTimeout(() => street.current?.setSign(text, color, false), 60), lit = setTimeout(() => street.current?.setSign(text, color), 400);
    return () => { clearTimeout(plain); clearTimeout(lit); };
  }, [mode, name, color, open]);

  // The street stops while something is open over it.
  const cover = (what) => { covered.current = !!what; rerun.current(); setOver(what); };
  // A store's film starts once the visitor has stopped there, not while they walk past.
  useEffect(() => {
    if (mode !== 'live' || /2g|3g/.test(navigator.connection?.effectiveType) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const wait = setTimeout(() => street.current?.playFilm(at), 500);
    return () => clearTimeout(wait);
  }, [mode, at]);
  // Which shops visitors stop at, each counted once. Walking past does not count.
  useEffect(() => {
    if (mode !== 'live' || visited.current.has(at)) return undefined;
    const wait = setTimeout(() => {
      // Someone who jumped past the street to the form did not stop at its last shop.
      if (!root.current || root.current.getBoundingClientRect().bottom < window.innerHeight / 2) return;
      visited.current.add(at);
      measure('street_stop', { shop: SHOPS[at].id, stop: at + 1 });
    }, 1500);
    return () => clearTimeout(wait);
  }, [mode, at]);
  // The sound is on unless the visitor turned it off. It is tried as soon as the street is up. Most browsers
  // block sound until a first tap, click or key, and then it starts with that, wherever on the page it is.
  useEffect(() => {
    if (mode !== 'live') return undefined;
    let gone = false;
    const taps = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
    const stop = () => taps.forEach((tap) => window.removeEventListener(tap, start, true));
    function start(e) {
      // Letting go after a scroll is not a tap. The button does its own work.
      if (navigator.userActivation?.isActive === false || e.target.closest?.('.street-sound')) return;
      if (quiet()) { stop(); return; }
      play.current().then(stop);
    }
    import('../street/sound.js').then(({ createSound }) => {
      if (gone) return;
      play.current = () => {
        if (!sound.current) { sound.current = createSound(); rerun.current(); }
        sound.current.turn(true);
        return sound.current.ready().then(() => { if (!gone) setLoud(true); });
      };
      setAudible(true); setMuted(quiet());
      if (quiet()) return;
      taps.forEach((tap) => window.addEventListener(tap, start, true));
      play.current().then(stop);
    }).catch(() => {});
    return () => { gone = true; stop(); };
  }, [mode]);
  const listen = () => {
    track(loud ? 'sound_off' : 'sound_on');
    remember(loud); setMuted(loud);
    if (loud) { sound.current.turn(false); setLoud(false); } else play.current();
  };
  const goTo = (i) => {
    if (mode === 'flat') { root.current.querySelectorAll('.stop')[i].scrollIntoView(); return; }
    const box = root.current.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + box.top - 76 + (box.height - canvas.current.clientHeight) * (i / (SHOPS.length - 1)) });
  };
  const submit = (e) => {
    e.preventDefault();
    if (!name) { field.current.focus(); return; }
    field.current.blur(); setOpen(true); opened.current = true; street.current?.open();
    if (mode === 'flat' || !typing.current) goTo(0);
    track('shop_opened');
  };
  const stop = (i) => ({ className: `stop${mode === 'flat' || at === i ? ' on' : ''}`, onFocus: (e) => { if (mode !== 'flat' && at !== i && e.target.matches(':focus-visible')) goTo(i); } });
  const picture = (id) => mode === 'flat' && <img className="stop-picture" src={`/street/shop-${id}.webp`} alt="" width="1920" height="1000" loading="lazy" />;

  return (
    <section className={`street ${mode}${open ? ' opened' : ''}`} ref={root} style={{ '--stops': SHOPS.length, '--neon': color }}>
      {/* The WhatsApp button waits until the visitor has walked past their own shop's form. */}
      <span className="street-first" data-hide-whatsapp aria-hidden="true" />
      <div className="street-stage">
        <picture className="street-poster" aria-hidden="true">
          <source media="(max-width: 700px)" srcSet="/street/shop-street-tall.webp" width="780" height="1240" />
          <img src="/street/shop-street.webp" alt="" width="1920" height="1000" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <nav className="street-nav" aria-label="محلات الشارع">
          {STOPS.map(([i, label], n) => <button key={label} type="button" aria-current={at >= i && (n === STOPS.length - 1 || at < STOPS[n + 1][0]) ? 'true' : undefined} onClick={() => goTo(i)}>{label}</button>)}
        </nav>
        {mode === 'live' && audible && <button type="button" className="street-sound" aria-pressed={!muted} aria-label="صوت الشارع" title={!muted ? 'اقفل صوت الشارع' : 'شغّل صوت الشارع'} onClick={listen}>{muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}<span>{muted ? 'شغّل الصوت' : 'الصوت شغال'}</span></button>}
        <div {...stop(0)}>
          <div className="stop-text">
            <div className="before" hidden={open}>
              <h1>{title}</h1>
              <p>{lede}</p>
              <form onSubmit={submit}>
                <input ref={field} value={brand.name} maxLength={16} onChange={(e) => onBrand({ name: e.target.value })} placeholder="اسم مشروعك" aria-label="اسم مشروعك" autoComplete="off" />
                <button className="btn btn-lime">افتح المحل</button>
              </form>
              <p className="street-quick"><a href="#packages">شوف الأسعار</a><a href={waLink(DEFAULT_WA_MESSAGE)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" /> كلمنا على واتساب</a></p>
            </div>
            {open && (
              <div className="after" role="status">
                <h2>{name} فتح. ومش هيقفل تاني.</h2>
                <fieldset><legend>لون اليافطة</legend>
                  <div className="swatches">{SIGN_COLORS.map(([label, value], i) => <label key={value} title={label}><input type="radio" name="sign-color" checked={brand.color === i} onChange={() => onBrand({ color: i })} /><span style={{ background: value }} /><span className="sr">{label}</span></label>)}</div>
                </fieldset>
                <div className="actions"><button type="button" className="btn btn-lime" onClick={() => { cover('estimate'); measure('estimate_opened'); }}>محلي بكام؟</button><button type="button" className="btn btn-ghost" onClick={() => { cover('keepsake'); track('shop_kept'); }}>خد محلك معاك</button><button type="button" className="after-walk" onClick={() => goTo(1)}>اتمشى في الشارع</button></div>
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
      {over === 'keepsake' && <Keepsake name={name} color={color} onClose={() => cover('')} />}
      {over === 'estimate' && <Estimate shop={name} answers={answers} onAnswers={onAnswers} onClose={() => cover('')} />}
    </section>
  );
}
