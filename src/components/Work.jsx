import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { DEMOS } from '../data/services.js';

export function WorkCard({ project, eager }) {
  return (
    <a className="work" href={`/projects/${project.slug}`} style={{ '--field': project.color }}>
      <span className="work-shot"><img src={project.image} alt={`الصفحة الرئيسية لموقع ${project.title}`} width="893" height="768" loading={eager ? 'eager' : 'lazy'} decoding="async" /></span>
      <span className="work-text"><strong><bdi>{project.title}</bdi></strong><span>{project.tag}</span></span>
    </a>
  );
}

export function DemoRow({ keys }) {
  return (
    <div className="demos">
      {keys.map((k) => DEMOS[k]).map((d) => (
        <a className="demo" key={d.path} href={d.path}>
          <img src={d.image} alt="" width="1400" height="875" loading="lazy" decoding="async" />
          <span>{d.title}<small>جرّبه <ArrowLeft size={16} aria-hidden="true" /></small></span>
        </a>
      ))}
    </div>
  );
}
