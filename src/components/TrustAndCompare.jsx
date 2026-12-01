import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Gauge,
  KeyRound,
  LifeBuoy,
  Rocket,
  ShieldCheck,
} from 'lucide-react';

const SPRINT_PHASES = [
  {
    step: '01',
    title: 'اليوم 1–2: الهيكل والتصميم',
    desc: 'تحديد الصفحات الأساسية، ترتيب رحلة العميل، وتجهيز واجهة عربية RTL واضحة وسريعة على الموبايل.',
  },
  {
    step: '02',
    title: 'اليوم 3–5: البناء والدفع والشحن',
    desc: 'تنفيذ الموقع على WordPress، ربط الدومين والاستضافة، وتجهيز نماذج الطلبات أو بوابات الدفع والشحن حسب النطاق.',
  },
  {
    step: '03',
    title: 'اليوم 6–7: الاختبار والإطلاق',
    desc: 'اختبار سرعة الموبايل، مراجعة التتبع والـ SEO الأساسي، تسليم لوحة التحكم بالتدريب، والإطلاق الرسمي.',
  },
];

const GUARANTEES = [
  {
    id: 'speed',
    Icon: Gauge,
    eyebrow: 'MOBILE PERFORMANCE',
    title: 'سرعة موبايل +90',
    desc: (
      <>
        تحسين أداء حقيقي على الموبايل (<bdi dir="ltr">Core Web Vitals</bdi>).
      </>
    ),
  },
  {
    id: 'ownership',
    Icon: KeyRound,
    eyebrow: 'FULL OWNERSHIP',
    title: 'ملكية كاملة 100%',
    desc: 'الدومين، الاستضافة، ولوحة التحكم باسمك من أول يوم.',
  },
  {
    id: 'support',
    Icon: LifeBuoy,
    eyebrow: 'POST-LAUNCH CARE',
    title: 'دعم وتدريب بعد التسليم',
    desc: 'فيديوهات شرح + دعم فني لضمان استقرار التشغيل.',
  },
];

const MARKETS = [
  { code: 'EGP', label: 'مصر', flagLabel: 'EGP مصر' },
  { code: 'SAR', label: 'السعودية', flagLabel: 'SAR السعودية' },
  { code: 'AED', label: 'الإمارات', flagLabel: 'AED الإمارات' },
];

const PACKAGES = [
  {
    id: 'wp-5000',
    name: 'Starter Website',
    tagline: 'بداية احترافية لنشاطك',
    featured: false,
    prices: {
      EGP: '5,000 EGP',
      SAR: '650 SAR',
      AED: '650 AED',
    },
  },
  {
    id: 'wp-7000',
    name: 'Business Website',
    tagline: 'موقع متكامل لنشاطك',
    featured: true,
    prices: {
      EGP: '7,000 EGP',
      SAR: '900 SAR',
      AED: '900 AED',
    },
  },
  {
    id: 'wp-10000',
    name: 'Premium Website',
    tagline: 'منصة قابلة للتوسع',
    featured: false,
    prices: {
      EGP: '10,000 EGP',
      SAR: '1,300 SAR',
      AED: '1,300 AED',
    },
  },
];

const COMPARISON_ROWS = [
  {
    label: 'عدد الصفحات',
    values: {
      'wp-5000': 'حتى 5 صفحات أساسية',
      'wp-7000': 'حتى 8 صفحات احترافية',
      'wp-10000': 'حتى 12 صفحة مخصصة',
    },
  },
  {
    label: 'تصميم مخصص و RTL',
    values: {
      'wp-5000': 'تصميم Responsive متوافق',
      'wp-7000': 'خدمات + Portfolio + آراء عملاء',
      'wp-10000': 'Landing Pages و CPTs مخصصة',
    },
  },
  {
    label: 'بوابات الدفع والشحن',
    values: {
      'wp-5000': 'WhatsApp مباشر + نموذج تواصل',
      'wp-7000': 'نماذج طلبات وعروض أسعار',
      'wp-10000': 'نماذج متقدمة وجاهزية ربط',
    },
  },
  {
    label: 'تتبع GA4 & Meta Pixel',
    values: {
      'wp-5000': 'SEO أساسي وSitemap',
      'wp-7000': 'Search Console + Analytics',
      'wp-10000': 'تتبع أحداث متقدم (Events)',
    },
  },
  {
    label: 'الحماية والنسخ الاحتياطي',
    values: {
      'wp-5000': 'Hostinger + دومين وSSL سنة',
      'wp-7000': 'حماية ونسخ احتياطي يومي',
      'wp-10000': 'حماية وأداء ونسخ متقدم',
    },
  },
  {
    label: 'التدريب والدعم',
    values: {
      'wp-5000': 'تسليم وتدريب لوحة التحكم',
      'wp-7000': 'تدريب + فيديو إدارة المحتوى',
      'wp-10000': 'تدريب شامل + فيديوهات إرشادية',
    },
  },
];

export function LaunchSprintAndGuarantees() {
  return (
    <div className="tc-trust-block" dir="rtl">
      <div className="tc-sprint-section">
        <div className="tc-sprint-head">
          <div>
            <div className="section-kicker">
              <Calendar size={13} aria-hidden="true" /> <bdi dir="ltr">7-DAY LAUNCH SPRINT</bdi>
            </div>
            <h3>خطة إطلاق في 7 أيام</h3>
          </div>
          <p>
            جدول تنفيذ واضح من أول يوم: تعرف متى يكتمل التصميم، متى يُبنى الموقع، ومتى تصبح جاهزًا للإطلاق.
          </p>
        </div>

        <div className="tc-sprint-grid">
          {SPRINT_PHASES.map((phase) => (
            <article className="tc-sprint-card" key={phase.step}>
              <div className="tc-sprint-step">
                <span>{phase.step}</span>
                <Rocket size={16} aria-hidden="true" />
              </div>
              <h4>{phase.title}</h4>
              <p>{phase.desc}</p>
            </article>
          ))}
        </div>
      </div>

      <div className="tc-guarantees-section">
        <div className="tc-guarantees-head">
          <div className="section-kicker">
            <ShieldCheck size={13} aria-hidden="true" /> CONCRETE GUARANTEES
          </div>
          <h3>ضمانات واضحة قبل ما تبدأ</h3>
        </div>

        <div className="tc-guarantees">
          {GUARANTEES.map(({ id, Icon, eyebrow, title, desc }) => (
            <article className="tc-guarantee-card" key={id}>
              <span className="tc-guarantee-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <div>
                <div className="section-kicker">{eyebrow}</div>
                <h4>{title}</h4>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PackageComparisonMatrix({ selectedSite, onSelectSite }) {
  const [currency, setCurrency] = useState('EGP');
  const [mobileTier, setMobileTier] = useState(selectedSite || 'wp-7000');

  const handleSelect = (event, packageId) => {
    onSelectSite?.(packageId);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      event.preventDefault();
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const activeMobilePkg = PACKAGES.find((p) => p.id === mobileTier) || PACKAGES[1];
  const isMobileSelected = selectedSite === activeMobilePkg.id;

  return (
    <div className="tc-compare-section" dir="rtl">
      <div className="tc-compare-header">
        <div>
          <div className="section-kicker lime"><bdi dir="ltr">COMPARE PACKAGES</bdi></div>
          <h3>مقارنة سريعة بين الباقات</h3>
          <p className="tc-compare-sub">
            الأسعار المعروضة <strong>تبدأ من</strong> (<bdi dir="ltr">Starting Prices</bdi>) وتُثبَّت بعد مراجعة النطاق في المكالمة.
          </p>
        </div>

        <div className="tc-currency-toggle" role="group" aria-label="اختر عملة السوق">
          {MARKETS.map((market) => {
            const isActive = currency === market.code;
            return (
              <button
                key={market.code}
                type="button"
                className={isActive ? 'tc-currency-btn active' : 'tc-currency-btn'}
                aria-pressed={isActive}
                onClick={() => setCurrency(market.code)}
              >
                {market.flagLabel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="tc-compare-wrap">
        <table className="tc-compare-table">
          <thead>
            <tr>
              <th scope="col" className="tc-compare-feature-col">
                الميزة / النطاق
              </th>
              {PACKAGES.map((pkg) => {
                const isSelected = selectedSite === pkg.id;
                return (
                  <th
                    key={pkg.id}
                    scope="col"
                    className={[
                      'tc-compare-pkg-col',
                      pkg.featured ? 'featured' : '',
                      isSelected ? 'selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <div className="tc-compare-pkg-head">
                      {pkg.featured && <span className="tc-compare-badge">الأكثر طلبًا</span>}
                      <strong>{pkg.name}</strong>
                      <small>{pkg.tagline}</small>
                      <div className="tc-compare-price">
                        <span>تبدأ من</span>
                        <b>{pkg.prices[currency]}</b>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.label}>
                <th scope="row" className="tc-compare-row-label">
                  {row.label}
                </th>
                {PACKAGES.map((pkg) => {
                  const isSelected = selectedSite === pkg.id;
                  return (
                    <td
                      key={pkg.id}
                      className={[
                        pkg.featured ? 'featured' : '',
                        isSelected ? 'selected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      <span className="tc-compare-cell">
                        <Check size={14} aria-hidden="true" />
                        <span>{row.values[pkg.id]}</span>
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th scope="row" className="tc-compare-row-label">
                الخطوة التالية
              </th>
              {PACKAGES.map((pkg) => {
                const isSelected = selectedSite === pkg.id;
                return (
                  <td
                    key={pkg.id}
                    className={[
                      pkg.featured ? 'featured' : '',
                      isSelected ? 'selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <a
                      href="/#contact"
                      className={isSelected ? 'tc-compare-cta selected' : 'tc-compare-cta'}
                      onClick={(e) => handleSelect(e, pkg.id)}
                    >
                      {isSelected ? (
                        <>
                          <Check size={15} aria-hidden="true" /> الباقة المختارة
                        </>
                      ) : (
                        <>
                          اختر {pkg.name.replace(' Website', '')}{' '}
                          <ArrowLeft size={15} aria-hidden="true" />
                        </>
                      )}
                    </a>
                  </td>
                );
              })}
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="tc-mobile-tiers">
        <div className="tc-mobile-tier-tabs" role="tablist" aria-label="اختر الباقة للمقارنة">
          {PACKAGES.map((pkg) => {
            const isActive = activeMobilePkg.id === pkg.id;
            return (
              <button
                key={pkg.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={isActive ? 'tc-mobile-tier-tab active' : 'tc-mobile-tier-tab'}
                onClick={() => setMobileTier(pkg.id)}
              >
                <span>{pkg.name.replace(' Website', '')}</span>
                {pkg.featured && <em>الأكثر طلبًا</em>}
              </button>
            );
          })}
        </div>

        <article className={activeMobilePkg.featured ? 'tc-mobile-tier-card featured' : 'tc-mobile-tier-card'}>
          <div className="tc-mobile-tier-head">
            <div>
              <strong>{activeMobilePkg.name}</strong>
              <small>{activeMobilePkg.tagline}</small>
            </div>
            <div className="tc-compare-price">
              <span>تبدأ من</span>
              <b dir="ltr">{activeMobilePkg.prices[currency]}</b>
            </div>
          </div>

          <ul className="tc-mobile-tier-rows">
            {COMPARISON_ROWS.map((row) => (
              <li key={row.label}>
                <span className="tc-mobile-row-key">{row.label}</span>
                <span className="tc-mobile-row-val">
                  <Check size={14} aria-hidden="true" />
                  <span>{row.values[activeMobilePkg.id]}</span>
                </span>
              </li>
            ))}
          </ul>

          <a
            href="/#contact"
            className={isMobileSelected ? 'tc-compare-cta selected' : 'tc-compare-cta'}
            onClick={(e) => handleSelect(e, activeMobilePkg.id)}
          >
            {isMobileSelected ? (
              <>
                <Check size={15} aria-hidden="true" /> الباقة المختارة
              </>
            ) : (
              <>
                اختر {activeMobilePkg.name.replace(' Website', '')}{' '}
                <ArrowLeft size={15} aria-hidden="true" />
              </>
            )}
          </a>
        </article>
      </div>
    </div>
  );
}
