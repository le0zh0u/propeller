/**
 * When a page last really changed.
 *
 * `lastmod` in a sitemap is a promise: "this page's content changed on this day".
 * The old build wrote the build date into every entry, which meant every deploy
 * told the whole web "I updated everything today" — a signal that decays to
 * zero the moment it stops being true.
 *
 * So the date comes from the files that actually produce the page:
 *
 *   - committed files  -> the day the commit landed (stable across a fresh
 *     clone, so a CI build does not rewrite history);
 *   - locally edited files -> the day the file was last written, because the
 *     HTML that is about to go out does contain those edits.
 *
 * When git is not available (an exported tarball, a build container without the
 * repository) the file's own timestamp is used instead.
 */

import { execFileSync } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';

/**
 * Files that shape every page of the site.
 *
 * They carry text, metadata or structured data, so a change to any of them is
 * a change to every page. Styling files are deliberately not here: a colour
 * tweak is not a content change, and pretending otherwise is the same noise
 * this module exists to remove.
 */
const SHARED_SOURCES = [
  'index.html',
  'src/lib/seo.ts',
  'src/content/site.ts',
  'src/routes.ts',
  'src/sections/FooterSection.tsx',
];

/**
 * The page component behind each route.
 *
 * A route that is not listed here is resolved by its name instead — see
 * `resolveRouteSources` — so a page added later is picked up without anyone
 * having to remember to update this file.
 */
const PAGE_SOURCES = {
  '/compass': ['src/pages/Compass.tsx'],
  '/access': ['src/pages/Access.tsx'],
  '/growth': ['src/pages/Growth.tsx'],
  '/our-story': ['src/pages/OurStory.tsx'],
  '/news': ['src/pages/News.tsx', 'src/lib/news.ts'],
  // The three legal pages all read from the same content file, so a change to
  // the wording is a change to all three of them.
  '/privacy-policy': ['src/pages/PrivacyPolicy.tsx', 'src/content/legal.ts'],
  '/terms-of-use': ['src/pages/TermsOfUse.tsx', 'src/content/legal.ts'],
  '/cookie-settings': ['src/pages/CookieSettings.tsx', 'src/content/legal.ts'],
};

/** Everything a published article is rendered from, besides the article itself. */
const ARTICLE_SOURCES = [
  'src/pages/NewsArticle.tsx',
  'src/lib/news.ts',
  'src/content/news/entities.ts',
];

/** '/our-story' -> 'OurStory' */
function pascalCase(pathname) {
  return pathname
    .split('/')
    .filter(Boolean)
    .map((segment) => segment.split('-').map(piece => piece.charAt(0).toUpperCase() + piece.slice(1)).join(''))
    .join('');
}

function runGit(root, args) {
  try {
    return execFileSync('git', args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

/**
 * A tracker that answers "when did this file last change?" and "which files
 * produce this route?".
 *
 * Git is asked once for the working tree status and then once per file, so a
 * build with a few dozen source files stays a few dozen cheap calls.
 */
export function createChangeTracker(root) {
  const hasGit = runGit(root, ['rev-parse', '--git-dir']) !== null;

  /** Files with local edits — their on-disk version is what gets built. */
  const dirty = new Set();
  if (hasGit) {
    const status = runGit(root, ['status', '--porcelain', '--untracked-files=all']);
    for (const line of (status ?? '').split('\n')) {
      if (!line.trim()) continue;
      let file = line.slice(3).trim();
      // A rename reads "old -> new"; the new path is the one that exists.
      if (file.includes(' -> ')) file = file.split(' -> ').pop().trim();
      dirty.add(file);
    }
  }

  const cache = new Map();
  const existsCache = new Map();

  async function exists(relativePath) {
    if (existsCache.has(relativePath)) return existsCache.get(relativePath);
    let found = false;
    try {
      await stat(path.join(root, relativePath));
      found = true;
    } catch {
      found = false;
    }
    existsCache.set(relativePath, found);
    return found;
  }

  /** Every file in a directory with one of the given extensions. */
  async function filesIn(relativeDir, extensions) {
    let entries = [];
    try {
      entries = await readdir(path.join(root, relativeDir));
    } catch {
      return [];
    }
    return entries
      .filter((name) => extensions.some((extension) => name.endsWith(extension)))
      .map((name) => `${relativeDir}/${name}`);
  }

  const tracker = {
    exists,

    /**
     * The day this file last changed, as YYYY-MM-DD, or null when the file
     * cannot be found at all.
     */
    async lastChanged(relativePath) {
      if (cache.has(relativePath)) return cache.get(relativePath);

      let date = null;

      if (hasGit) {
        date = runGit(root, ['log', '-1', '--format=%cs', '--', relativePath]) || null;
      }

      // A file with local edits is built from what is on disk, so the disk's
      // own date is the honest answer.
      if (!date || dirty.has(relativePath)) {
        try {
          const info = await stat(path.join(root, relativePath));
          const modified = info.mtime.toISOString().slice(0, 10);
          if (!date || modified > date) date = modified;
        } catch {
          // The file does not exist — keep whatever git said, if anything.
        }
      }

      cache.set(relativePath, date);
      return date;
    },

    /**
     * The files that produce one route.
     *
     * Known routes use their own list. A route added later is matched by its
     * name — '/privacy' looks for src/pages/Privacy.tsx — so a new page is
     * dated correctly without a hand-written entry.
     */
    async resolveRouteSources(pathname) {
      const sources = [...SHARED_SOURCES];

      if (pathname === '/') {
        sources.push('src/pages/Home.tsx');
        sources.push(...(await filesIn('src/sections', ['.tsx'])));
        return sources;
      }

      const explicit = PAGE_SOURCES[pathname];
      if (explicit) {
        sources.push(...explicit);
        return sources;
      }

      const name = pascalCase(pathname);
      for (const candidate of [
        `src/pages/${name}.tsx`,
        `src/pages/${name}.ts`,
        `src/pages/${pathname.slice(1)}.tsx`,
      ]) {
        if (await exists(candidate)) sources.push(candidate);
      }

      return sources;
    },

    /** The files behind a published article, besides its own Markdown file. */
    articleSources() {
      return [...SHARED_SOURCES, ...ARTICLE_SOURCES];
    },
  };

  return tracker;
}
