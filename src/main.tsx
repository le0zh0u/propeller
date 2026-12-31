import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';

const container = document.getElementById('root')!;

// Links from before the router lost its hash (/#/news/<slug>) are still in
// bookmarks and search results — send them to the clean path.
if (window.location.hash.startsWith('#/')) {
  window.location.replace(window.location.hash.slice(1));
}

const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Every page ships as pre-rendered HTML so crawlers read real content without
// running JavaScript. Hydrate that markup when it is there, and fall back to a
// plain client render when it is not (dev server, stale build).
if (container.hasChildNodes()) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
