import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { AppShell } from './main.jsx';
import { registerDictionary } from './i18n/static-text.js';

// Renders one static page for the prerender step; the browser then hydrates it.
export function render(url = '/') {
  return renderToString(
    <StaticRouter location={url}>
      <AppShell />
    </StaticRouter>
  );
}

// Prerendering registers the full vocabulary for a language before rendering its pages, so the
// emitted HTML already carries translated copy instead of relying on the client rewrite.
export { registerDictionary };