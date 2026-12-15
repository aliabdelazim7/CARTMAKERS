import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  Clock,
  Globe,
  Layers,
  Package,
} from 'lucide-react';

const OFFER_HREF = `https://wa.me/201558334626?text=${encodeURIComponent('أهلًا، عايز أبدأ عرض «متجر جاهز للبيع في أسبوع» — هبعت صور 5 منتجات.')}`;

const VERTICALS = [
  {
    id: 'fashion',
    label: 'ملابس وبراندات',
    recommendedPackage: 'Business · 7,000 EGP',
    estimatedLaunch: '7 أيام عمل',
    stack: ['WooCommerce', 'Paymob', 'InstaPay', 'Bosta COD'],
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'حملات إعلانية وكتالوج واضح',
        detail: 'وصول سريع من الإعلان لصفحة المنتج والمقاسات',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'اختيار مقاس وطلب في خطوة',
        detail: 'تقليل تردد الموبايل وتأكيد فوري للطلب',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'تأكيد الدفع عند الاستلام وشحن بوسطة',
        detail: 'إصدار البوليصة وتحديث حالة الشحنة على واتساب',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'إعادة استهداف وطلبات متكررة',
        detail: 'تتبع Meta Pixel و GA4 لرفع مبيعات متجرك',
      },
    ],
  },
  {
    id: 'electronics',
    label: 'إلكترونيات',
    recommendedPackage: 'Premium · 10,000 EGP',
    estimatedLaunch: '7–10 أيام عمل',
    stack: ['WooCommerce', 'Paymob', 'ValU / تقسيط', 'Bosta'],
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
        detail: 'بناء ثقة عالية في المنتجات ذات السعر المرتفع',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'تتبع مخزون وشحن مؤمّن',
        detail: 'إشعارات فورية وتقليل المرتجعات في التوصيل',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'اقتراح إكسسوارات وضمان إضافي',
        detail: 'زيادة قيمة السلة مع كل عملية شراء',
      },
    ],
  },
  {
    id: 'services',
    label: 'عيادات وخدمات',
    recommendedPackage: 'Business · 7,000 EGP',
    estimatedLaunch: '7 أيام عمل',
    stack: ['WordPress', 'حجز واتساب', 'SEO محلي', 'GA4'],
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'ظهور في بحث جوجل وإعلانات السوشيال',
        detail: 'صفحة خدمة مخصصة تشرح القيمة من أول ثانية',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'حجز موعد أو طلب عرض سعر فوري',
        detail: 'نماذج سريعة بدون تعقيد أو خطوات مملة',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'تحويل الحجز مباشرة لواتساب',
        detail: 'تنظيم بيانات العميل وتقليل ضياع الاستفسارات',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'تقييمات حقيقية وثقة مستمرة',
        detail: 'قياس مصدر كل عميل وتحسين تكلفة الحجز',
      },
    ],
  },
  {
    id: 'fb',
    label: 'مطاعم ومنتجات غذائية',
    recommendedPackage: 'Starter · 5,000 EGP',
    estimatedLaunch: '5–7 أيام عمل',
    stack: ['WordPress / WooCommerce', 'منيو سريع', 'InstaPay', 'واتساب'],
    flow: [
      {
        num: '01',
        tag: 'DEMAND',
        title: 'منيو تفاعلي سريع من الموبايل',
        detail: 'تصفح الأصناف والعروض في ثوانٍ بدون PDF ثقيل',
      },
      {
        num: '02',
        tag: 'CONVERSION',
        title: 'طلب مباشر مع تحديد المنطقة',
        detail: 'سلة طلبات واضحة مع الإضافات وتكلفة التوصيل',
      },
      {
        num: '03',
        tag: 'OPERATIONS',
        title: 'إشعار فوري للفرع وتأكيد التوصيل',
        detail: 'تقليل أخطاء الطلبات الهاتفية وتسريع التحضير',
      },
      {
        num: '04',
        tag: 'GROWTH',
        title: 'عروض أسبوعية وإعادة طلب بضغطة',
        detail: 'تحويل الزبون العابر لعميل دائم يطلب كل أسبوع',
      },
    ],
  },
];

export function InteractiveHeroControlRoom() {
  const [verticalId, setVerticalId] = useState('fashion');
  const [activeStage, setActiveStage] = useState(0);

  const vertical = VERTICALS.find((v) => v.id === verticalId) || VERTICALS[0];

  return (
    <aside className="hero-panel icr-card" aria-label="معاينة نظام التجارة والموقع">
      <div className="icr-header">
        <span className="icr-title">
          <bdi dir="ltr">COMMERCE CONTROL ROOM</bdi>
        </span>
        <span className="icr-live-badge" dir="ltr">
          <i className="icr-pulse" aria-hidden="true" /> EGP · LIVE
        </span>
      </div>

      <div className="icr-controls">
        <div className="icr-tabs" role="tablist" aria-label="اختر مجال نشاطك">
          {VERTICALS.map((v) => {
            const isActive = v.id === vertical.id;
            return (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={isActive ? 'icr-tab active' : 'icr-tab'}
                onClick={() => {
                  setVerticalId(v.id);
                  setActiveStage(0);
                }}
              >
                {v.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="icr-metrics">
        <div className="icr-metric">
          <span className="icr-metric-label">
            <Package size={13} aria-hidden="true" /> العرض
          </span>
          <strong className="icr-metric-value">متجر جاهز في أسبوع</strong>
        </div>
        <div className="icr-metric">
          <span className="icr-metric-label">
            <Clock size={13} aria-hidden="true" /> التسليم
          </span>
          <strong className="icr-metric-value">7 أيام عمل من استلام المحتوى</strong>
        </div>
      </div>

      <div className="icr-stack">
        <span className="icr-stack-label">
          <Layers size={13} aria-hidden="true" /> التكاملات الجاهزة لمصر
        </span>
        <div className="icr-stack-list">
          {vertical.stack.map((item) => (
            <span className="icr-stack-badge" key={item}>
              <bdi dir="ltr">{item}</bdi>
            </span>
          ))}
        </div>
      </div>

      <div className="icr-flow" role="list">
        {vertical.flow.map((step, idx) => {
          const isCurrent = activeStage === idx;
          return (
            <button
              key={step.num}
              type="button"
              role="listitem"
              className={isCurrent ? 'icr-flow-item active' : 'icr-flow-item'}
              onClick={() => setActiveStage(idx)}
            >
              <span className="icr-flow-num" dir="ltr">
                {step.num}
              </span>
              <div className="icr-flow-copy">
                <span className="icr-flow-tag" dir="ltr">
                  {step.tag}
                </span>
                <strong>{step.title}</strong>
                <small>{step.detail}</small>
              </div>
            </button>
          );
        })}
      </div>

      <div className="icr-actions">
        <a className="icr-cta-primary" href={OFFER_HREF} target="_blank" rel="noreferrer">
          ابعت صور 5 منتجات وأبدأ <ArrowLeft size={16} aria-hidden="true" />
        </a>
        <a className="icr-cta-secondary" href="#offer">
          شوف العرض كامل <ChevronLeft size={15} aria-hidden="true" />
        </a>
      </div>

      <div className="icr-foot">
        <span>
          <Globe size={12} aria-hidden="true" /> جاهز للسوق المصري
        </span>
        <span className="icr-foot-code" dir="ltr">
          WORDPRESS · WOOCOMMERCE
        </span>
      </div>
    </aside>
  );
}

export default InteractiveHeroControlRoom;
