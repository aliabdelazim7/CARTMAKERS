import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Globe,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';

const PLATFORM_FILTERS = [
  { id: 'all', label: 'كل المنصات' },
  { id: 'stores', label: 'متاجر إلكترونية' },
  { id: 'gcc', label: 'منصات الخليج' },
  { id: 'ops', label: 'الدفع والشحن' },
];

const PLATFORMS = [
  {
    id: 'wordpress',
    category: 'all',
    nameEn: 'WordPress',
    nameAr: null,
    subtitle: 'مواقع شركات ومنصات محتوى',
    badge: 'الأكثر مرونة',
    market: 'مصر والخليج',
    icon: Globe,
    detail:
      'نبني مواقع شركات سريعة ومتوافقة مع SEO بلوحة تحكم سهلة، ملكية كاملة للكود والدومين، وأداء +90 على الموبايل.',
    specs: ['سرعة موبايل +90', 'SEO تقني جاهز', 'ملكية 100%'],
  },
  {
    id: 'woocommerce',
    category: 'stores',
    nameEn: 'WooCommerce',
    nameAr: null,
    subtitle: 'متاجر مملوكة بالكامل',
    badge: 'بدون عمولة مبيعات',
    market: 'مصر والخليج',
    icon: ShoppingBag,
    detail:
      'متجر متكامل بدون رسوم شهرية للمنصة أو عمولة على الطلبات، مع تخصيص كامل لتجربة الشراء والربط مع بوابات الدفع والشحن.',
    specs: ['0% عمولة مبيعات', 'تخصيص كامل للـ Checkout', 'ربط ERP ومخزون'],
  },
  {
    id: 'shopify',
    category: 'stores',
    nameEn: 'Shopify',
    nameAr: null,
    subtitle: 'متاجر سريعة للتوسع',
    badge: 'توسع سريع',
    market: 'محلي وعالمي',
    icon: Zap,
    detail:
      'إطلاق سريع للبراندات الطموحة مع ثيمات مخصصة RTL، تحسين معدل التحويل (CRO)، وربط مباشر مع إعلانات Meta وTikTok.',
    specs: ['ثيمات RTL مخصصة', 'إطلاق سريع', 'جاهز للتوسع الدولي'],
  },
  {
    id: 'salla',
    category: 'gcc',
    nameEn: 'Salla',
    nameAr: 'سلة',
    subtitle: 'تخصيص متاجر السعودية',
    badge: 'السعودية',
    market: 'السوق السعودي',
    icon: Store,
    detail:
      'تصميم واجهات مخصصة لمتاجر سلة تعكس هوية البراند وتفعل بوابات الدفع المحلية مثل مدى وApple Pay وتقسيط Tabby وTamara.',
    specs: ['تخصيص CSS & ثيمات', 'مدى وApple Pay', 'توافق ضريبي وفوترة'],
  },
  {
    id: 'zid',
    category: 'gcc',
    nameEn: 'Zid',
    nameAr: 'زد',
    subtitle: 'تجهيز وربط متاجر الخليج',
    badge: 'الخليج',
    market: 'السعودية والإمارات',
    icon: Layers,
    detail:
      'إعداد وتخصيص متاجر زد بالكامل مع تنظيم التصنيفات، ربط شركات الشحن الخليجية (SMSA وAramex)، وتهيئة رحلة العميل لرفع المبيعات.',
    specs: ['هيكلة احترافية للمتجر', 'ربط SMSA وAramex', 'تجربة شراء عربية'],
  },
  {
    id: 'payments-shipping',
    category: 'ops',
    nameEn: 'Paymob · Tabby · Bosta',
    nameAr: null,
    subtitle: 'دفع إلكتروني وتقسيط وشحن',
    badge: 'تشغيل متكامل',
    market: 'مصر والسعودية والإمارات',
    icon: CreditCard,
    detail:
      'ربط فعلي ومختبر لبوابات الدفع والتقسيط والشحن: Paymob وInstaPay وMada وTabby وTamara مع بوليصات شحن تلقائية عبر Bosta وAramex.',
    specs: ['دفع أونلاين وتقسيط', 'بوليصات شحن تلقائية', 'تتبع GA4 & Meta Pixel'],
  },
];

const ECOSYSTEM_MARQUEE = [
  'WordPress',
  'WooCommerce',
  'Shopify',
  'Salla',
  'Zid',
  'Paymob',
  'Tabby',
  'Tamara',
  'InstaPay',
  'Mada',
  'Bosta',
  'Aramex',
  'SMSA',
  'GA4',
  'Meta Pixel',
];

export function PlatformsBar() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedId, setSelectedId] = useState('woocommerce');

  const visiblePlatforms =
    activeFilter === 'all'
      ? PLATFORMS
      : PLATFORMS.filter(
          (item) =>
            item.category === activeFilter ||
            (activeFilter === 'stores' && item.category === 'gcc')
        );

  const activePlatform =
    visiblePlatforms.find((item) => item.id === selectedId) ||
    PLATFORMS.find((item) => item.id === selectedId) ||
    visiblePlatforms[0] ||
    PLATFORMS[0];

  const ActiveIcon = activePlatform.icon;

  return (
    <section
      className="pb-platforms-section shell pbar-section"
      dir="rtl"
      aria-labelledby="pbar-heading"
    >
      <div className="pbar-head">
        <div className="pbar-head-copy">
          <span className="pbar-kicker">
            <Sparkles size={14} aria-hidden="true" />
            <span>المنصات والتكاملات</span>
          </span>
          <h2 id="pbar-heading" className="pbar-title">
            نبني على المنصة الأنسب لنمو مشروعك — في مصر والخليج
          </h2>
          <p className="pbar-sub">
            اضغط على أي منصة أو تكامل لاستعراض طريقة التنفيذ، بوابات الدفع، والجاهزية للتوسع.
          </p>
        </div>

        <div className="pbar-filters" role="tablist" aria-label="تصفية المنصات">
          {PLATFORM_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={isSelected ? 'pbar-filter-btn active' : 'pbar-filter-btn'}
                onClick={() => {
                  setActiveFilter(filter.id);
                  const nextList =
                    filter.id === 'all'
                      ? PLATFORMS
                      : PLATFORMS.filter(
                          (item) =>
                            item.category === filter.id ||
                            (filter.id === 'stores' && item.category === 'gcc')
                        );
                  if (nextList.length > 0 && !nextList.some((p) => p.id === selectedId)) {
                    setSelectedId(nextList[0].id);
                  }
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pbar-grid" role="list" aria-label="قائمة المنصات والتكاملات">
        {visiblePlatforms.map((platform) => {
          const Icon = platform.icon;
          const isActive = activePlatform.id === platform.id;

          return (
            <button
              key={platform.id}
              type="button"
              role="listitem"
              aria-pressed={isActive}
              className={isActive ? 'pbar-item active' : 'pbar-item'}
              onClick={() => setSelectedId(platform.id)}
              onMouseEnter={() => setSelectedId(platform.id)}
            >
              <div className="pbar-item-top">
                <span className="pbar-item-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="pbar-item-badge">{platform.badge}</span>
              </div>

              <div className="pbar-item-name">
                <bdi dir="ltr">{platform.nameEn}</bdi>
                {platform.nameAr ? <span className="pbar-item-sep"> · {platform.nameAr}</span> : null}
              </div>

              <div className="pbar-item-tag">{platform.subtitle}</div>
            </button>
          );
        })}
      </div>

      <div className="pbar-detail" role="region" aria-live="polite" aria-label="تفاصيل المنصة المختارة">
        <div className="pbar-detail-main">
          <div className="pbar-detail-badge">
            <ActiveIcon size={16} aria-hidden="true" />
            <span>
              <bdi dir="ltr">{activePlatform.nameEn}</bdi>
              {activePlatform.nameAr ? ` · ${activePlatform.nameAr}` : ''}
            </span>
            <span className="pbar-detail-market">{activePlatform.market}</span>
          </div>

          <p className="pbar-detail-text">{activePlatform.detail}</p>

          <ul className="pbar-detail-specs">
            {activePlatform.specs.map((spec) => (
              <li key={spec}>
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pbar-detail-actions">
          <a href="/#contact" className="pbar-cta">
            <span>اطلب عرض سعر لـ <bdi dir="ltr">{activePlatform.nameEn}</bdi></span>
            <ArrowLeft size={16} aria-hidden="true" />
          </a>
          <span className="pbar-detail-note">
            <ShieldCheck size={14} aria-hidden="true" />
            <span>استشارة تقنية مجانية لاختيار المنصة الأنسب</span>
          </span>
        </div>
      </div>

      <div className="pbar-marquee" aria-label="تكاملات الدفع والشحن والتحليلات">
        <div className="pbar-marquee-track">
          {[...ECOSYSTEM_MARQUEE, ...ECOSYSTEM_MARQUEE].map((brand, idx) => (
            <span key={`${brand}-${idx}`} className="pbar-marquee-chip">
              <bdi dir="ltr">{brand}</bdi>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export default PlatformsBar;
