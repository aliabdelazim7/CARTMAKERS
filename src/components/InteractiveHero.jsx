import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  Clock,
  Gauge,
  Globe,
  Layers,
  Package,
  Sparkles,
} from 'lucide-react';

const VERTICALS = [
  {
    id: 'fashion',
    label: 'ملابس وبراندات',
    speedScore: '96/100',
    recommendedPackage: 'Business Website',
    estimatedLaunch: '7 أيام عمل',
    stackByMarket: {
      EGP: ['Paymob', 'InstaPay', 'Bosta', 'WhatsApp COD'],
      SAR: ['Tabby', 'Tamara', 'Mada / Apple Pay', 'Aramex / SMSA'],
      AED: ['Tabby', 'Tamara', 'Apple Pay', 'Aramex'],
    },
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'حملات Reels وCatalog واضح',
        detail: 'وصول سريع من الإعلان لصفحة المنتج والمقاسات',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'اختيار مقاس وCheckout في خطوة',
        detail: 'تقليل تردد الموبايل وتأكيد فوري للطلب',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'تأكيد COD وشحن أوتوماتيك',
        detail: 'ربط البوليصة وتحديث حالة الشحنة على واتساب',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'إعادة استهداف وRepeat Orders',
        detail: 'تتبع Meta Pixel وGA4 لرفع قيمة العميل',
      },
    ],
  },
  {
    id: 'electronics',
    label: 'إلكترونيات',
    speedScore: '95/100',
    recommendedPackage: 'Premium Website',
    estimatedLaunch: '7–10 أيام عمل',
    stackByMarket: {
      EGP: ['Paymob', 'ValU / Installments', 'Bosta', 'WhatsApp COD'],
      SAR: ['Tabby', 'Tamara', 'Mada / Apple Pay', 'SMSA / Aramex'],
      AED: ['Tabby', 'Tamara', 'Apple Pay', 'Aramex'],
    },
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'بحث ومقارنة مواصفات دقيقة',
        detail: 'فلاتر ذكية حسب السعر والضمان والمواصفات',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'عرض تقسيط وضمان قبل الدفع',
        detail: 'بناء ثقة عالية في السلع ذات السعر المرتفع',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'تتبع مخزون وسيريال وشحن مؤمّن',
        detail: 'إشعارات فورية وتقليل المرتجعات في التوصيل',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'Upsell للإكسسوارات والضمان',
        detail: 'زيادة متوسط قيمة السلة مع كل عملية شراء',
      },
    ],
  },
  {
    id: 'services',
    label: 'عيادات وخدمات',
    speedScore: '98/100',
    recommendedPackage: 'Business Website',
    estimatedLaunch: '7 أيام عمل',
    stackByMarket: {
      EGP: ['Paymob', 'InstaPay', 'WhatsApp Booking', 'GA4 + Pixel'],
      SAR: ['Mada / Apple Pay', 'Tabby', 'WhatsApp Booking', 'GA4 + Pixel'],
      AED: ['Apple Pay', 'Tabby', 'WhatsApp Booking', 'GA4 + Pixel'],
    },
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'صفحات خدمات وSEO محلي',
        detail: 'ظهور واضح لخدمات العيادة أو الشركة في جوجل',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'حجز موعد أو طلب عرض سعر',
        detail: 'نماذج سريعة بدون تعقيد + تحويل مباشر لواتساب',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'تأكيد المواعيد ودفع مسبق',
        detail: 'تقليل نسبة الغياب وتنظيم جدول الفريق',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'متابعة الزيارات وتقييمات العملاء',
        detail: 'قياس تكلفة الحجز الفعلي من كل حملة إعلانية',
      },
    ],
  },
  {
    id: 'fb',
    label: 'مطاعم ومنتجات غذائية',
    speedScore: '97/100',
    recommendedPackage: 'Business Website',
    estimatedLaunch: '7 أيام عمل',
    stackByMarket: {
      EGP: ['Paymob', 'InstaPay', 'Local Delivery Zones', 'WhatsApp COD'],
      SAR: ['Mada / Apple Pay', 'Tamara', 'Local Zones / SMSA', 'WhatsApp'],
      AED: ['Apple Pay', 'Tabby', 'Local Zones / Aramex', 'WhatsApp'],
    },
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'منيو سريع وخفيف على الموبايل',
        detail: 'تصفح الأصناف والإضافات في ثواني من السوشيال',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'طلب مباشر بدون عمولة تطبيقات',
        detail: 'تحديد المنطقة والعنوان وإتمام الطلب في شاشة واحدة',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'توزيع تلقائي حسب نطاق التوصيل',
        detail: 'رسائل تأكيد فورية للعميل والمطبخ أو المخزن',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'عروض إعادة الطلب والباقات',
        detail: 'تحويل عملاء أول مرة إلى طلبات أسبوعية متكررة',
      },
    ],
  },
];

const MARKETS = [
  { id: 'EGP', code: 'EGP', label: 'مصر' },
  { id: 'SAR', code: 'SAR', label: 'السعودية' },
  { id: 'AED', code: 'AED', label: 'الإمارات' },
];

export function InteractiveHeroControlRoom() {
  const [activeVerticalId, setActiveVerticalId] = useState('fashion');
  const [activeMarketId, setActiveMarketId] = useState('EGP');
  const [activeFlowIndex, setActiveFlowIndex] = useState(3);

  const vertical =
    VERTICALS.find((item) => item.id === activeVerticalId) || VERTICALS[0];
  const market =
    MARKETS.find((item) => item.id === activeMarketId) || MARKETS[0];
  const stack = vertical.stackByMarket[market.id] || vertical.stackByMarket.EGP;

  return (
    <div className="icr-card" aria-label="Commerce Control Room">
      <div className="icr-header">
        <div className="icr-title">
          <span>COMMERCE CONTROL ROOM</span>
          <small>LIVE SYSTEM PREVIEW</small>
        </div>
        <div className="icr-live-badge">
          <span className="icr-pulse" aria-hidden="true" />
          <span>{market.code} · LIVE</span>
        </div>
      </div>

      <div className="icr-controls">
        <div className="icr-tabs" role="tablist" aria-label="اختر مجال النشاط">
          {VERTICALS.map((item) => {
            const isSelected = item.id === vertical.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={isSelected ? 'icr-tab active' : 'icr-tab'}
                onClick={() => setActiveVerticalId(item.id)}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="icr-markets" role="group" aria-label="اختر السوق والعملة">
          <span className="icr-markets-label">
            <Globe size={13} aria-hidden="true" />
            السوق:
          </span>
          <div className="icr-markets-group">
            {MARKETS.map((item) => {
              const isSelected = item.id === market.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={isSelected ? 'icr-market-btn active' : 'icr-market-btn'}
                  onClick={() => setActiveMarketId(item.id)}
                >
                  <b>{item.code}</b>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="icr-metrics">
        <div className="icr-metric">
          <span className="icr-metric-label">
            <Gauge size={13} aria-hidden="true" />
            LIGHTHOUSE SPEED
          </span>
          <strong className="icr-metric-value icr-metric-value--lime">
            {vertical.speedScore}
          </strong>
        </div>

        <div className="icr-metric">
          <span className="icr-metric-label">
            <Package size={13} aria-hidden="true" />
            الباقة الأنسب
          </span>
          <strong className="icr-metric-value">{vertical.recommendedPackage}</strong>
        </div>

        <div className="icr-metric">
          <span className="icr-metric-label">
            <Clock size={13} aria-hidden="true" />
            الإطلاق المتوقع
          </span>
          <strong className="icr-metric-value">{vertical.estimatedLaunch}</strong>
        </div>
      </div>

      <div className="icr-stack">
        <span className="icr-stack-label">
          <Layers size={13} aria-hidden="true" />
          STACK {market.label} ({market.code})
        </span>
        <div className="icr-stack-list">
          {stack.map((tech) => (
            <span key={tech} className="icr-stack-badge">
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="icr-flow" aria-label="مراحل نظام البيع">
        {vertical.flow.map((step, index) => {
          const isActive = index === activeFlowIndex;
          return (
            <button
              key={step.num}
              type="button"
              className={isActive ? 'icr-flow-item active' : 'icr-flow-item'}
              onClick={() => setActiveFlowIndex(index)}
            >
              <b className="icr-flow-num">{step.num}</b>
              <div className="icr-flow-copy">
                <span>{step.title}</span>
                <small>{step.detail}</small>
              </div>
              <em className="icr-flow-tag">{step.tag}</em>
            </button>
          );
        })}
      </div>

      <div className="icr-actions">
        <a href="#packages" className="icr-cta-primary">
          <Sparkles size={15} aria-hidden="true" />
          اختار الباقة المناسبة
          <ArrowLeft size={15} aria-hidden="true" />
        </a>
        <a href="#portfolio" className="icr-cta-secondary">
          شوف نماذج حية
          <ChevronLeft size={15} aria-hidden="true" />
        </a>
      </div>

      <div className="icr-foot">
        <span>نظام مبني على سرعة الموبايل، وضوح الدفع، وتتبع الأرقام.</span>
        <span className="icr-foot-code">READY / 2026</span>
      </div>
    </div>
  );
}

export default InteractiveHeroControlRoom;
