import React from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';
import { CHECKUP_FAQ } from './components/Checkup.jsx';
import { HOME_FAQ } from './components/Home.jsx';
import { NOT_FOUND, allPages } from './seo.js';

export const pages = [...allPages(HOME_FAQ, CHECKUP_FAQ), NOT_FOUND];
export const render = (path) => renderToString(<App path={path} />);
