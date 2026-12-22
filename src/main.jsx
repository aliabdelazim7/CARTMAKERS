import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles.css';
import { App, normalizePath } from './App.jsx';
import { track } from './lib/contact.js';
import { rememberSource } from './lib/source.js';

rememberSource();

const root = document.getElementById('root');
const app = <App path={normalizePath(window.location.pathname)} />;
// The build renders every page to HTML; only the dev server starts from an empty root.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);

document.addEventListener('click', (event) => {
  const link = event.target instanceof Element && event.target.closest('a[href]');
  if (!link) return;
  if (link.href.startsWith('https://wa.me/')) track('whatsapp_clicked', { page: window.location.pathname }, 'Contact');
  if (link.href.startsWith('tel:')) track('phone_clicked', { page: window.location.pathname }, 'Contact');
});
