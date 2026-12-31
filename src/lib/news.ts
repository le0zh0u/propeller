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
  /**
   * The Markdown file this article is built from, relative to the project
   * root — `src/content/news/<file>.md`.
   *
   * The sitemap reads it to work out the day the story last changed, so the
   * file path travels with the article instead of being guessed later.
   */
  sourceFile: string;
  date: string;
  /** When the article was last edited. Falls back to `date`. */
  dateModified: string;
  company: string;
  category: string;
  /** Who wrote it. Defaults to the desk that publishes this column. */
  author: string;
  authorType: 'organization' | 'person';
  authorTitle: string;
  authorUrl: string;
  source: string;
  sourceUrl: string;
  excerpt: string;
  cover: string;
  coverAlt: string;
  tags: string[];
  video: string;
  videoCaption: string;
  /** The LinkedIn post that carries this story. The page's closing CTA links to it. */
  linkedinUrl: string;
  /** Headline of that LinkedIn post. Defaults to the article headline. */
  linkedinTitle: string;
  body: string;
}

/** The byline every article carries unless it names its own author. */
export const DEFAULT_AUTHOR = 'PROPELLER';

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

/**
 * Turns a headline into the URL segment of the article page:
 * "The most useful humanoid in a factory may not need legs." ->
 * "the-most-useful-humanoid-in-a-factory-may-not-need-legs".
 *
 * Letters and digits of any language are kept, so a Chinese headline stays
 * readable in the address bar instead of collapsing into an empty slug.
 */
function slugify(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['‘’ʼ]/g, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

function toArticle(filePath: string, raw: string): NewsArticle | null {
  const fileName = filePath.split('/').pop() ?? '';
  if (!fileName.toLowerCase().endsWith('.md')) return null;
  if (fileName.startsWith('_') || fileName.toLowerCase() === 'readme.md') return null;

  const { data, body } = parseFrontmatter(raw);
  const baseName = fileName.replace(/\.md$/i, '');
  const title = (data.title || 'Untitled').trim();

  // The address of an article is its headline. `slug:` in the frontmatter
  // overrides it when a different URL is wanted.
  const slug = (data.slug || slugify(title) || baseName).trim();
  if (!slug) return null;

  const date = (data.date || baseName.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] || '').trim();

  const tags = (data.tags || '')
    .split(/[,、]/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    slug,
    title,
    sourceFile: `src/content/news/${fileName}`,
    date,
    dateModified: (data.datemodified || data['date-modified'] || '').trim(),
    company: (data.company || '').trim(),
    category: (data.category || '').trim(),
    author: (data.author || DEFAULT_AUTHOR).trim(),
    authorType: (data.authortype || data['author-type'] || 'organization').trim() === 'person'
      ? 'person'
      : 'organization',
    authorTitle: (data.authortitle || data['author-title'] || '').trim(),
    authorUrl: (data.authorurl || data['author-url'] || '').trim(),
    source: (data.source || '').trim(),
    sourceUrl: (data.sourceurl || data['source-url'] || '').trim(),
    excerpt: (data.excerpt || data.summary || data.description || '').trim(),
    cover: (data.cover || data.image || '').trim(),
    coverAlt: (data.coveralt || data['cover-alt'] || '').trim(),
    tags,
    video: (data.video || data.videourl || data['video-url'] || '').trim(),
    videoCaption: (data.videocaption || data['video-caption'] || '').trim(),
    linkedinUrl: (data.linkedinurl || data['linkedin-url'] || '').trim(),
    linkedinTitle: (data.linkedintitle || data['linkedin-title'] || '').trim(),
    body,
  };
}

/** All published articles, newest first. */
export function getArticles(): NewsArticle[] {
  const articles = Object.entries(rawModules)
    .map(([filePath, raw]) => toArticle(filePath, raw))
    .filter((article): article is NewsArticle => article !== null);

  // Two headlines can slugify to the same address — keep every page reachable.
  const used = new Set<string>();
  for (const article of articles) {
    if (!used.has(article.slug)) {
      used.add(article.slug);
      continue;
    }
    const suffix = article.date ? `-${article.date}` : '';
    let candidate = `${article.slug}${suffix}`;
    let counter = 2;
    while (used.has(candidate)) candidate = `${article.slug}${suffix}-${counter++}`;
    article.slug = candidate;
    used.add(candidate);
  }

  return articles.sort((a, b) => {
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

/**
 * The article body as plain text.
 *
 * Used to publish the whole article inside the structured data, so an engine
 * that reads the text gets the story instead of a teaser.
 */
export function plainText(markdown: string): string {
  return markdown
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // images -> their alt text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> their link text
    .replace(/`([^`]+)`/g, '$1') // inline code
    .replace(/^#{1,6}\s+/gm, '') // heading markers
    .replace(/^\s*>\s?/gm, '') // block quotes
    .replace(/^\s*[-*+]\s+/gm, '') // bullets
    .replace(/^\s*\d+\.\s+/gm, '') // numbered list
    .replace(/\*\*|__|~~/g, '') // bold / underline / strikethrough
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Word count — Chinese characters count as one word each. */
export function countWords(text: string): number {
  const chineseCharacters = (text.match(/[\u3400-\u9fff]/g) ?? []).length;
  const words = text.replace(/[\u3400-\u9fff]/g, ' ').split(/\s+/).filter(Boolean).length;
  return chineseCharacters + words;
}

/** The language the article is written in. */
export function articleLanguage(body: string): string {
  const chineseCharacters = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const latinLetters = (body.match(/[a-zA-Z]/g) ?? []).length;
  return chineseCharacters > latinLetters ? 'zh-CN' : 'en';
}
