import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpLeft,
  AtSign,
  BookOpen,
  Check,
  CircleCheck,
  Clock,
  Headphones,
  Lock,
  Mail,
  MessageCircle,
  Music2,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { SITE_CONFIG } from '../data/siteConfig.js';

import { CONTACT, trackEvent, ContactFooter } from './Footer.jsx';

function PageHeader({ ctaHref = '/contact', ctaLabel = 'ابدأ مشروعك' }) {
  return (
    <header className="nav shell">
      <a className="brand" href="/">
        <img
          className="brand-logo"
          src="/assets/cartmakers-new-logo.webp"
          alt="CartMakers — اللوجو الرسمي وأنظمة التجارة"
        />
      </a>
      <nav className="ep-nav-links" aria-label="روابط سريعة">
        <a href="/about">من نحن</a>
        <a href="/portfolio">النماذج</a>
        <a href="/insights">المدونة</a>
        <a href="/policies">السياسات والخصوصية</a>
      </nav>
      <a className="nav-cta" href={ctaHref}>
        {ctaLabel} <ArrowLeft size={16} />
      </a>
    </header>
  );
}

const PLATFORMS = [
  { id: 'WordPress', label: 'WordPress', note: 'موقع شركة أو خدمات احترافي' },
  { id: 'WooCommerce', label: 'WooCommerce', note: 'متجر إلكتروني مملوك بالكامل' },
  { id: 'Landing Page', label: 'Landing Page', note: 'صفحة هبوط للحملات الإعلانية' },
  { id: 'Redesign', label: 'تطوير موقع حالي', note: 'تحسين السرعة والـ Checkout' },
];

const PACKAGES = [
  { id: 'wp-5000', label: 'Starter 5,000', name: 'Starter Website', price: 5000 },
  { id: 'wp-7000', label: 'Business 7,000', name: 'Business Website', price: 7000 },
  { id: 'wp-10000', label: 'Premium 10,000', name: 'Premium Website', price: 10000 },
  { id: 'wc-5000', label: 'Starter Store 5,000', name: 'Starter Store', price: 5000 },
  { id: 'wc-7000', label: 'Business Store 7,000', name: 'Business Store', price: 7000 },
  { id: 'wc-10000', label: 'Premium Store 10,000', name: 'Premium Store', price: 10000 },
  { id: 'trv-5000', label: 'Starter Travel 5,000', name: 'Starter Travel Site', price: 5000 },
  { id: 'trv-7000', label: 'Business Travel 7,000', name: 'Business Travel Site', price: 7000 },
  { id: 'trv-10000', label: 'Premium Travel 10,000', name: 'Premium Travel Site', price: 10000 },
  { id: 'cln-5000', label: 'Starter Clinic 5,000', name: 'Starter Clinic Site', price: 5000 },
  { id: 'cln-7000', label: 'Business Clinic 7,000', name: 'Business Clinic Site', price: 7000 },
  { id: 'cln-10000', label: 'Premium Clinic 10,000', name: 'Premium Clinic Site', price: 10000 },
  { id: 'lms-8000', label: 'Starter Academy 8,000', name: 'Starter Academy', price: 8000 },
  { id: 'lms-12000', label: 'Business Academy 12,000', name: 'Business Academy', price: 12000 },
  { id: 'lms-15000', label: 'Premium Academy 15,000', name: 'Premium Academy', price: 15000 },
  { id: 'custom', label: 'Custom', name: 'Custom Scope', price: 0 },
];

export function ContactUsPage({ selectedSite, onSelectSite, serviceLabel, SiteHeader }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [platform, setPlatform] = useState(
    selectedSite?.startsWith('lms-') ? 'LMS' : selectedSite?.startsWith('trv-') ? 'Travel' : selectedSite?.startsWith('cln-') ? 'Clinic' : selectedSite?.startsWith('wc-') ? 'WooCommerce' : 'WordPress'
  );
  const [pkgId, setPkgId] = useState(selectedSite || 'wp-7000');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [fallbackHref, setFallbackHref] = useState('');

  const activePackage = PACKAGES.find((p) => p.id === pkgId) || PACKAGES[1];
  const activePrefix = (pkgId || '').split('-')[0];
  const CATEGORY_NAMES = { wp: 'المواقع التعريفية والشركات', wc: 'المتاجر الإلكترونية', trv: 'مواقع الرحلات', cln: 'مواقع العيادات', lms: 'الأكاديميات ومنصات الكورسات' };
  const visiblePackages = PACKAGES.filter((p) => p.id === 'custom' || (p.id || '').split('-')[0] === activePrefix);

  const handlePackageSelect = (id) => {
    setPkgId(id);
    if (onSelectSite && id !== 'custom') {
      onSelectSite(id);
    }
  };

  const buildWhatsAppFallback = () => {
    const summary = [
      'أهلًا فريق CartMakers،',
      name ? `الاسم: ${name}` : '',
      phone ? `رقم التواصل: ${phone}` : '',
      `نوع الخدمة: ${serviceLabel || platform}`,
      `المنصة المطلوبة: ${platform}`,
      `الباقة: ${activePackage.label}`,
      notes ? `تفاصيل المشروع: ${notes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(summary)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFallbackHref('');

    if (name.trim().length < 2) {
      setError('من فضلك اكتب اسمك (حرفين على الأقل).');
      return;
    }
    if (phone.trim().length < 7) {
      setError('من فضلك اكتب رقم موبايل أو واتساب صحيح.');
      return;
    }

    setBusy(true);
    trackEvent('brief_started', { page: 'contact', platform, package: activePackage.label });

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      platform,
      service_type: serviceLabel || platform,
      package: {
        platform,
        name: activePackage.name,
        price: activePackage.price,
      },
      notes: notes.trim(),
      website,
      source: 'contact-page',
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json.ok) {
        throw new Error(json.message || 'تعذر إرسال الطلب حاليًا عبر الخادم.');
      }
      setSent(true);
      trackEvent('brief_submitted', { page: 'contact', platform, package: activePackage.label });
    } catch (err) {
      setFallbackHref(buildWhatsAppFallback());
      setError(
        err?.message && err.message !== 'Failed to fetch'
          ? `${err.message} يمكنك إرسال الـ Brief مباشرة على واتساب بضغطة واحدة.`
          : 'الاتصال بالخادم غير متاح حاليًا. يمكنك إرسال نفس البيانات مباشرة على واتساب بضغطة واحدة.'
      );
    } finally {
      setBusy(false);
    }
  };

  const resetForm = () => {
    setSent(false);
    setError('');
    setFallbackHref('');
    setName('');
    setPhone('');
    setNotes('');
  };

  return (
    <div dir="rtl" className="ep-page ep-contact-page">
      {SiteHeader ? <SiteHeader /> : <PageHeader ctaHref="#ep-brief-form" ctaLabel="ابعت تفاصيل مشروعك" />}

      <main>
        <section className="ep-hero shell">
          <div className="ep-hero-copy">
            <div className="section-kicker lime">CONTACT CARTMAKERS</div>
            <h1>
              خطوة واحدة —
              <br />
              <em>ابعت اسمك ورقمك.</em>
            </h1>
            <p className="ep-hero-lede">
              مش لازم تكون جاهز بكل حاجة. سيب اسمك ورقم واتساب، وهنكلمك نحدد المنتجات والستاك — وبعدها بنبدأ العد: 7 أيام عمل من استلام المحتوى.
            </p>
          </div>

          <div className="ep-contact-channels">
            <a
              className="ep-channel-card"
              href={CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_clicked', { placement: 'contact_hero' })}
            >
              <span className="ep-channel-icon">
                <MessageCircle size={20} />
              </span>
              <div>
                <small>واتساب مباشر</small>
                <strong dir="ltr">{CONTACT.whatsappDisplay}</strong>
              </div>
              <ArrowUpLeft size={18} />
            </a>

            <a className="ep-channel-card" href={CONTACT.emailHref}>
              <span className="ep-channel-icon">
                <Mail size={20} />
              </span>
              <div>
                <small>البريد الرسمي</small>
                <strong dir="ltr">{CONTACT.email}</strong>
              </div>
              <ArrowUpLeft size={18} />
            </a>

            <div className="ep-channel-card ep-channel-static">
              <span className="ep-channel-icon">
                <Clock size={20} />
              </span>
              <div>
                <small>ساعات العمل</small>
                <strong>السبت – الخميس · المنصورة، مصر</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="section shell ep-contact-section" id="ep-brief-form">
          <div className="ep-contact-grid">
            <aside className="ep-contact-aside">
              <div className="section-kicker">ماذا يحدث بعد الإرسال؟</div>
              <h2>
                مفيش مبيعات
                <br />
                <em>عشوائية.</em>
              </h2>
              <p>
                بنراجع بياناتك ونجهز أسئلة محددة عن الكتالوج، المنصة، وطريقة الدفع والشحن قبل ما نتكلم معاك.
              </p>
              <ul className="ep-aside-list">
                <li>
                  <CircleCheck size={17} />
                  <span>رد خلال نفس يوم العمل من السبت إلى الخميس</span>
                </li>
                <li>
                  <CircleCheck size={17} />
                  <span>ترشيح المنصة والباقة الأنسب لحجم مشروعك</span>
                </li>
                <li>
                  <CircleCheck size={17} />
                  <span>خطة تنفيذ واضحة من 5 لـ 10 أيام حسب الباقة</span>
                </li>
              </ul>
            </aside>

            <div className="ep-form-wrap">
              {sent ? (
                <div className="ep-form-success">
                  <CircleCheck size={36} />
                  <span className="section-kicker lime">BRIEF RECEIVED</span>
                  <h3>وصلنا طلبك بنجاح!</h3>
                  <p>
                    شكرًا يا {name} — فريق CartMakers هيتواصل معاك على{' '}
                    <bdi dir="ltr">{phone}</bdi> لمراجعة تفاصيل مشروع {platform} ({activePackage.label}).
                  </p>
                  <div className="ep-form-success-actions">
                    <button type="button" className="button secondary" onClick={resetForm}>
                      إرسال Brief آخر <ArrowLeft size={16} />
                    </button>
                    <a
                      className="button primary"
                      href={buildWhatsAppFallback()}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      تواصل أسرع على واتساب <MessageCircle size={16} />
                    </a>
                  </div>
                </div>
              ) : (
                <form className="ep-form" onSubmit={handleSubmit} noValidate>
                  <div className="ep-form-head">
                    <div>
                      <span className="ep-form-badge">PROJECT BRIEF</span>
                      <h3>تفاصيل مشروعك</h3>
                    </div>
                    <span className="ep-form-time">دقيقة واحدة</span>
                  </div>

                  <div className="ep-form-row">
                    <label className="ep-field">
                      <span>
                        الاسم <em className="ep-req">مطلوب</em>
                      </span>
                      <input
                        type="text"
                        name="name"
                        required
                        minLength={2}
                        maxLength={100}
                        autoComplete="name"
                        placeholder="الاسم أو اسم البراند"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>

                    <label className="ep-field">
                      <span>
                        رقم الهاتف / واتساب <em className="ep-req">مطلوب</em>
                      </span>
                      <input
                        type="tel"
                        name="phone"
                        required
                        minLength={7}
                        maxLength={40}
                        autoComplete="tel"
                        inputMode="tel"
                        dir="ltr"
                        placeholder="01xxxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </label>
                  </div>

                  <div className="ep-field-group">
                    <span className="ep-group-label">المنصة المفضلة</span>
                    <div className="ep-pill-grid">
                      {PLATFORMS.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          className={platform === item.id ? 'ep-pill active' : 'ep-pill'}
                          onClick={() => setPlatform(item.id)}
                        >
                          <bdi dir="ltr">{item.label}</bdi>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="ep-field-group">
                    <span className="ep-group-label">الباقة الأقرب لمشروعك{serviceLabel ? ` — ${serviceLabel}` : (CATEGORY_NAMES[activePrefix] ? ` — ${CATEGORY_NAMES[activePrefix]}` : '')}</span>
                    <div className="ep-pill-grid">
                      {visiblePackages.map((pkg) => (
                        <button
                          type="button"
                          key={pkg.id}
                          className={pkgId === pkg.id ? 'ep-pill active' : 'ep-pill'}
                          onClick={() => handlePackageSelect(pkg.id)}
                        >
                          <bdi dir="ltr">{pkg.label}</bdi>
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="ep-field">
                    <span>ملاحظات عن المشروع (اختياري)</span>
                    <textarea
                      name="notes"
                      rows={4}
                      maxLength={1200}
                      placeholder="احكيلنا باختصار عن نشاطك، عدد المنتجات تقريبًا، أو أي مشكلة بتواجهها حاليًا..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </label>

                  <div className="form-trap" aria-hidden="true">
                    <label>
                      Website
                      <input
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </label>
                  </div>

                  {error && (
                    <div className="ep-form-error" role="alert">
                      <AlertCircle size={18} />
                      <div>
                        <p>{error}</p>
                        {fallbackHref && (
                          <a
                            className="ep-fallback-link"
                            href={fallbackHref}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            أرسل نفس الـ Brief عبر واتساب الآن <ArrowLeft size={15} />
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                  <button type="submit" className="button primary ep-submit" disabled={busy}>
                    {busy ? 'جاري الإرسال...' : 'أرسل طلب المشروع'} <ArrowLeft size={18} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <ContactFooter />
    </div>
  );
}

/* ============================================================================
   2. BlogIndexPage (/blog and /insights)
   ============================================================================ */

const BLOG_CATEGORIES = ['الكل', 'تجارة إلكترونية', 'WordPress & SEO', 'التحويل والدفع'];

function inferCategory(slug, article) {
  if (article.category && BLOG_CATEGORIES.includes(article.category)) {
    return article.category;
  }
  const text = `${slug} ${article.kicker || ''} ${article.title || ''}`.toLowerCase();
  if (text.includes('checkout') || text.includes('convert') || text.includes('التحويل') || text.includes('الدفع')) {
    return 'التحويل والدفع';
  }
  if (text.includes('wordpress') || text.includes('seo')) {
    return 'WordPress & SEO';
  }
  return 'تجارة إلكترونية';
}

export function BlogIndexPage({ insightArticles = {}, SiteHeader }) {
  const [activeCategory, setActiveCategory] = useState('الكل');

  const articles = useMemo(() => {
    const entries = Array.isArray(insightArticles)
      ? insightArticles.map((a, idx) => [a.slug || `article-${idx}`, a])
      : Object.entries(insightArticles || {});

    const normalized = entries.map(([key, item]) => {
      const slug = item.slug || key;
      const href = item.path || `/insights/${slug}`;
      return {
        slug,
        href,
        title: item.title,
        description: item.description,
        kicker: item.kicker || 'CARTMAKERS INSIGHT',
        intro: item.intro,
        category: inferCategory(slug, item),
        readTime: item.readTime || '4 دقائق قراءة',
      };
    });

    if (!normalized.some((a) => a.category === 'WordPress & SEO')) {
      normalized.push({
        slug: 'wordpress-development-guide',
        href: '/services/wordpress',
        title: 'كيف تبني موقع WordPress سريع وقابل للتشغيل والتوسع؟',
        description:
          'من بنية الصفحات وتجربة الموبايل إلى أساسيات الـ SEO وسهولة التحديث — دليلك العملي قبل اختيار القالب.',
        kicker: 'WORDPRESS & SEO',
        intro: 'WordPress ليس اختصارًا للجودة؛ هو أداة قوية عندما تُبنى بهيكل واضح وقياس حقيقي.',
        category: 'WordPress & SEO',
        readTime: '5 دقائق قراءة',
      });
    }

    return normalized;
  }, [insightArticles]);

  const filtered = useMemo(() => {
    if (activeCategory === 'الكل') return articles;
    return articles.filter((a) => a.category === activeCategory);
  }, [articles, activeCategory]);

  const featured = filtered[0] || null;
  const rest = filtered.slice(1);

  return (
    <div dir="rtl" className="ep-page ep-blog-page">
      {SiteHeader ? <SiteHeader /> : <PageHeader ctaHref="/contact" ctaLabel="ابدأ مشروعك" />}

      <main>
        <section className="ep-hero shell">
          <div className="ep-hero-copy">
            <div className="section-kicker lime">CARTMAKERS INSIGHTS</div>
            <h1>
              أفكار عملية تساعدك
              <br />
              <em>تبيع أوضح.</em>
            </h1>
            <p className="ep-hero-lede">
              مقالات ومراجعات حقيقية عن المتاجر الإلكترونية، WordPress، تجربة الـ Checkout، والقياس — بدون كلام نظري.
            </p>
          </div>

          <div className="ep-filters" role="tablist" aria-label="تصنيف المقالات">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={activeCategory === cat ? 'ep-filter-pill active' : 'ep-filter-pill'}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <section className="section shell ep-blog-content">
          {featured && (
            <a className="ep-featured-card" href={featured.href}>
              <div className="ep-featured-meta">
                <span className="ep-cat-badge">{featured.category}</span>
                <span className="ep-read-time">
                  <BookOpen size={14} /> {featured.readTime}
                </span>
              </div>
              <div className="ep-featured-body">
                <span className="ep-kicker-mono" dir="ltr">
                  {featured.kicker}
                </span>
                <h2>{featured.title}</h2>
                <p>{featured.description}</p>
              </div>
              <span className="ep-card-link">
                اقرأ المقال كاملًا <ArrowLeft size={17} />
              </span>
            </a>
          )}

          {rest.length > 0 && (
            <div className="ep-blog-grid">
              {rest.map((article) => (
                <a className="ep-card ep-blog-card" href={article.href} key={article.slug}>
                  <div className="ep-card-top">
                    <span className="ep-cat-badge">{article.category}</span>
                    <span className="ep-read-time">{article.readTime}</span>
                  </div>
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <span className="ep-card-link">
                    اقرأ المزيد <ArrowLeft size={16} />
                  </span>
                </a>
              ))}
            </div>
          )}

          {filtered.length === 0 && (
            <div className="ep-empty-state">
              <p>لا توجد مقالات في هذا التصنيف حاليًا.</p>
              <button type="button" className="button secondary" onClick={() => setActiveCategory('الكل')}>
                عرض كل المقالات
              </button>
            </div>
          )}
        </section>
      </main>

      <ContactFooter />
    </div>
  );
}

/* ============================================================================
   3. PrivacyAndPoliciesPage (/privacy-policy and /policies)
   ============================================================================ */

const PRIVACY_SECTIONS = [
  {
    num: 'P1',
    title: 'البيانات التي نجمعها',
    body: 'نجمع فقط البيانات التي ترسلها طوعًا عبر نموذج التواصل أو الـ Brief: الاسم، رقم الهاتف/واتساب، البريد الإلكتروني، والمنصة أو تفاصيل المشروع المطلوب لمساعدتك في التقييم والتواصل.',
  },
  {
    num: 'P2',
    title: 'ملفات تعريف الارتباط وأدوات القياس (Cookies & GA4)',
    body: 'نستخدم أدوات قياس مثل Google Analytics (GA4) وMeta Pixel لفهم أداء الصفحات ومصادر الزيارات وتحسين تجربة المستخدم، دون تتبع بيانات دفع حساسة. يُحمَّل Meta Pixel بعد تحميل الصفحة حتى لا يؤثر على تجربتك.',
  },
  {
    num: 'P3',
    title: 'عدم بيع أو مشاركة البيانات',
    body: 'لا تبيع CartMakers بيانات العملاء أو تشاركها مع أي طرف ثالث لأغراض تسويقية أو إعلانية. تُستخدم بياناتك حصريًا للتواصل بخصوص مشروعك أو تنفيذ النطاق المتفق عليه.',
  },
  {
    num: 'P4',
    title: 'ملكية العميل الكاملة للبيانات',
    body: 'بيانات نشاطك، قاعدة عملائك، الدومين، حسابات الاستضافة، والمحتوى الخاص بك تظل ملكًا خالصًا لك في جميع الأوقات، ولا نحتفظ بأي حق حصري عليها بعد التسليم.',
  },
  {
    num: 'P5',
    title: 'إشعارات نماذج التواصل عبر Telegram',
    body: 'عند إرسال نموذج التواصل أو الـ Brief، تصل البيانات التي كتبتها (الاسم، رقم الهاتف، المنصة، والباقة المختارة) كإشعار إلى قناة Telegram خاصة بفريق CartMakers ليتمكن الفريق من الرد عليك بسرعة. لا نرسل أي بيانات أخرى إلى Telegram.',
  },
];

const COMMERCIAL_CLAUSES = [
  ['01', 'طبيعة الاتفاق', 'هذه الصفحة توضح الإطار التجاري العام للتعامل مع CartMakers. يبدأ أي مشروع بعد الاتفاق على العرض والنطاق كتابةً، وسداد الدفعة الأولى، وتأكيد جاهزية الطرفين. عند وجود عرض أو عقد خاص بالمشروع، تكون تفاصيله الخاصة هي المرجع الأول.'],
  ['02', 'النطاق والسعر', 'كل باقة تشمل العناصر الموضحة في صفحة الباقات أو العرض المرسل للعميل. أي صفحات أو منتجات أو تكاملات أو محتوى أو خدمات إضافية خارج النطاق يتم تقييمها وتسعيرها منفصلًا قبل التنفيذ. الأسعار المعروضة تبدأ من الأسعار المعلنة، والسعر النهائي يتحدد بعد تثبيت النطاق.'],
  ['03', 'الدفع والـ Deposit', 'يتم سداد 50% من قيمة المشروع مقدمًا لتأكيد الحجز وبدء التنفيذ، وتُسدَّد نسبة الـ50% المتبقية قبل الإطلاق النهائي أو تسليم الملفات وبيانات الوصول، حسب طبيعة المشروع. لا يبدأ التنفيذ أو حجز موعد الإطلاق قبل تأكيد الدفعة الأولى. أي رسوم منصات أو دومين أو استضافة أو تطبيقات أو دفع إلكتروني أو شحن أو خدمات طرف ثالث تكون على العميل ما لم يُذكر غير ذلك كتابةً.'],
  ['04', 'التعديلات والموافقات', 'يشمل التنفيذ عددًا معقولًا من جولات التعديل داخل النطاق المتفق عليه. التعديل يعني تحسينًا على الاتجاه المعتمد، وليس تغيير الفكرة أو إعادة بناء المشروع من الصفر. تغيير النطاق أو الاتجاه بعد الاعتماد قد يضيف تكلفة ووقتًا. موافقة العميل على التصميم أو المحتوى أو النسخة تعني اعتمادها للانتقال للخطوة التالية.'],
  ['05', 'مسؤوليات العميل والمدة', 'يلتزم العميل بتوفير المحتوى، الصور، بيانات المنتجات، صلاحيات الدخول، الاعتمادات، والملاحظات في الوقت المتفق عليه. أي تأخير في المواد أو الردود أو الموافقات قد يغيّر موعد التسليم، ولا يُعد تأخير CartMakers. المواعيد تقديرية ما لم يتم تثبيتها كتابةً مع اعتماد كل متطلبات المشروع.'],
  ['06', 'التسليم والإطلاق', 'يتم التسليم بعد استلام المستحقات النهائية واعتماد النسخة النهائية. يراجع العميل الموقع أو المتجر قبل الإطلاق ويبلغ عن أي ملاحظات داخل النطاق. بعد الإطلاق، أي تطوير أو محتوى أو إدارة أو صيانة مستمرة يحتاج إلى اتفاق أو عرض منفصل.'],
  ['07', 'الإلغاء والتأجيل', 'الدفعة المقدمة مرتبطة بحجز وقت الفريق وبدء العمل، لذلك لا تُسترد بعد بدء التنفيذ، إلا إذا تم الاتفاق كتابةً على غير ذلك أو تعذر على CartMakers تنفيذ المشروع. إذا طلب العميل التأجيل، يتم تحديد موعد جديد حسب توافر الفريق، وقد تُعاد جدولة المشروع أو تُراجع التكلفة إذا طال التأجيل أو تغير النطاق.'],
  ['08', 'الملكية وحقوق الاستخدام', 'تظل ملفات العمل والمواد التي تنتجها CartMakers ضمن المشروع حتى سداد كامل المستحقات. بعد السداد الكامل، يحصل العميل على حق استخدام النسخة النهائية المتفق عليها. تظل الأدوات أو القوالب أو الأكواد العامة أو التراخيص المملوكة لأطراف أخرى خاضعة لشروط أصحابها. مواد العميل وشعاره وبياناته تظل ملكًا للعميل.'],
  ['09', 'الطرف الثالث والأداء', 'CartMakers لا تتحكم في تغييرات أو أعطال أو سياسات WordPress أو WooCommerce أو مزودي الدفع والشحن والاستضافة. نساعد في الإعداد ضمن النطاق، لكن رسوم وقرارات ومشكلات الطرف الثالث لا تُعد ضمانًا على CartMakers. لا نضمن رقم مبيعات أو ROAS؛ نضمن وضوح النطاق والتنفيذ والقياس المتفق عليه.'],
  ['10', 'السرية والبيانات', 'نتعامل مع بيانات المشروع وبيانات الدخول والمعلومات التجارية بسرية معقولة، ولا نشاركها خارج فريق التنفيذ أو الأطراف اللازمة للمشروع إلا بموافقة أو لالتزام قانوني. يلتزم العميل بعدم إرسال بيانات دفع حساسة أو كلمات مرور عبر المحادثات، واستخدام قنوات آمنة عند الحاجة.'],
  ['11', 'التواصل وحل الخلافات', 'تُعتمد القرارات من الشخص المسؤول الذي يحدده العميل، وتُعتبر الموافقات المرسلة عبر القناة المتفق عليها جزءًا من سجل المشروع. نبدأ أي خلاف بمحاولة توضيح النطاق والجدول والمستحقات وديًا وبشكل مكتوب قبل اتخاذ أي إجراء آخر.'],
];

export function PrivacyAndPoliciesPage({ SiteHeader }) {
  return (
    <div dir="rtl" className="ep-page ep-policy-page">
      {SiteHeader ? <SiteHeader /> : <PageHeader ctaHref="/contact" ctaLabel="تواصل قبل البداية" />}

      <main>
        <section className="ep-hero shell">
          <div className="ep-hero-copy">
            <div className="section-kicker lime">CLARITY &amp; DATA PROTECTION</div>
            <h1>
              السياسات والخصوصية
              <br />
              <em>قبل ما نبدأ.</em>
            </h1>
            <p className="ep-hero-lede">
              وضوح كامل في حماية بياناتك وفي بنود الاتفاق التجاري الـ 11 — عشان كل طرف يبقى عارف حقه ومسؤوليته من غير مفاجآت.
            </p>
            <div className="ep-hero-badges">
              <span>
                <ShieldCheck size={16} /> لا نبيع بياناتك لأي طرف ثالث
              </span>
              <span>
                <CircleCheck size={16} /> الدفعة الأولى: 50% لتأكيد الحجز وبدء التنفيذ
              </span>
            </div>
            <div className="ep-anchor-pills">
              <a href="#privacy-section" className="ep-filter-pill active">
                سياسة الخصوصية وحماية البيانات
              </a>
              <a href="#commercial-clauses" className="ep-filter-pill">
                بنود الاتفاق التجاري (11 بند)
              </a>
            </div>
          </div>
        </section>

        <section className="section shell ep-summary-box">
          <div className="section-kicker lime">QUICK SUMMARY</div>
          <h2>
            ملخص سريع:
            <br />
            <em>نتفق على إيه قبل البداية؟</em>
          </h2>
          <div className="ep-summary-grid">
            <div className="ep-summary-item">
              <b>أنت تلتزم بـ</b>
              <p>توفير المحتوى، صلاحيات الدخول، الردود، الموافقات، وسداد المستحقات في مواعيدها.</p>
            </div>
            <div className="ep-summary-item">
              <b>إحنا نلتزم بـ</b>
              <p>نطاق واضح، تواصل منظم، حماية سرية بياناتك، وتسليم النسخة النهائية بالكامل.</p>
            </div>
            <div className="ep-summary-item">
              <b>القاعدة المالية</b>
              <p>50% عند البداية لتأكيد الحجز، و50% قبل الإطلاق أو التسليم النهائي.</p>
            </div>
          </div>
        </section>

        <section className="section shell ep-policy-block" id="privacy-section">
          <div className="section-head">
            <div>
              <div className="section-kicker">PRIVACY POLICY</div>
              <h2>
                سياسة الخصوصية
                <br />
                <em>وحماية البيانات.</em>
              </h2>
            </div>
            <p>نتعامل مع بياناتك بأقل قدر ممكن من الجمع وأعلى قدر من الشفافية والملكية الكاملة لك.</p>
          </div>
          <div className="ep-privacy-grid">
            {PRIVACY_SECTIONS.map((item) => (
              <article className="ep-card ep-clause-card" key={item.num}>
                <span className="ep-clause-num" dir="ltr">
                  {item.num}
                </span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section shell ep-policy-block" id="commercial-clauses">
          <div className="section-head">
            <div>
              <div className="section-kicker">COMMERCIAL AGREEMENT</div>
              <h2>
                البنود الـ 11
                <br />
                <em>للتعاقد والتنفيذ.</em>
              </h2>
            </div>
            <p>اقرأ البنود التالية قبل اعتماد العرض، واسألنا عن أي نقطة غير واضحة قبل سداد الدفعة الأولى.</p>
          </div>
          <div className="ep-clauses-list">
            {COMMERCIAL_CLAUSES.map(([num, title, body]) => (
              <article className="ep-clause-row" key={num}>
                <span className="ep-clause-num" dir="ltr">
                  {num}
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="ep-policy-cta">
            <a className="button primary" href="/contact">
              اطلب مكالمة قبل البداية <ArrowLeft size={18} />
            </a>
            <a className="under-link" href="/">
              ارجع للرئيسية <ArrowLeft size={16} />
            </a>
          </div>
          <p className="ep-disclaimer">
            هذه الصفحة توضيح تجاري وسياسة خصوصية عامة وليست بديلًا عن مراجعة قانونية. يتم تثبيت تفاصيل كل مشروع في العرض أو الاتفاق المكتوب قبل التنفيذ.
          </p>
        </section>
      </main>

      <ContactFooter />
    </div>
  );
}

/* ============================================================================
   4. AboutUsPage (/about)
   ============================================================================ */

const CORE_PILLARS = [
  {
    Icon: Zap,
    title: 'تجربة موبايل مريحة',
    subtitle: 'Mobile-First Design',
    body: 'نرتب الصفحات والصور والأزرار عشان التصفح من الموبايل يبقى مريح وواضح، لأن أغلب عملائك بييجي من تليفونه.',
  },
  {
    Icon: TrendingUp,
    title: 'التحويل والقياس',
    subtitle: 'Conversion & Tracking',
    body: 'نرتب صفحة المنتج والـ Checkout والـ WhatsApp CTA مع ربط GA4 وMeta Pixel عشان تعرف كل طلب جاي منين.',
  },
  {
    Icon: Lock,
    title: 'الملكية الكاملة',
    subtitle: '100% Ownership',
    body: 'الدومين، الاستضافة، الأكواد، وقاعدة بيانات عملائك ملكك بالكامل. مفيش احتكار ولا اشتراكات خفية تقيدك.',
  },
  {
    Icon: Headphones,
    title: 'الدعم والتشغيل',
    subtitle: 'Real Post-Launch Support',
    body: 'تسليم منظم، فيديوهات تدريب لفريقك، ودعم حقيقي بعد الإطلاق عشان النظام يفضل شغال مع نمو مبيعاتك.',
  },
];

export function AboutUsPage({ SiteHeader }) {
  return (
    <div dir="rtl" className="ep-page ep-about-page">
      {SiteHeader ? <SiteHeader /> : <PageHeader ctaHref="/contact" ctaLabel="ابدأ مشروعك" />}

      <main>
        <section className="ep-hero shell">
          <div className="ep-hero-copy">
            <div className="section-kicker lime">ABOUT CARTMAKERS</div>
            <h1>
              ليه بنبني مواقع ومتاجر
              <br />
              <em>تشتغل وتبيع فعلًا مش مجرد شكل؟</em>
            </h1>
            <p className="ep-hero-lede">
              لأن الموقع الجميل اللي مبيبيعش أو بيضيع فيه العميل عند الطلب هو تكلفة، مش استثمار. في{' '}
              <bdi dir="ltr">CartMakers</bdi> بنبدأ من رحلة العميل في السوق المصري، وبعدها نلبّسها هوية تليق ببراندك.
            </p>
            <div className="ep-hero-badges">
              <span>
                <Sparkles size={16} /> متخصصون في السوق المصري
              </span>
              <span>
                <Check size={16} /> <bdi dir="ltr">CartMakers · Cart Makers · كارت ميكرز</bdi>
              </span>
            </div>
            <div className="ep-about-ctas">
              <a className="button primary" href="/contact">
                ابدأ مشروعك معانا <ArrowLeft size={18} />
              </a>
              <a className="button secondary" href="/portfolio">
                استكشف النماذج المرجعية <ArrowLeft size={17} />
              </a>
            </div>
          </div>
        </section>

        <section className="section shell ep-story-section">
          <div className="ep-story-grid">
            <div>
              <div className="section-kicker">قصتنا وطريقتنا</div>
              <h2>
                مبنيين للسوق المصري —
                <br />
                <em>أنظمة مبنية على تشغيل حقيقي.</em>
              </h2>
            </div>
            <div className="ep-story-copy">
              <p>
                بدأنا في السوق المصري وفهمنا تحدياته الواقعية: عميل بيتصفح من الموبايل، بيطلب عبر السوشيال أو واتساب،
                بيحتاج وضوح في السعر والشحن والـ <bdi dir="ltr">COD</bdi>، وفريق تشغيل محتاج لوحة تحكم سهلة من غير تعقيد تقني.
              </p>
              <p>
                تركيزنا الأساسي على <strong><bdi dir="ltr">WordPress</bdi> و<bdi dir="ltr">WooCommerce</bdi></strong> لتجهيز مواقع شركات ومتاجر سريعة ومملوكة بالكامل لك — مربوطة بـ <bdi dir="ltr">Paymob</bdi> و<bdi dir="ltr">InstaPay</bdi> وبوسطة داخل مصر، ومع جاهزية كاملة للعملاء اللي بيستهدفوا السوق السعودي أو الدولي (تعدد اللغات والعملات وبوابات الدفع الدولية).
              </p>
            </div>
          </div>
        </section>

        <section className="section dark ep-pillars-section">
          <div className="shell">
            <div className="section-head">
              <div>
                <div className="section-kicker lime">OUR 4 CORE PILLARS</div>
                <h2>
                  أربع ركائز في
                  <br />
                  <em>كل مشروع نبنيه.</em>
                </h2>
              </div>
              <p>مش مجرد وعود تسويقية — دي المعايير اللي بنسلّم بيها كل موقع ومتجر.</p>
            </div>

            <div className="ep-pillars-grid">
              {CORE_PILLARS.map(({ Icon, title, subtitle, body }) => (
                <article className="ep-pillar-card" key={title}>
                  <div className="ep-pillar-icon">
                    <Icon size={22} />
                  </div>
                  <span className="ep-kicker-mono" dir="ltr">
                    {subtitle}
                  </span>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section shell ep-identity-section">
          <div className="section-head">
            <div>
              <div className="section-kicker">COMPANY IDENTITY</div>
              <h2>
                هوية الشركة
                <br />
                <em>وبيانات التواصل الرسمية.</em>
              </h2>
            </div>
            <p>بيانات تعريفية أساسية لشفافية التعامل التجاري في السوق المصري.</p>
          </div>
          <div className="ep-identity-grid">
            <article className="ep-identity-card">
              <span className="ep-kicker-mono" dir="ltr">LOCATION &amp; SERVICE AREA</span>
              <h3>المقر ونطاق الخدمة</h3>
              <p>{SITE_CONFIG.location}</p>
            </article>
            <article className="ep-identity-card">
              <span className="ep-kicker-mono" dir="ltr">DIRECT CONTACT</span>
              <h3>التواصل المباشر</h3>
              <p>متاحون للرد والاستشارات عبر واتساب والبريد الرسمي من السبت للخميس.</p>
            </article>
          </div>
        </section>

        <section className="section shell ep-partner-section">
          <div className="ep-partner-card">
            <div className="ep-partner-logo">
              <img src="/assets/qumra-logo-color.webp" alt="قُمرة" width="246" height="100" loading="lazy" decoding="async" />
            </div>
            <div>
              <div className="section-kicker">PARTNER</div>
              <h2>
                شريك <em>قُمرة</em>.
              </h2>
              <p>
                إحنا شريك <bdi dir="ltr">قُمرة</bdi> — منصة مصرية لبناء المتاجر الإلكترونية باشتراك شهري بالجنيه المصري ومن غير
                عمولة على المبيعات. بنصمم المتجر ونطوره ونشغله معاك: الشكل والمحتوى، ربط الدفع والشحن، والمتابعة بعد الإطلاق.
              </p>
              <p className="ep-partner-note">قُمرة منصة مستقلة والاشتراك بيتدفع لها مباشرة.</p>
              <a className="under-link" href="https://qumra.cloud/" target="_blank" rel="noreferrer">
                اعرف قُمرة <ArrowLeft size={16} />
              </a>
            </div>
          </div>
        </section>

        {SITE_CONFIG.founder?.name ? (
          <section className="section shell ep-founder-section">
            <div className="section-head">
              <div>
                <div className="section-kicker">FOUNDER</div>
                <h2>
                  المؤسس والمسؤول
                  <br />
                  <em>عن التنفيذ.</em>
                </h2>
              </div>
              <p>بيانات المؤسس تظهر هنا فقط عند إضافة الاسم الحقيقي والصورة في إعدادات الموقع.</p>
            </div>
            <article className="ep-identity-card">
              {SITE_CONFIG.founder.photo ? (
                <img src={SITE_CONFIG.founder.photo} alt={SITE_CONFIG.founder.name} width="160" height="160" loading="lazy" />
              ) : null}
              <h3>{SITE_CONFIG.founder.name}</h3>
              {SITE_CONFIG.founder.title ? <span className="ep-kicker-mono">{SITE_CONFIG.founder.title}</span> : null}
              {SITE_CONFIG.founder.bio ? <p>{SITE_CONFIG.founder.bio}</p> : null}
            </article>
          </section>
        ) : null}

        <section className="section shell ep-about-bottom-cta">
          <div className="ep-cta-banner">
            <div>
              <div className="section-kicker lime"><bdi dir="ltr">READY TO BUILD?</bdi></div>
              <h2>
                جاهز تبني موقع أو متجر
                <br />
                <em>يشتغل معاك من أول يوم؟</em>
              </h2>
              <p>شوف النماذج المرجعية أو ابعتلنا الـ Brief ونرتب معاك الخطوة الجاية.</p>
            </div>
            <div className="ep-about-ctas">
              <a className="button primary" href="/contact">
                تواصل معانا الآن <ArrowLeft size={18} />
              </a>
              <a className="button secondary" href="/portfolio">
                شوف النماذج <ArrowLeft size={17} />
              </a>
            </div>
          </div>
        </section>
      </main>

      <ContactFooter />
    </div>
  );
}
