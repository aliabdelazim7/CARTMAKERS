import React from 'react';
import { ExternalLink } from 'lucide-react';
import { TEMPLATES } from '../data/templates.js';

// "Ready customizable templates" section for a niche. Renders nothing for niches without a
// shortlist. Kept deliberately separate from the reference-samples portfolio: these are
// third-party Envato templates we can license and customize, not CartMakers work.
export function NicheTemplates({ nicheKey }) {
  const data = TEMPLATES[nicheKey];
  if (!data) return null;
  return (
    <section className="section shell niche-templates">
      <div className="section-head">
        <div>
          <div className="section-kicker">READY-MADE TEMPLATES</div>
          <h2>
            قوالب جاهزة
            <br />
            <em>قابلة للتخصيص.</em>
          </h2>
        </div>
        <p>
          قوالب جاهزة من Envato Elements من مصممين مستقلين، <strong>مش من تصميم CartMakers</strong>.
          بنرشحها كبداية أسرع وأوفر: بنرخّص القالب باسم مشروعك ونخصصه بالكامل بالعربي وبهويتك ومحتواك.
          الروابط بتفتح المعاينة الأصلية على مواقع أصحاب القوالب.
        </p>
      </div>
      <div className="niche-templates-grid">
        {data.items.map((t) => (
          <article className="niche-template-card" key={t.name}>
            <div className="niche-template-head">
              <strong dir="ltr">{t.name}</strong>
              <span dir="ltr">{t.type}</span>
            </div>
            <p>{t.includes}</p>
            <p className="niche-template-fit">{t.fit}</p>
            <p className="niche-template-rtl">{t.rtlNote}</p>
            <div className="niche-template-links">
              <a className="under-link" href={t.previewUrl} target="_blank" rel="noopener noreferrer">
                المعاينة الأصلية <ExternalLink size={14} />
              </a>
              <a className="under-link" href={t.itemUrl} target="_blank" rel="noopener noreferrer">
                صفحة القالب على Envato <ExternalLink size={14} />
              </a>
            </div>
          </article>
        ))}
      </div>
      <p className="niche-templates-note">
        القوالب دي طرف ثالث وتتطلب اشتراك Envato Elements وترخيصًا لكل مشروع، وبنرتب ده ضمن التنفيذ.
        صور المعاينة ملك لأصحابها وبتتستبدل بمحتواك. دعم RTL مذكور فقط لما يكون معلنًا في صفحة القالب،
        وغير كده بنختبره قبل ما نعتمد القالب لمشروعك.
      </p>
    </section>
  );
}

export default NicheTemplates;
