import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';
import { SERVICE_GROUPS } from '../data/services.js';
import { DEFAULT_WA_MESSAGE, EMAIL_HREF, PHONE_DISPLAY, TEL_HREF, waLink } from '../lib/contact.js';

const NAV = [['/packages', 'الباقات'], ['/portfolio', 'أعمالنا'], ['/checkup', 'افحص متجرك'], ['/insights', 'المدونة'], ['/about', 'من نحن']];

function Logo() {
  return <img className="logo" src="/assets/cartmakers-logo-on-dark.webp" alt="CartMakers" width="580" height="88" />;
}

function Header({ path }) {
  const [menu, setMenu] = useState(false);
  const [services, setServices] = useState(false);
  const root = useRef(null);
  const menuButton = useRef(null);
  const servicesButton = useRef(null);

  useEffect(() => {
    if (!menu && !services) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (services) { setServices(false); servicesButton.current?.focus(); return; }
      setMenu(false);
      menuButton.current?.focus();
    };
    const onPointer = (e) => { if (!root.current?.contains(e.target)) { setMenu(false); setServices(false); } };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [menu, services]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', menu);
    return () => document.documentElement.classList.remove('menu-open');
  }, [menu]);

  const current = (href) => (path === href || path.startsWith(`${href}/`) ? 'page' : undefined);
  return (
    <header className="header" ref={root}>
      <a className="skip" href="#main">تخطَّ إلى المحتوى</a>
      <div className="wrap header-row">
        <a className="logo-link" href="/" aria-label="CartMakers، الصفحة الرئيسية"><Logo /></a>
        <a className="header-call" href={TEL_HREF} aria-label={`اتصل بينا: ${PHONE_DISPLAY}`}><Phone aria-hidden="true" /></a>
        <button ref={menuButton} type="button" className="menu-button" aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu(!menu)}>
          {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}<span className="sr">القائمة</span>
        </button>
        <nav id="site-nav" className={menu ? 'nav open' : 'nav'} aria-label="القائمة الرئيسية">
          <div className="nav-services">
            <button ref={servicesButton} type="button" aria-expanded={services} aria-controls="services-panel" onClick={() => setServices(!services)}>
              خدماتنا <ChevronDown size={16} aria-hidden="true" />
            </button>
            <div id="services-panel" className="services-panel" hidden={!services}>
              {SERVICE_GROUPS.map((group) => (
                <div key={group.title}>
                  <p>{group.title}</p>
                  <ul>{group.items.map((s) => <li key={s.path}><a href={s.path} aria-current={current(s.path)}>{s.nav}</a></li>)}</ul>
                </div>
              ))}
            </div>
          </div>
          {NAV.map(([href, label]) => <a key={href} href={href} aria-current={current(href)}>{label}</a>)}
          <a className="btn btn-lime" href="/contact">ابدأ مشروعك</a>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-about">
          <Logo />
          <p>متاجر ومواقع بتتسلم شغالة، على المنصة اللي تناسبك.</p>
          <p>{SITE_CONFIG.location}</p>
        </div>
        {SERVICE_GROUPS.slice(0, 2).map((group, i) => (
          <nav key={group.title} aria-label={i ? 'الخدمات' : 'المنصات'}>
            <h2>{i ? 'الخدمات' : 'المنصات'}</h2>
            <ul>{group.items.map((s) => <li key={s.path}><a href={s.path}>{s.nav}</a></li>)}</ul>
          </nav>
        ))}
        <nav aria-label="الشركة">
          <h2>الشركة</h2>
          <ul>
            {NAV.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}
            <li><a href="/policies">السياسات والخصوصية</a></li>
          </ul>
        </nav>
        <div>
          <h2>كلمنا</h2>
          <ul>
            <li><a href={waLink(DEFAULT_WA_MESSAGE)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" /> واتساب</a></li>
            <li><a href={TEL_HREF}><Phone size={16} aria-hidden="true" /> <bdi dir="ltr">{PHONE_DISPLAY}</bdi></a></li>
            <li><a href={EMAIL_HREF}><Mail size={16} aria-hidden="true" /> {SITE_CONFIG.email}</a></li>
            <li className="socials">
              <a href={SITE_CONFIG.social.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
              <a href={SITE_CONFIG.social.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href={SITE_CONFIG.social.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap footer-end">© 2026 CartMakers، كارت ميكرز</div>
    </footer>
  );
}

// Steps aside while a form is on screen, so it never covers a field.
function WhatsAppButton({ message }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const targets = document.querySelectorAll('[data-hide-whatsapp]');
    if (!targets.length) { setHidden(false); return undefined; }
    const visible = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      setHidden(visible.size > 0);
    });
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, []);
  return (
    <a className={hidden ? 'wa-float away' : 'wa-float'} href={waLink(message)} target="_blank" rel="noopener noreferrer" tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>
      <MessageCircle size={24} aria-hidden="true" /><span>كلمنا على واتساب</span>
    </a>
  );
}

export function Layout({ path, whatsapp = DEFAULT_WA_MESSAGE, children }) {
  return (
    <>
      <Header path={path} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <WhatsAppButton message={whatsapp} />
    </>
  );
}

// Inner pages open on their own shopfront. The pictures come from scripts/render-street.mjs.
export function PageHero({ title, lede, crumb, children, shop }) {
  return (
    <section className={shop ? 'page-hero storefront' : 'page-hero'} data-hide-whatsapp>
      {shop && (
        <picture>
          <source media="(max-width: 700px)" srcSet={`/street/shop-${shop}-tall.webp`} width="780" height="1240" />
          <img src={`/street/shop-${shop}.webp`} alt="" width="1920" height="1000" fetchPriority="high" />
        </picture>
      )}
      <div className="wrap">
        {crumb && <nav className="crumb" aria-label="مسار التنقل"><a href={crumb[0]}>{crumb[1]}</a></nav>}
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

export function Faq({ items, title = 'أسئلة بتتسأل قبل البداية' }) {
  return (
    <section className="band" id="faq">
      <div className="wrap faq-grid">
        <h2>{title}</h2>
        <div>
          {items.map(([q, a], i) => (
            <details key={q} open={i === 0}><summary>{q}<ChevronDown size={20} aria-hidden="true" /></summary><p>{a}</p></details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing({ title = 'احكيلنا عن مشروعك', text = 'هنقولك المنصة المناسبة والسعر والميعاد، من غير أي التزام.', whatsapp = DEFAULT_WA_MESSAGE, contactHref = '/contact' }) {
  return (
    <section className="closing">
      <div className="wrap closing-row">
        <div><h2>{title}</h2><p>{text}</p></div>
        <div className="actions">
          <a className="btn btn-ink" href={waLink(whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" /> ابدأ على واتساب</a>
          <a className="btn btn-line" href={contactHref}>اطلب مكالمة <ArrowLeft size={18} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}
