/**
 * News content loader.
 *
 * Every Markdown file in `src/content/news/` becomes one article.
 * Drop a new file into that folder, fill in the frontmatter, and it shows up
 * on /news automatically — there is no index file to keep in sync.
 *
 * Files starting with `_` and README.md are ignored (useful for templates).
 */

export interface NewsArticle {
  slug: string;
  title: string;
  date: string;
  company: string;
  category: string;
  source: string;
  sourceUrl: string;
  excerpt: string;
  cover: string;
  tags: string[];
  body: string;
}

const rawModules = import.meta.glob('../content/news/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const FRONTMATTER_PATTERN = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?([\s\S]*)$/;

function stripQuotes(value: string): string {
  if (value.length >= 2) {
    const first = value[0];
    const last = value[value.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return value.slice(1, -1);
    }
  }
  return value;
}

function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const match = raw.match(FRONTMATTER_PATTERN);
  if (!match) return { data: {}, body: raw.trim() };

  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const separator = trimmed.indexOf(':');
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim().toLowerCase();
    if (!key) continue;

    data[key] = stripQuotes(trimmed.slice(separator + 1).trim());
  }

  return { data, body: (match[2] ?? '').trim() };
}

function toArticle(filePath: string, raw: string): NewsArticle | null {
  const fileName = filePath.split('/').pop() ?? '';
  if (!fileName.toLowerCase().endsWith('.md')) return null;
  if (fileName.startsWith('_') || fileName.toLowerCase() === 'readme.md') return null;

  const { data, body } = parseFrontmatter(raw);
  const baseName = fileName.replace(/\.md$/i, '');
  const slug = (data.slug || baseName).trim();
  if (!slug) return null;

  const date = (data.date || baseName.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] || '').trim();

  const tags = (data.tags || '')
    .split(/[,、]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    slug,
    title: (data.title || 'Untitled').trim(),
    date,
    company: (data.company || '').trim(),
    category: (data.category || '').trim(),
    source: (data.source || '').trim(),
    sourceUrl: (data.sourceurl || data['source-url'] || '').trim(),
    excerpt: (data.excerpt || data.summary || data.description || '').trim(),
    cover: (data.cover || data.image || '').trim(),
    tags,
    body,
  };
}

/** All published articles, newest first. */
export function getArticles(): NewsArticle[] {
  return Object.entries(rawModules)
    .map(([filePath, raw]) => toArticle(filePath, raw))
    .filter((article): article is NewsArticle => article !== null)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return a.title.localeCompare(b.title);
    });
}

export function getArticle(slug: string): NewsArticle | undefined {
  return getArticles().find((article) => article.slug === slug);
}

export function formatDate(date: string): string {
  if (!date) return '';
  const [year, month, day] = date.split('-').map((value) => Number(value));
  if (!year || !month || !day) return date;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

/** Rough reading time, aware of both latin words and Chinese characters. */
export function readingMinutes(body: string): number {
  const chineseCharacters = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const words = body.replace(/[\u3400-\u9fff]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(chineseCharacters / 400 + words / 200));
}
