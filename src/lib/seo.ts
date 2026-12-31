/**
 * SEO / GEO metadata.
 *
 * One source of truth for what a page tells the outside world: its title, its
 * description, its canonical URL and its structured data.
 *
 * The prerender step writes these tags into the static HTML (so crawlers read
 * them without running any JavaScript) and the client keeps them in sync
 * after in-app navigation.
 *
 * Every page ships one JSON-LD graph that links the same nodes together by
 * `@id`: the organisation, the site, the page, and whatever the page is
 * actually about — a service, the news list, or an article. An answer engine
 * then reads one company, one catalogue and one set of prices instead of
 * three disconnected pages.
 */

import { APP_ROUTES, SITE_URL, pageTitle } from '../routes';
import {
  getArticle,
  getArticles,
  type NewsArticle,
  articleLanguage,
  countWords,
  plainText,
} from './news';
import { findEntity } from '../content/news/entities';
import { COMPANY, SERVICES, findService, type ServiceDefinition } from '../content/site';

export const DEFAULT_OG_IMAGE = `${SITE_URL}/PP-logo-trans.png`;

/** Stable ids — the same company across every page is one entity. */
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;

export interface ResolvedMeta {
  title: string;
  description: string;
  canonical: string;
  ogType: 'website' | 'article';
  ogImage: string;
  jsonLd: Record<string, unknown>;
}

export type HeadTag =
  | { kind: 'title'; content: string }
  | { kind: 'meta'; attr: 'name' | 'property'; key: string; content: string }
  | { kind: 'link'; rel: string; href: string }
  | { kind: 'json-ld'; data: unknown };

function absoluteUrl(path: string): string {
  if (!path) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function canonicalUrl(path: string): string {
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');
  return `${SITE_URL}${clean}`;
}

/**
 * The organisation behind every page.
 *
 * The fields here are the ones an answer engine uses to decide whether it can
 * trust a claim: who this is, where it is registered, when it was founded,
 * how to reach it, and what it sells. A field that is not known is left out
 * rather than guessed — the company facts live in src/content/site.ts.
 */
function organization(): Record<string, unknown> {
  const address = COMPANY.address;
  const hasAddress = Boolean(address.streetAddress || address.addressLocality);

  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: 'PROPELLER',
    legalName: COMPANY.legalName || undefined,
    foundingDate: COMPANY.foundingDate || undefined,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: DEFAULT_OG_IMAGE,
      width: 2777,
      height: 1118,
    },
    image: DEFAULT_OG_IMAGE,
    description:
      'China innovation intelligence and execution partner for the global AI and robotics ecosystem.',
    email: COMPANY.emails.business,
    telephone: COMPANY.telephone || undefined,
    address: hasAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: address.streetAddress || undefined,
          addressLocality: address.addressLocality || undefined,
          addressRegion: address.addressRegion || undefined,
          postalCode: address.postalCode || undefined,
          addressCountry: address.addressCountry || undefined,
        }
      : undefined,
    areaServed: COMPANY.areaServed,
    knowsAbout: [
      'Artificial intelligence',
      'Humanoid robotics',
      'Robotics supply chains',
      'China market intelligence',
    ],
    contactPoint: contactPoints(),
    sameAs: COMPANY.sameAs,
    // What the company sells — the three phases of the engagement model.
    hasOfferCatalog: offerCatalog(),
  };
}

/**
 * The three ways to reach PROPELLER.
 *
 * An engine that wants to hand a reader to the right desk — a press enquiry,
 * a hiring enquiry, a client enquiry — needs three distinguishable contacts.
 * A channel without an address of its own is left out rather than pointed at
 * another channel's inbox.
 */
function contactPoints(): Record<string, unknown>[] {
  const channels: { contactType: string; email: string }[] = [
    { contactType: 'sales', email: COMPANY.emails.business },
    { contactType: 'press', email: COMPANY.emails.press },
    { contactType: 'career services', email: COMPANY.emails.careers },
  ];

  return channels
    .filter((channel) => Boolean(channel.email))
    .map((channel) => ({
      '@type': 'ContactPoint',
      contactType: channel.contactType,
      email: channel.email,
      availableLanguage: ['en', 'zh'],
    }));
}

/**
 * The engagement model as a catalogue of services.
 *
 * The catalogue only *points* at the services — each one is a node of its own
 * at the top level of the graph, so a page whose `mainEntity` is a service
 * points at something an engine can actually find. A reference to a node that
 * only exists buried inside another node's field is a reference to nothing.
 */
function offerCatalog(): Record<string, unknown> {
  return {
    '@type': 'OfferCatalog',
    name: 'PROPELLER Engagement Model',
    itemListElement: SERVICES.map((service, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: { '@id': serviceNodeId(service) },
    })),
  };
}

/** The stable id of a service — the same on every page. */
function serviceNodeId(service: ServiceDefinition): string {
  return `${canonicalUrl(service.path)}#service`;
}

/**
 * The three services, each as a node of its own.
 *
 * They sit at the top level of every page's graph, so the company, the
 * catalogue and the prices are always one connected set — an engine reads one
 * company, one catalogue and one set of prices instead of three disconnected
 * pages.
 */
function serviceNodes(): Record<string, unknown>[] {
  return SERVICES.map((service) => serviceNode(service));
}

/** One service: what it is, who it is for, what it costs, what you get. */
function serviceNode(service: ServiceDefinition): Record<string, unknown> {
  const canonical = canonicalUrl(service.path);

  const priceSpecification = service.priceUnit
    ? {
        '@type': 'UnitPriceSpecification',
        price: service.price,
        priceCurrency: service.priceCurrency,
        // 'MON' is the standard unit code for a month. The old 'MONTH' was
        // free text in a field that expects a code.
        unitCode: 'MON',
        unitText: 'per month',
      }
    : {
        '@type': 'PriceSpecification',
        price: service.price,
        priceCurrency: service.priceCurrency,
      };

  return {
    '@type': 'Service',
    '@id': serviceNodeId(service),
    name: service.name,
    serviceType: service.serviceType,
    description: service.description,
    url: canonical,
    provider: { '@id': ORG_ID },
    areaServed: COMPANY.areaServed,
    audience: { '@type': 'Audience', audienceType: service.bestFor },
    offers: {
      '@type': 'Offer',
      name: `${service.name} engagement`,
      url: canonical,
      // The qualifier matters: the page says "starting from $5,000" and
      // "min $15,000", so a bare price number would overstate what is fixed.
      description: [service.priceLabel, service.priceNote].filter(Boolean).join(' — '),
      price: service.price,
      priceCurrency: service.priceCurrency,
      priceSpecification,
    },
    // The deliverables the page lists, one entry each.
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${service.name} deliverables`,
      itemListElement: service.deliverables.map((deliverable, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: deliverable.title,
            description: deliverable.description,
          },
        },
      })),
    },
  };
}

function webSite(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    name: 'PROPELLER',
    url: `${SITE_URL}/`,
    description:
      'China innovation intelligence and execution partner for the global AI and robotics ecosystem.',
    inLanguage: 'en',
    publisher: { '@id': ORG_ID },
  };
}

function webPageNode(
  title: string,
  description: string,
  canonical: string,
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    '@type': 'WebPage',
    '@id': canonical,
    name: title,
    description,
    url: canonical,
    isPartOf: { '@id': SITE_ID },
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    ...extra,
  };
}

/** The label a breadcrumb uses for a page. */
const PAGE_LABELS: Record<string, string> = {
  '/compass': 'Compass',
  '/access': 'Access',
  '/growth': 'Growth',
  '/our-story': 'Our Story',
  '/news': 'News',
  '/privacy-policy': 'Privacy Policy',
  '/terms-of-use': 'Terms of Use',
  '/cookie-settings': 'Cookie Settings',
};

/**
 * Where this page sits in the site.
 *
 * A breadcrumb is the cheapest way to tell an engine how the pages relate —
 * Home / News / one story — instead of leaving every page an orphan.
 */
function breadcrumbNode(pathname: string): Record<string, unknown> | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return undefined;

  const crumbs: { name: string; url: string }[] = [{ name: 'PROPELLER', url: `${SITE_URL}/` }];

  if (clean.startsWith('/news/')) {
    crumbs.push({ name: 'News', url: `${SITE_URL}/news` });
    const article = getArticle(clean.slice('/news/'.length));
    if (article) {
      crumbs.push({ name: article.title, url: canonicalUrl(`/news/${article.slug}`) });
    }
  } else {
    const label = PAGE_LABELS[clean];
    if (label) crumbs.push({ name: label, url: canonicalUrl(clean) });
  }

  if (crumbs.length < 2) return undefined;

  return {
    '@type': 'BreadcrumbList',
    '@id': `${canonicalUrl(clean)}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

/** The news column as a list — every story, in order, with its date. */
function newsListNode(): Record<string, unknown> {
  const articles = getArticles();

  return {
    '@type': 'ItemList',
    '@id': `${SITE_URL}/news#list`,
    name: 'PROPELLER News',
    description:
      'Weekly coverage of the Chinese technology companies we keep an eye on — what they shipped, who backed them, and why it matters for the global market.',
    numberOfItems: articles.length,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: articles.map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'NewsArticle',
        '@id': `${canonicalUrl(`/news/${article.slug}`)}#article`,
        headline: article.title,
        url: canonicalUrl(`/news/${article.slug}`),
        datePublished: article.date || undefined,
        description: article.excerpt || undefined,
      },
    })),
  };
}

/**
 * The person or desk that wrote the article.
 *
 * A named analyst is a `Person`; the desk that publishes the column is an
 * `Organization`. Either way the byline is a real, resolvable entity.
 */
function authorNode(article: NewsArticle): Record<string, unknown> {
  if (article.authorType === 'person') {
    return {
      '@type': 'Person',
      name: article.author,
      jobTitle: article.authorTitle || undefined,
      url: article.authorUrl || undefined,
      worksFor: { '@id': ORG_ID },
    };
  }

  return {
    '@type': 'Organization',
    name: article.author,
    url: `${SITE_URL}/`,
    logo: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE },
  };
}

/**
 * The organisation the story is about.
 *
 * This is the bridge between the article and the entity the answer engine
 * already knows — "Unitree Robotics" points at the same company as
 * "宇树科技" and its Wikidata entry.
 */
function aboutNode(article: NewsArticle): Record<string, unknown> | undefined {
  if (!article.company) return undefined;

  const entity = findEntity(article.company);
  return {
    '@type': entity?.entityType ?? 'Organization',
    name: entity?.name ?? article.company,
    alternateName: entity?.alternateName,
    url: entity?.url,
    sameAs: entity?.sameAs,
    description: entity?.description,
  };
}

/** The original report this article is based on. */
function citationNode(article: NewsArticle): Record<string, unknown> | undefined {
  if (!article.sourceUrl) return undefined;
  return {
    '@type': 'CreativeWork',
    name: article.source || article.sourceUrl,
    url: article.sourceUrl,
  };
}

function articleNode(article: NewsArticle): Record<string, unknown> {
  const canonical = canonicalUrl(`/news/${article.slug}`);
  const text = plainText(article.body);

  return {
    '@type': 'NewsArticle',
    '@id': `${canonical}#article`,
    mainEntityOfPage: { '@id': canonical },

    headline: article.title,
    description: article.excerpt,
    url: canonical,

    datePublished: article.date,
    dateModified: article.dateModified || article.date,
    inLanguage: articleLanguage(article.body),
    articleSection: article.category || undefined,
    keywords: article.tags.length ? article.tags.join(', ') : undefined,
    wordCount: countWords(text),
    isAccessibleForFree: true,

    author: authorNode(article),
    publisher: { '@id': ORG_ID },

    image: article.cover ? absoluteUrl(article.cover) : undefined,
    about: aboutNode(article),

    // Where the facts come from — the part that lets an engine verify them.
    citation: citationNode(article),
    isBasedOn: article.sourceUrl || undefined,

    // Where the conversation around the story happens.
    discussionUrl: article.linkedinUrl || undefined,

    // The whole story, not the teaser.
    articleBody: text,

    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.news-prose'] },
  };
}

/**
 * Metadata for a pathname, or undefined when the path is not a real page.
 */
export function findPageMeta(pathname: string): ResolvedMeta | undefined {
  const clean = pathname.replace(/\/+$/, '') || '/';

  const staticRoute = APP_ROUTES.find((route) => route.path === clean);
  if (staticRoute) {
    const canonical = canonicalUrl(clean);
    const service = findService(clean);
    // The three services ride along on every page as top-level nodes, so the
    // catalogue the company points at resolves on every page of the site.
    const graph: Record<string, unknown>[] = [organization(), webSite(), ...serviceNodes()];

    // What this page is about: the news list, or one of the services.
    const extra: Record<string, unknown> = {};
    if (clean === '/news') {
      graph.push(newsListNode());
      extra.mainEntity = { '@id': `${SITE_URL}/news#list` };
    } else if (service) {
      extra.mainEntity = { '@id': `${canonical}#service` };
    }

    graph.push(webPageNode(staticRoute.title, staticRoute.description, canonical, extra));

    const breadcrumb = breadcrumbNode(clean);
    if (breadcrumb) graph.push(breadcrumb);

    return {
      title: staticRoute.title,
      description: staticRoute.description,
      canonical,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      jsonLd: { '@context': 'https://schema.org', '@graph': graph },
    };
  }

  if (clean.startsWith('/news/')) {
    const slug = clean.slice('/news/'.length);
    const article = getArticle(slug);
    if (article) {
      const newsMeta = APP_ROUTES.find((route) => route.path === '/news');
      const canonical = canonicalUrl(`/news/${article.slug}`);
      // The three services ride along on every page as top-level nodes, so the
      // catalogue the company points at resolves on every page of the site.
      const graph: Record<string, unknown>[] = [organization(), webSite(), ...serviceNodes()];

      graph.push(
        webPageNode(
          pageTitle(article.title),
          article.excerpt || newsMeta?.description || '',
          canonical,
          { mainEntity: { '@id': `${canonical}#article` } },
        ),
      );
      graph.push(articleNode(article));

      const breadcrumb = breadcrumbNode(clean);
      if (breadcrumb) graph.push(breadcrumb);

      return {
        title: pageTitle(article.title),
        description: article.excerpt || newsMeta?.description || '',
        canonical,
        ogType: 'article',
        ogImage: article.cover ? absoluteUrl(article.cover) : DEFAULT_OG_IMAGE,
        jsonLd: { '@context': 'https://schema.org', '@graph': graph },
      };
    }
  }

  return undefined;
}

export function buildHeadTags(meta: ResolvedMeta): HeadTag[] {
  return [
    { kind: 'title', content: meta.title },
    { kind: 'meta', attr: 'name', key: 'description', content: meta.description },
    { kind: 'link', rel: 'canonical', href: meta.canonical },
    { kind: 'meta', attr: 'property', key: 'og:site_name', content: 'PROPELLER' },
    { kind: 'meta', attr: 'property', key: 'og:title', content: meta.title },
    { kind: 'meta', attr: 'property', key: 'og:description', content: meta.description },
    { kind: 'meta', attr: 'property', key: 'og:url', content: meta.canonical },
    { kind: 'meta', attr: 'property', key: 'og:type', content: meta.ogType },
    { kind: 'meta', attr: 'property', key: 'og:image', content: meta.ogImage },
    { kind: 'meta', attr: 'name', key: 'twitter:card', content: 'summary_large_image' },
    { kind: 'meta', attr: 'name', key: 'twitter:title', content: meta.title },
    { kind: 'meta', attr: 'name', key: 'twitter:description', content: meta.description },
    { kind: 'json-ld', data: meta.jsonLd },
  ];
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function headTagsToHtml(tags: HeadTag[]): string {
  return tags
    .map((tag) => {
      switch (tag.kind) {
        case 'title':
          return `<title>${escapeAttribute(tag.content)}</title>`;
        case 'meta':
          return `<meta ${tag.attr}="${tag.key}" content="${escapeAttribute(tag.content)}" />`;
        case 'link':
          return `<link rel="${tag.rel}" href="${escapeAttribute(tag.href)}" />`;
        case 'json-ld':
          // `</` is escaped so a string inside the payload can never close the tag.
          return `<script type="application/ld+json" data-seo="json-ld">${JSON.stringify(
            tag.data,
          ).replace(/<\//g, '<\\/')}</script>`;
      }
    })
    .join('\n    ');
}
