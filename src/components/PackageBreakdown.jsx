import React from 'react';
import { ArrowLeft, Check, CircleCheck, Info, Layers, Sparkles } from 'lucide-react';
import {
  DETAILED_PACKAGES,
  PACKAGE_IMPORTANT_NOTES,
  SHARED_PACKAGE_FEATURES,
} from '../data/packages.js';

export function PackageBreakdown({ selectedSite, onSelectSite }) {
  const activePkg =
    DETAILED_PACKAGES.find((p) => p.id === selectedSite) || DETAILED_PACKAGES[1];

  return (
    <div id="package-details" className="pb-wrap" dir="rtl">
      <div className="pb-head">
        <div>
          <div className="section-kicker lime">
            <Layers size={13} aria-hidden="true" /> <bdi dir="ltr">FULL DELIVERABLES &amp; ROI</bdi>
          </div>
          <h3>تفاصيل كل باقة: فلوسك بتدفع في إيه، وإيه العائد عليك؟</h3>
          <p>
            اختار أي باقة من التبويبات علشان تشوف كل البنود المشمولة بالتفصيل والفوائد المباشرة لنشاطك.
          </p>
        </div>
      </div>

      <div className="pb-tabs" role="tablist" aria-label="اختر الباقة لعرض تفاصيلها">
        {DETAILED_PACKAGES.map((pkg) => {
          const isActive = pkg.id === activePkg.id;
          return (
            <button
              key={pkg.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={isActive ? 'pb-tab active' : 'pb-tab'}
              onClick={() => onSelectSite?.(pkg.id)}
            >
              <div className="pb-tab-top">
                <strong dir="ltr">{pkg.name}</strong>
                {pkg.featured && <span className="pb-tab-badge">الأكثر طلبًا</span>}
              </div>
              <span className="pb-tab-price" dir="ltr">
                {pkg.price.toLocaleString('en-US')} EGP
              </span>
            </button>
          );
        })}
      </div>

      <div className="pb-panel" role="tabpanel">
        <div className="pb-panel-hero">
          <div className="pb-panel-copy">
            <span className="pb-panel-kicker">{activePkg.label}</span>
            <h4>{activePkg.headline}</h4>
            <p>{activePkg.summary}</p>
          </div>

          <div className="pb-panel-pricebox">
            <small>سعر الباقة</small>
            <strong dir="ltr">{activePkg.price.toLocaleString('en-US')} EGP</strong>
            <span>جنيه مصري · شامل السنة الأولى استضافة ودومين</span>
            <a className="button lime-button" href="#contact">
              ابدأ بباقة <bdi dir="ltr">{activePkg.name.replace(' Website', '')}</bdi>{' '}
              <ArrowLeft size={16} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="pb-roi-box">
          <div className="pb-roi-title">
            <Sparkles size={17} aria-hidden="true" />
            <strong>إيه اللي هتستفيده؟ (العائد المباشر لبيزنسك)</strong>
          </div>
          <ul className="pb-roi-list">
            {activePkg.benefits.map((benefit) => (
              <li key={benefit}>
                <CircleCheck size={16} aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pb-sections-grid">
          {activePkg.sections.map((section) => (
            <article className="pb-section-card" key={section.title}>
              <h5>{section.title}</h5>
              <ul>
                {section.items.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      <div className="pb-meta-grid">
        <div className="pb-meta-card">
          <h5>
            <CircleCheck size={16} aria-hidden="true" /> مميزات مشتركة في جميع الباقات
          </h5>
          <ul>
            {SHARED_PACKAGE_FEATURES.map((feat) => (
              <li key={feat}>
                <Check size={14} aria-hidden="true" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pb-meta-card notes">
          <h5>
            <Info size={16} aria-hidden="true" /> ملاحظات مهمة
          </h5>
          <ul>
            {PACKAGE_IMPORTANT_NOTES.map((note) => (
              <li key={note}>
                <span className="pb-dot" aria-hidden="true" />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default PackageBreakdown;
