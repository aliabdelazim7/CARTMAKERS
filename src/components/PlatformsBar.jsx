import React, { useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Globe,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';

const PLATFORM_FILTERS = [
  { id: 'all', label: 'كل المنظومة' },
  { id: 'core', label: 'الموقع والمتجر' },
  { id: 'ops', label: 'الدفع والشحن في مصر' },
];

const PLATFORMS = [
  {
    id: 'wordpress',
    category: 'core',
    nameEn: 'WordPress',
    nameAr: null,
    subtitle: 'مواقع شركات وخدمات سريعة',
    badge: 'الأساس المرن',
    market: 'مصر',
    icon: Globe,
    detail:
      'نبني مواقع شركات سريعة ومتوافقة مع جوجل بلوحة تحكم عربية سهلة، وملكية كاملة للدومين والاستضافة باسمك.',
    specs: ['تجربة موبايل أولًا', 'تهيئة SEO أساسية', 'ملكية كاملة 100%'],
  },
  {
    id: 'woocommerce',
    category: 'core',
    nameEn: 'WooCommerce',
    nameAr: null,
    subtitle: 'متاجر إلكترونية بدون عمولة',
    badge: '0% عمولة مبيعات',
    market: 'مصر',
    icon: ShoppingBag,
    detail:
      'متجر متكامل داخل WordPress بدون أي رسوم شهرية للمنصة أو عمولة على مبيعاتك، مع إدارة كاملة للمنتجات والطلبات.',
    specs: ['بدون عمولة مبيعات', 'إدارة مخزون وطلبات', 'سلة وطلب سريع للموبايل'],
  },
  {
    id: 'paymob-instapay',
    category: 'ops',
    nameEn: 'Paymob & InstaPay',
    nameAr: null,
    subtitle: 'دفع إلكتروني وتحويلات فورية',
    badge: 'الدفع في مصر',
    market: 'مصر',
    icon: CreditCard,
    detail:
      'ربط المتجر ببوابات الدفع المعتمدة في مصر (بطاقات بنكية، محافظ إلكترونية، InstaPay، والدفع عند الاستلام COD).',
    specs: ['بطاقات ومحافظ مصرية', 'دعم InstaPay و Fawry', 'تأكيد الدفع عند الاستلام'],
  },
  {
    id: 'bosta-shipping',
    category: 'ops',
    nameEn: 'Bosta',
    nameAr: 'بوسطة والشحن',
    subtitle: 'ربط الشحن وتتبع البوالص',
    badge: 'تشغيل الشحن',
    market: 'مصر',
    icon: Truck,
    detail:
      'تجهيز حسابات الشحن وتكلفة التوصيل حسب المحافظات مع ربط بوسطة لإصدار بوالص الشحن وتقليل المرتجعات.',
    specs: ['تسعير حسب المحافظة', 'متابعة حالة الشحنة', 'تقليل أخطاء العناوين'],
  },
  {
    id: 'tracking-ga4',
    category: 'ops',
    nameEn: 'GA4 & Meta Pixel',
    nameAr: null,
    subtitle: 'قياس المبيعات والإعلانات',
    badge: 'التتبع والنمو',
    market: 'مصر',
    icon: BarChart3,
    detail:
      'ربط Google Analytics 4 و Meta Pixel لمتابعة مصادر الزيارات، نقرات الواتساب، وإتمام الطلبات بدقة.',
    specs: ['تتبع أحداث الشراء', 'ربط Search Console', 'قياس نتائج الإعلانات'],
  },
  {
    id: 'speed-security',
    category: 'core',
    nameEn: 'Speed & Security',
    nameAr: 'الأداء والحماية',
    subtitle: 'استضافة سريعة ونسخ احتياطي',
    badge: 'أمان واستقرار',
    market: 'مصر',
    icon: Zap,
    detail:
      'استضافة Hostinger Ultimate لمدة سنة، شهادة SSL، تأمين لوحة التحكم، ونسخ احتياطي دوري يحمي شغلك.',
    specs: ['شهادة SSL مجانية', 'نسخ احتياطي يومي/أسبوعي', 'ضغط الصور والتخزين المؤقت'],
  },
];

export function PlatformsBar() {
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedId, setSelectedId] = useState('wordpress');

  const visiblePlatforms =
    activeFilter === 'all'
      ? PLATFORMS
      : PLATFORMS.filter((item) => item.category === activeFilter);

  const selected =
    PLATFORMS.find((item) => item.id === selectedId) || visiblePlatforms[0] || PLATFORMS[0];

  return (
    <section className="pb-platforms-section pbar-section shell" dir="rtl" aria-label="المنصات والتكاملات التي نعمل بها">
      <div className="pbar-head">
        <div className="pbar-head-copy">
          <div className="section-kicker pbar-kicker">
            <bdi dir="ltr">WORDPRESS &amp; WOOCOMMERCE ECOSYSTEM</bdi>
          </div>
          <h2 className="pbar-title">
            الأدوات اللي بتتوصل ببعضها <em>وتشتغل فعلًا.</em>
          </h2>
          <p className="pbar-sub">
            بنبني على <strong><bdi dir="ltr">WordPress</bdi></strong> و<strong><bdi dir="ltr">WooCommerce</bdi></strong>، ونربط الدفع والشحن والقياس المستخدمين في مصر — سواء بتبيع جوه مصر أو بتستهدف السوق السعودي والدولي.
          </p>
        </div>

        <div className="pbar-filters" role="tablist" aria-label="تصفية المنظومة">
          {PLATFORM_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={isActive ? 'pbar-filter-btn active' : 'pbar-filter-btn'}
                onClick={() => {
                  setActiveFilter(filter.id);
                  const firstMatch =
                    filter.id === 'all'
                      ? PLATFORMS[0]
                      : PLATFORMS.find((p) => p.category === filter.id);
                  if (firstMatch) setSelectedId(firstMatch.id);
                }}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pbar-grid">
        {visiblePlatforms.map((item) => {
          const Icon = item.icon;
          const isSelected = selected.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={isSelected ? 'pbar-item active' : 'pbar-item'}
              onClick={() => setSelectedId(item.id)}
              aria-pressed={isSelected}
            >
              <div className="pbar-item-top">
                <span className="pbar-item-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="pbar-item-badge">{item.badge}</span>
              </div>
              <div className="pbar-item-name">
                <bdi dir="ltr">{item.nameEn}</bdi>
                {item.nameAr && <span className="pbar-item-sep"> · {item.nameAr}</span>}
              </div>
              <small className="pbar-item-tag">{item.subtitle}</small>
            </button>
          );
        })}
      </div>

      <div className="pbar-detail">
        <div className="pbar-detail-main">
          <div className="pbar-detail-badge">
            <bdi dir="ltr">{selected.nameEn}</bdi>
            {selected.nameAr ? ` · ${selected.nameAr}` : ''}
          </div>
          <p className="pbar-detail-text">{selected.detail}</p>
          <div className="pbar-detail-specs">
            {selected.specs.map((spec) => (
              <span key={spec}>
                <CheckCircle2 size={14} aria-hidden="true" />
                {spec}
              </span>
            ))}
          </div>
        </div>

        <div className="pbar-detail-actions">
          <a className="button primary pbar-cta" href="#packages">
            شوف الباقات والأسعار <ArrowLeft size={16} aria-hidden="true" />
          </a>
          <span className="pbar-detail-note">ملكية كاملة + تسليم من 5 لـ 10 أيام حسب الباقة</span>
        </div>
      </div>
    </section>
  );
}

export default PlatformsBar;
