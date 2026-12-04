import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { TEMPLATES } from '../data/templates.js';

// "Proposed design directions" section for a niche. Renders nothing for niches without a
// list. These are proposed examples of what CartMakers can build in this niche, written in
// our own words: they are not completed client work and not past projects. Embeddable
// previews open in an on-site viewer (lazy iframe, sandboxed); previews whose servers forbid
// framing fall back to an open-in-new-tab link. No third party is named on the site.
export function NicheTemplates({ nicheKey }) {
  const data = TEMPLATES[nicheKey];
  const [open, setOpen] = useState(null); // { item, index, device }
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => {
    const match = window.location.hash.match(/^#preview-([a-z-]+)-(\d)(-mobile)?$/);
    if (match && match[1] === nicheKey && data && data.items[+match[2]]) {
      const item = data.items[+match[2]];
      if (item.previewUrl && !item.frameBlocked) {
        setOpen({ item, index: +match[2], device: match[3] ? 'mobile' : 'desktop' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nicheKey]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(null); return; }
      if (e.key !== 'Tab') return;
      const node = dialogRef.current;
      if (!node) return;
      const focusables = [...node.querySelectorAll('a[href],button:not([disabled]),iframe,[tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.tagName === 'IFRAME' || el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const closeBtn = dialogRef.current && dialogRef.current.querySelector('.preview-close');
    if (closeBtn) closeBtn.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      const trigger = triggerRef.current;
      if (trigger && document.contains(trigger)) trigger.focus();
    };
  }, [open]);
  if (!data) return null;
  return (
    <section className="section shell niche-templates">
      <div className="section-head">
        <div>
          <div className="section-kicker">PROPOSED DIRECTIONS</div>
          <h2>
            أمثلة لشكل الموقع اللي
            <br />
            <em>نقدر ننفذه لنشاطك.</em>
          </h2>
        </div>
        <p>
          تلات تصورات مقترحة لتنظيم الموقع والصفحات في مجالك، مكتوبة من واقع أشكال مجرّبة في
          السوق. <strong>دي أمثلة للنقاش، مش مشاريع منفذة ولا شغل عملاء سابق.</strong> لو عجبك
          اتجاه منهم، بننفذه لك كاملًا بهويتك ومحتواك.
        </p>
      </div>
      <div className="niche-templates-grid">
        {data.items.map((t, i) => (
          <article className="niche-template-card" key={t.title}>
            <div className="niche-template-head">
              <strong>{t.title}</strong>
              <span className="niche-template-chip">نموذج مقترح</span>
            </div>
            <p>{t.desc}</p>
            <p className="niche-template-fit">{t.fit}</p>
            {t.previewUrl && !t.frameBlocked && (
              <button
                type="button"
                className="under-link niche-template-preview-btn"
                onClick={(e) => { triggerRef.current = e.currentTarget; setOpen({ item: t, index: i, device: 'desktop' }); }}
              >
                شوف المعاينة <ExternalLink size={14} />
              </button>
            )}
            {t.previewUrl && t.frameBlocked && (
              <a
                className="under-link"
                href={t.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                شوف المعاينة <ExternalLink size={14} />
              </a>
            )}
          </article>
        ))}
      </div>
      <p className="niche-templates-note">
        الأمثلة دي مقترحات تصميم وتنظيم، مش شغل عميل سابق ولا صفحات جاهزة للنسخ. المعاينة
        بتعرض شكل الموقع المقصود، والتنفيذ النهائي بيتبني على هويتك ومحتواك، وأي تفاصيل
        تنفيذ بنتفق عليها مكتوبة قبل البداية.
      </p>
      {open && (
        <div className="preview-overlay" role="dialog" aria-modal="true" aria-labelledby="preview-dialog-title" onClick={() => setOpen(null)}>
          <div className="preview-dialog" ref={dialogRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
            <div className="preview-header">
              <div className="preview-header-text">
                <strong id="preview-dialog-title">{open.item.title}</strong>
                <span>نموذج مقترح لشكل ممكن ننفذه لنشاطك، مش مشروع منفذ ولا شغل عميل سابق.</span>
              </div>
              <div className="preview-header-actions">
                <div className="preview-device-toggle" role="group" aria-label="جهاز العرض">
                  <button
                    type="button"
                    className={open.device === 'desktop' ? 'active' : ''}
                    onClick={() => setOpen({ ...open, device: 'desktop' })}
                  >
                    ديسكتوب
                  </button>
                  <button
                    type="button"
                    className={open.device === 'mobile' ? 'active' : ''}
                    onClick={() => setOpen({ ...open, device: 'mobile' })}
                  >
                    موبايل
                  </button>
                </div>
                <a
                  className="under-link"
                  href={open.item.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  افتح في تبويب جديد <ExternalLink size={14} />
                </a>
                <button type="button" className="preview-close" aria-label="إغلاق" onClick={() => setOpen(null)}>
                  <X size={20} />
                </button>
              </div>
            </div>
            <div className={`preview-frame-wrap ${open.device === 'mobile' ? 'is-mobile' : ''}`}>
              <iframe
                title={`معاينة: ${open.item.title}`}
                src={open.item.previewUrl}
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default NicheTemplates;
