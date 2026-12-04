import React from 'react';
import { TEMPLATES } from '../data/templates.js';

// "Proposed design directions" section for a niche. Renders nothing for niches without a
// list. These are proposed examples of what CartMakers can build in this niche, written in
// our own words: they are not completed client work and not past projects.
// No third-party preview is embedded or linked from the site any more: the cards describe
// the shape of each direction, and nothing points a visitor at another company's demo.
export function NicheTemplates({ nicheKey }) {
  const data = TEMPLATES[nicheKey];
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
        {data.items.map((t) => (
          <article className="niche-template-card" key={t.title}>
            <div className="niche-template-head">
              <strong>{t.title}</strong>
              <span className="niche-template-chip">نموذج مقترح</span>
            </div>
            <p>{t.desc}</p>
            <p className="niche-template-fit">{t.fit}</p>
          </article>
        ))}
      </div>
      <p className="niche-templates-note">
        الأمثلة دي مقترحات تصميم وتنظيم، مش شغل عميل سابق ولا صفحات جاهزة للنسخ. التنفيذ
        النهائي بيتبني على هويتك ومحتواك، وأي تفاصيل تنفيذ بنتفق عليها مكتوبة قبل البداية.
      </p>
    </section>
  );
}

export default NicheTemplates;
