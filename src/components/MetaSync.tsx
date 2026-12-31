import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildHeadTags, findPageMeta, type HeadTag } from '../lib/seo';

/**
 * Keeps the document head in sync with the current route.
 *
 * Every page is pre-rendered with the right title, description, canonical URL
 * and structured data, so this only matters after an in-app navigation — where
 * the browser would otherwise keep the previous page's metadata.
 */
function applyTags(tags: HeadTag[]) {
  for (const tag of tags) {
    if (tag.kind === 'title') {
      document.title = tag.content;
      continue;
    }

    if (tag.kind === 'json-ld') {
      let script = document.head.querySelector<HTMLScriptElement>(
        'script[data-seo="json-ld"]',
      );
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.dataset.seo = 'json-ld';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(tag.data);
      continue;
    }

    if (tag.kind === 'meta') {
      let element = document.head.querySelector<HTMLMetaElement>(
        `meta[${tag.attr}="${tag.key}"]`,
      );
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(tag.attr, tag.key);
        document.head.appendChild(element);
      }
      element.content = tag.content;
      continue;
    }

    let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${tag.rel}"]`);
    if (!element) {
      element = document.createElement('link');
      element.rel = tag.rel;
      document.head.appendChild(element);
    }
    element.href = tag.href;
  }
}

export default function MetaSync() {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = findPageMeta(pathname);
    if (meta) applyTags(buildHeadTags(meta));
  }, [pathname]);

  return null;
}
