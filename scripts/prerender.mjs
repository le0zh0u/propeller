/**
 * Static pre-render.
 *
 * Crawlers and AI agents read HTML, not a JavaScript bundle. This script
 * renders every route to its own HTML file, so each URL answers with real
 * content — no hash fragments, no empty shell.
 *
 * Output layout inside dist/:
 *   index.html              -> /
 *   compass/index.html      -> /compass
 *   news/index.html         -> /news
 *   news/<slug>/index.html  -> /news/<slug>
 *
 * Directory indexes keep the output readable by any static server, and
 * vercel.json maps the clean URLs onto those files.
 *
 * It also writes the three machine-readable files an answer engine reads:
 * sitemap.xml, llms.txt and llms-full.txt.
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createChangeTracker } from './page-dates.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrEntry = path.join(root, 'dist-ssr', 'entry-server.js');

const SITE_URL = 'https://www.globalpropeller.com';
const NEWS_MARKER = '<!-- news:articles -->';
const COMPANY_MARKER = '<!-- company:identity -->';
const CONTACT_MARKER = '<!-- company:contact -->';
const KEY_FACTS_MARKER = '<!-- keyfacts:services -->';
const PAGES_MARKER = '<!-- pages:routes -->';
const DATE_MARKER = '<!-- generated:date -->';
const FULL_SERVICES_MARKER = '<!-- full:services -->';
const FULL_NEWS_MARKER = '<!-- full:news -->';

const {
  render,
  APP_ROUTES,
  getArticles,
  findPageMeta,
  buildHeadTags,
  headTagsToHtml,
  COMPANY,
  SERVICES,
  formatAddressLine,
  formatCityCountryLine,
} = await import(pathToFileURL(ssrEntry).href);

/** URL path -> file inside dist/. */
function fileForPath(pathname) {
  if (pathname === '/') return 'index.html';
  return `${pathname.slice(1)}/index.html`;
}

function injectPage(template, appHtml, meta) {
  const head = headTagsToHtml(buildHeadTags(meta));

  let html = template.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace('</head>', `    ${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  if (!html.includes('<div id="root">')) {
    throw new Error('Could not find the #root container in the built index.html');
  }

  return html;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** The latest of a list of ISO dates; null when none of them is known. */
function latestDate(dates) {
  const known = dates.filter(Boolean);
  if (known.length === 0) return null;
  return known.sort().at(-1);
}

function sitemapXml(targets) {
  const entries = targets
    .map((target) => {
      const images = (target.images ?? [])
        .map(
          (image) => `
    <image:image>
      <image:loc>${escapeXml(image.loc)}</image:loc>
      <image:title>${escapeXml(image.title)}</image:title>
    </image:image>`,
        )
        .join('');

      return `  <url>
    <loc>${SITE_URL}${target.path === '/' ? '/' : target.path}</loc>
    <lastmod>${target.lastmod}</lastmod>
    <changefreq>${target.changefreq}</changefreq>
    <priority>${target.priority}</priority>${images}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries}
</urlset>
`;
}

/** Turns a Vercel rewrite source into a matcher for a concrete path. */
function sourceMatches(source, pathname) {
  const pattern = `^${source
    .split('/')
    .map((segment) =>
      segment.startsWith(':')
        ? '[^/]+'
        : segment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    )
    .join('/')}$`;
  return new RegExp(pattern).test(pathname);
}

/**
 * Every published article must be traceable.
 *
 * An article without a source or a source link is a claim an AI engine cannot
 * check and therefore will not quote. Failing the build here keeps a
 * half-finished story from shipping.
 *
 * A picture is not required. The body carries exactly what the original
 * carried: a post that only has a video ships with only a video, and the list
 * card falls back to a plain "Read" link instead of a thumbnail.
 */
function checkArticleEvidence(articles) {
  const problems = [];

  for (const article of articles) {
    if (!article.source) problems.push(`${article.slug}: missing source`);
    if (!article.sourceUrl) problems.push(`${article.slug}: missing sourceUrl`);
  }

  if (problems.length > 0) {
    throw new Error(
      'Every article needs source / sourceUrl — without them an AI engine has ' +
        'nothing to verify and will not quote it.\n' +
        problems.map((problem) => `  - ${problem}`).join('\n'),
    );
  }
}

/**
 * The company facts an answer engine needs in order to check that PROPELLER
 * is a real, dated, located company.
 *
 * They live in src/content/site.ts — the build cannot invent them, so it says
 * out loud while they are still missing.
 */
function checkCompanyIdentity(company) {
  const missing = [];
  if (!company.legalName) missing.push('legalName');
  if (!company.foundingDate) missing.push('foundingDate');
  if (!company.address.streetAddress && !company.address.addressLocality) missing.push('address');
  if (!company.telephone) missing.push('telephone');

  if (missing.length > 0) {
    console.warn(
      `  ! company identity incomplete in src/content/site.ts: ${missing.join(', ')}\n` +
        '    An answer engine cannot verify a company it cannot locate or date.',
    );
  }
}

async function checkVercelRoutes(targets) {
  const config = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'));
  const sources = (config.rewrites || []).map((rewrite) => rewrite.source);

  const missing = targets.filter(
    // The site root is served by dist/index.html itself — no rewrite needed.
    (target) => target.path !== '/' && !sources.some((source) => sourceMatches(source, target.path)),
  );

  if (missing.length > 0) {
    throw new Error(
      `vercel.json has no rewrite for: ${missing.map((target) => target.path).join(', ')}\n` +
        'Add a rewrite for each route, otherwise the clean URL will 404 in production.',
    );
  }
}

/**
 * Every page, with the day it last really changed.
 *
 * The date comes from the files that produce the page, not from the day the
 * build ran — see scripts/page-dates.mjs for why.
 */
async function buildTargets(tracker, buildDate) {
  const articles = getArticles();
  const targets = [];

  for (const route of APP_ROUTES.filter((entry) => !entry.path.includes(':'))) {
    const sources = await tracker.resolveRouteSources(route.path);
    const dates = await Promise.all(sources.map((source) => tracker.lastChanged(source)));

    // The news list changes whenever an article is published.
    if (route.path === '/news') {
      dates.push(...articles.map((article) => article.date));
    }

    targets.push({
      path: route.path,
      lastmod: latestDate(dates) ?? buildDate,
      changefreq: route.path === '/' || route.path === '/news' ? 'weekly' : 'monthly',
      priority: route.path === '/' ? '1.0' : '0.8',
      images: [],
    });
  }

  for (const article of articles) {
    const sources = [...tracker.articleSources(), article.sourceFile];
    const dates = await Promise.all(sources.map((source) => tracker.lastChanged(source)));
    const lastmod = latestDate([article.dateModified || article.date, ...dates]) ?? buildDate;

    const images = article.cover
      ? [
          {
            loc: `${SITE_URL}${article.cover}`,
            title: article.coverAlt || article.title,
          },
        ]
      : [];

    targets.push({
      path: `/news/${article.slug}`,
      lastmod,
      changefreq: 'weekly',
      priority: '0.7',
      images,
    });
  }

  return targets;
}

/**
 * The three services as one line each: what it costs, who it is for, what
 * arrives. This is the block an engine quotes when someone asks "what does
 * PROPELLER cost?" — without it, it can only say it does not know.
 */
function keyFactsBlock(services) {
  return services
    .map((service) => {
      const price = [service.priceLabel, service.priceNote].filter(Boolean).join(' — ');
      const deliverables = service.deliverables.map((item) => item.title).join('; ');
      // The page's own sentence already ends in a full stop.
      const bestFor = service.bestFor.replace(/\.\s*$/, '');
      return [
        `- ${service.name} — ${service.serviceType}.`,
        `Price: ${price}.`,
        `Best for: ${bestFor}.`,
        `Deliverables: ${deliverables}.`,
      ].join(' ');
    })
    .join('\n');
}

/** '/privacy-policy' -> 'Privacy Policy' */
function routeLabel(pathname) {
  if (pathname === '/') return 'Home';

  const words = pathname
    .split('/')
    .filter(Boolean)
    .flatMap((segment) => segment.split('-'));

  // Small words stay lowercase unless they open or close the name.
  const connectors = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to']);

  return words
    .map((word, index) => {
      const lower = word.toLowerCase();
      const isEdge = index === 0 || index === words.length - 1;
      if (!isEdge && connectors.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

/**
 * Every page, straight from the route table.
 *
 * The list is generated rather than written by hand, so a page that exists in
 * the app cannot be missing from the file an agent reads — and a page that is
 * listed always has a description.
 */
function pagesBlock(routes) {
  return routes
    .filter((route) => !route.path.includes(':'))
    .map(
      (route) =>
        `- [${routeLabel(route.path)}](${SITE_URL}${route.path === '/' ? '/' : route.path}): ${route.description}`,
    )
    .join('\n');
}

/** Every published story, with the report it is based on. */
function newsBlock(articles) {
  return articles
    .map((article) => {
      const url = `${SITE_URL}/news/${article.slug}`;
      const summary = article.excerpt ? ` — ${article.excerpt}` : '';
      const published = article.date ? `Published: ${article.date}.` : '';
      const source = article.sourceUrl
        ? `Source: [${article.source}](${article.sourceUrl})`
        : article.source
          ? `Source: ${article.source}`
          : '';

      return `- [${article.title}](${url})${summary}\n  ${[published, source].filter(Boolean).join(' ')}`;
    })
    .join('\n');
}

/**
 * The company facts an agent needs before it will quote anything.
 *
 * Written from src/content/site.ts, so this file can never disagree with the
 * structured data on the pages.
 */
function companyBlock(company) {
  const rows = [];

  if (company.legalName) rows.push(`- Registered name: ${company.legalName}`);
  if (company.foundingDate) rows.push(`- Founded: ${company.foundingDate}`);

  // The full registered address only exists once the street address is known.
  // Until then the honest line is where the company is based.
  if (company.address.streetAddress) {
    rows.push(`- Registered address: ${formatAddressLine(company.address)}`);
  } else {
    const city = formatCityCountryLine(company.address);
    if (city) rows.push(`- Based in: ${city}`);
  }

  if (company.telephone) rows.push(`- Phone: ${company.telephone}`);
  if (company.audience) rows.push(`- Works with: ${company.audience}`);

  const area = (company.areaServed ?? [])
    .map((entry) => entry.name)
    .filter(Boolean)
    .join(', ');
  if (area) rows.push(`- Area served: ${area}`);

  return rows.join('\n');
}

/**
 * One address per channel.
 *
 * A channel without an address of its own is left out rather than pointed at
 * another channel's inbox: a press enquiry landing in the sales inbox is
 * worse than no press address at all.
 */
function contactBlock(company) {
  const rows = [];

  if (company.emails?.business) rows.push(`- Business enquiries: ${company.emails.business}`);
  if (company.emails?.press) rows.push(`- Media & press: ${company.emails.press}`);
  if (company.emails?.careers) rows.push(`- Careers: ${company.emails.careers}`);

  return rows.join('\n');
}

/** The three services, in full — the words the pages actually print. */
function fullServicesBlock(services) {
  return services
    .map((service) => {
      const lines = [
        `### ${service.name} — ${service.serviceType}`,
        '',
        `URL: ${SITE_URL}${service.path}`,
        `Price: ${[service.priceLabel, service.priceNote].filter(Boolean).join(' — ')}`,
        `Best for: ${service.bestFor}`,
        '',
        service.description,
        '',
        'Deliverables:',
        '',
        ...service.deliverables.map(
          (item) => `- **${item.title}** — ${item.description}`,
        ),
      ];

      return lines.join('\n');
    })
    .join('\n\n');
}

/** Every story, in full — the body as it was published. */
function fullNewsBlock(articles) {
  return articles
    .map((article) => {
      const lines = [
        `### ${article.title}`,
        '',
        `URL: ${SITE_URL}/news/${article.slug}`,
      ];

      if (article.date) lines.push(`Published: ${article.date}`);
      if (article.dateModified) lines.push(`Modified: ${article.dateModified}`);
      if (article.company) lines.push(`Company: ${article.company}`);
      if (article.category) lines.push(`Category: ${article.category}`);
      if (article.sourceUrl) lines.push(`Source: [${article.source}](${article.sourceUrl})`);
      else if (article.source) lines.push(`Source: ${article.source}`);
      if (article.video) lines.push(`Video: ${SITE_URL}${article.video}`);
      if (article.cover) lines.push(`Cover image: ${SITE_URL}${article.cover}`);

      lines.push('', article.body);

      return lines.join('\n');
    })
    .join('\n\n');
}

/**
 * Fills the marked blocks of a template.
 *
 * A required marker that is missing is a build error: a template that silently
 * ships an empty section is worse than a failed build. A marker listed as
 * optional is only a warning — that section stays as it was written.
 */
function fillTemplate(template, blocks, fileName, optional = []) {
  let filled = template;

  for (const [marker, content] of Object.entries(blocks)) {
    if (!filled.includes(marker)) {
      if (optional.includes(marker)) {
        console.warn(`  ! ${fileName} has no "${marker}" marker — that section stays as written`);
        continue;
      }
      throw new Error(`${fileName} is missing the "${marker}" marker`);
    }
    filled = filled.replace(marker, content);
  }

  return filled;
}

async function buildLlmsTxt(siteLastModified) {
  const template = await readFile(path.join(root, 'public', 'llms.txt'), 'utf8');
  const articles = getArticles();

  return fillTemplate(
    template,
    {
      [DATE_MARKER]: siteLastModified,
      [KEY_FACTS_MARKER]: keyFactsBlock(SERVICES),
      [PAGES_MARKER]: pagesBlock(APP_ROUTES),
      [NEWS_MARKER]: newsBlock(articles),
      [COMPANY_MARKER]: companyBlock(COMPANY),
      [CONTACT_MARKER]: contactBlock(COMPANY),
    },
    'public/llms.txt',
    [PAGES_MARKER],
  );
}

async function buildLlmsFullTxt(siteLastModified) {
  const template = await readFile(path.join(root, 'public', 'llms-full.txt'), 'utf8');
  const articles = getArticles();

  return fillTemplate(
    template,
    {
      [DATE_MARKER]: siteLastModified,
      [COMPANY_MARKER]: companyBlock(COMPANY),
      [CONTACT_MARKER]: contactBlock(COMPANY),
      [FULL_SERVICES_MARKER]: fullServicesBlock(SERVICES),
      [FULL_NEWS_MARKER]: fullNewsBlock(articles),
    },
    'public/llms-full.txt',
  );
}

function buildNotFoundPage() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
    <link rel="icon" type="image/png" href="/favicon-16x16.png" sizes="16x16" />
    <link rel="icon" type="image/png" href="/favicon-32x32.png" sizes="32x32" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <title>Page not found — PROPELLER</title>
    <meta name="robots" content="noindex" />
    <meta name="description" content="This page does not exist. Head back to PROPELLER." />
    <link rel="canonical" href="${SITE_URL}/" />
    <style>
      body { margin: 0; background: #0a0f1a; color: #fff; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; display: flex; align-items: center; justify-content: center; min-height: 100vh; text-align: center; }
      a { display: inline-block; margin-top: 2rem; background: #3533cd; color: #fff; text-decoration: none; padding: 1rem 2rem; border-radius: 999px; font-weight: 600; }
      a:hover { background: #008080; }
    </style>
  </head>
  <body>
    <main>
      <h1>404 — this page doesn’t exist.</h1>
      <p>PROPELLER’s Compass, Access, Growth and News are all one click away.</p>
      <a href="${SITE_URL}/">Back to PROPELLER</a>
    </main>
  </body>
</html>
`;
}

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
const buildDate = new Date().toISOString().slice(0, 10);
const tracker = createChangeTracker(root);
const targets = await buildTargets(tracker, buildDate);

await checkVercelRoutes(targets);
checkArticleEvidence(getArticles());
checkCompanyIdentity(COMPANY);

for (const target of targets) {
  const meta = findPageMeta(target.path);
  if (!meta) {
    throw new Error(`No metadata found for route ${target.path}`);
  }

  const appHtml = await render(target.path);
  const page = injectPage(template, appHtml, meta);

  const file = path.join(dist, fileForPath(target.path));
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page);

  console.log(`  prerendered  ${target.path}  ->  dist/${fileForPath(target.path)}`);
}

/**
 * The day the site itself last changed.
 *
 * It is what llms.txt prints as its "Last updated" line, and it keeps that
 * file — and its sitemap entry — still when a build changes nothing.
 */
const siteLastModified = latestDate(targets.map((target) => target.lastmod)) ?? buildDate;

/**
 * The two machine-readable files agents read are listed too: some crawlers
 * only ever look at the sitemap.
 */
const llmsTargets = [
  {
    path: '/llms.txt',
    lastmod: siteLastModified,
    changefreq: 'weekly',
    priority: '0.5',
    images: [],
  },
  {
    path: '/llms-full.txt',
    lastmod: siteLastModified,
    changefreq: 'weekly',
    priority: '0.5',
    images: [],
  },
];

await writeFile(path.join(dist, 'sitemap.xml'), sitemapXml([...targets, ...llmsTargets]));
await writeFile(path.join(dist, 'llms.txt'), await buildLlmsTxt(siteLastModified));
await writeFile(path.join(dist, 'llms-full.txt'), await buildLlmsFullTxt(siteLastModified));
await writeFile(path.join(dist, '404.html'), buildNotFoundPage());

console.log(`  sitemap.xml  ${targets.length + llmsTargets.length} urls`);
console.log('  prerender done');
