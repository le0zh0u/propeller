/* eslint-disable react-refresh/only-export-components -- server entry point: it renders, it is not a component module. */
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';
import { APP_ROUTES } from './routes';
import { getArticles } from './lib/news';
import { buildHeadTags, findPageMeta, headTagsToHtml } from './lib/seo';
import { COMPANY, SERVICES, formatAddressLine, formatCityCountryLine } from './content/site';

/**
 * Server-side render of a single route.
 *
 * The first pass exists only to resolve the lazily loaded article route — the
 * second pass then emits the real markup instead of the loading fallback.
 */
export async function render(url: string): Promise<string> {
  const tree = (
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  );

  const originalError = console.error;
  console.error = () => {};
  try {
    renderToString(tree);
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    console.error = originalError;
  }

  return renderToString(tree);
}

export {
  APP_ROUTES,
  getArticles,
  findPageMeta,
  buildHeadTags,
  headTagsToHtml,
  COMPANY,
  SERVICES,
  formatAddressLine,
  formatCityCountryLine,
};
