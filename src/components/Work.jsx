import React from 'react';
import { ArrowLeft, ArrowUpLeft } from 'lucide-react';
import { projects } from '../data/projects.js';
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
      {keys.map((k) => DEMOS[k]).map((d) => {
        const project = d.project && projects.find((p) => p.slug === d.project);
        return (
          <a className="demo" key={d.title} {...(project ? { href: `/projects/${project.slug}` } : { href: d.href, target: '_blank', rel: 'noopener noreferrer' })}>
            <img src={project ? project.image : d.image} alt="" width="1000" height="625" loading="lazy" decoding="async" />
            <span>{d.title}<small>{project ? 'شوف المشروع' : 'افتح القالب'} {project ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowUpLeft size={16} aria-hidden="true" />}</small></span>
            <em>{project ? <>شغلنا: <bdi>{project.title}</bdi></> : 'قالب جاهز نقدر نبني عليه'}</em>
          </a>
        );
      })}
    </div>
  );
}
