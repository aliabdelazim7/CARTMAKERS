import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  CircleCheck,
  Columns3,
  Info,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  DETAILED_PACKAGES,
  ECOMMERCE_PACKAGES,
  COURSE_PACKAGES,
  TRAVEL_PACKAGES,
  CLINIC_PACKAGES,
  PACKAGE_IMPORTANT_NOTES,
  SHARED_PACKAGE_FEATURES,
} from '../data/packages.js';
import { PackageComparisonMatrix } from './TrustAndCompare.jsx';

export function PackageBreakdown({ selectedSite, onSelectSite }) {
  const [viewMode, setViewMode] = useState('details'); // 'details' | 'compare'
  const [openSectionIdx, setOpenSectionIdx] = useState(-1);
  const [showMeta, setShowMeta] = useState(false);

  const isEcommerce = selectedSite?.startsWith('wc-');
  const isCourses = selectedSite?.startsWith('lms-');
  const isTravel = selectedSite?.startsWith('trv-');
  const isClinic = selectedSite?.startsWith('cln-');
  const activeList = isCourses ? COURSE_PACKAGES : isTravel ? TRAVEL_PACKAGES : isClinic ? CLINIC_PACKAGES : isEcommerce ? ECOMMERCE_PACKAGES : DETAILED_PACKAGES;
  const activePkg =
    activeList.find((p) => p.id === selectedSite) || activeList[1];

  return (
    <div id="package-details" className="pb-wrap pb-unified" dir="rtl">
      <div className="pb-unified-bar">
        <div className="pb-mode-switch" role="tablist" aria-label="طريقة عرض تفاصيل الباقات">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'details'}
            className={viewMode === 'details' ? 'pb-mode-btn active' : 'pb-mode-btn'}
            onClick={() => setViewMode('details')}
          >
            <Layers size={15} aria-hidden="true" />
            <span>تفاصيل الباقة المختارة والعائد</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'compare'}
            className={viewMode === 'compare' ? 'pb-mode-btn active' : 'pb-mode-btn'}
            onClick={() => setViewMode('compare')}
          >
            <Columns3 size={15} aria-hidden="true" />
            <span>مقارنة سريعة بين الـ 3 باقات</span>
          </button>
        </div>

        {viewMode === 'details' && (
          <div className="pb-mini-tabs" role="tablist" aria-label="اختر الباقة">
            {activeList.map((pkg) => {
              const isActive = pkg.id === activePkg.id;
              return (
                <button
                  key={pkg.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={isActive ? 'pb-mini-tab active' : 'pb-mini-tab'}
                  onClick={() => {
                    onSelectSite?.(pkg.id);
                    setOpenSectionIdx(-1);
                  }}
                >
                  <bdi dir="ltr">{pkg.name.replace(' Website', '').replace(' Store', '')}</bdi>
                  <span dir="ltr">{pkg.price.toLocaleString('en-US')} EGP</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {viewMode === 'compare' ? (
        <div id="compare">
          <PackageComparisonMatrix
            selectedSite={selectedSite}
            onSelectSite={onSelectSite}
          />
        </div>
      ) : (
        <div className="pb-panel" role="tabpanel">
          <div className="pb-panel-hero">
            <div className="pb-panel-copy">
              <span className="pb-panel-kicker">
                <bdi dir="ltr">{activePkg.name}</bdi> · {activePkg.label}
              </span>
              <h4>{activePkg.headline}</h4>
              <p>{activePkg.summary}</p>
              <div className="pb-panel-meta">
                {activePkg.deliveryDays && <span>مدة التنفيذ: {activePkg.deliveryDays}</span>}
                {activePkg.bestFor && <span>{activePkg.bestFor}</span>}
              </div>
            </div>

            <div className="pb-panel-pricebox">
              <small>سعر الباقة</small>
              <strong dir="ltr">{activePkg.price.toLocaleString('en-US')} EGP</strong>
              <span>جنيه مصري · شامل السنة الأولى استضافة ودومين</span>
              <a className="button lime-button" href="#contact">
                ابدأ بباقة <bdi dir="ltr">{activePkg.name.replace(' Website', '').replace(' Store', '')}</bdi>{' '}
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

          <div className="pb-accordion">
            {activePkg.sections.map((section, idx) => {
              const isOpen = openSectionIdx === idx;
              return (
                <div
                  className={isOpen ? 'pb-acc-item open' : 'pb-acc-item'}
                  key={section.title}
                >
                  <button
                    type="button"
                    className="pb-acc-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenSectionIdx(isOpen ? -1 : idx)}
                  >
                    <span>{section.title}</span>
                    <span className="pb-acc-meta">
                      <small>{section.items.length} بنود</small>
                      <ChevronDown size={17} aria-hidden="true" />
                    </span>
                  </button>
                  {isOpen && (
                    <ul className="pb-acc-body">
                      {section.items.map((item) => (
                        <li key={item}>
                          <Check size={15} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pb-meta-toggle-wrap">
            <button
              type="button"
              className="pb-meta-toggle"
              aria-expanded={showMeta}
              onClick={() => setShowMeta(!showMeta)}
            >
              <span>
                <Info size={15} aria-hidden="true" /> مميزات مشتركة في جميع الباقات وملاحظات مهمة
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>

            {showMeta && (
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
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default PackageBreakdown;
