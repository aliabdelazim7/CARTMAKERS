import React from 'react';
import { projects } from './data/projects.js';
import { insightArticles } from './data/insights.js';
import { serviceByPath } from './data/services.js';
import { CheckupPage } from './components/Checkup.jsx';
import { HomePage } from './components/Home.jsx';
import { AboutPage, ArticlePage, ContactPage, InsightsPage, NotFoundPage, PackagesPage, PoliciesPage, PortfolioPage, ProjectPage, ServicePage, ServicesPage } from './components/Pages.jsx';

const PAGES = { '/': HomePage, '/services': ServicesPage, '/packages': PackagesPage, '/portfolio': PortfolioPage, '/about': AboutPage, '/contact': ContactPage, '/checkup': CheckupPage, '/insights': InsightsPage, '/policies': PoliciesPage };

export const normalizePath = (path) => path.replace(/\/+$/, '') || '/';

export function App({ path }) {
  const Page = PAGES[path];
  if (Page) return <Page path={path} />;
  const service = serviceByPath(path);
  if (service) return <ServicePage service={service} path={path} />;
  const article = Object.values(insightArticles).find((a) => a.path === path);
  if (article) return <ArticlePage article={article} path={path} />;
  const project = projects.find((p) => p.ownWork && `/projects/${p.slug}` === path);
  if (project) return <ProjectPage project={project} path={path} />;
  return <NotFoundPage path={path} />;
}
