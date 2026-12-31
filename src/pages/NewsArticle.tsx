import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Linkedin } from 'lucide-react';
import { getArticle, formatDate, readingMinutes } from '../lib/news';
import { remarkCjkLineBreaks } from '../lib/remarkCjkLineBreaks';

const markdownComponents: Components = {
  a: ({ node: _node, ...props }) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="text-[#008080] underline underline-offset-4 hover:text-white transition-colors"
    />
  ),
  img: ({ node: _node, ...props }) => (
    <img {...props} loading="lazy" className="rounded-xl my-8 w-full" />
  ),
};

export default function NewsArticle() {
  const { slug = '' } = useParams();
  const article = getArticle(slug);
  // The Red Envelope card usually sits at the end of the body already —
  // showing it at the top as well would print the same picture twice.
  const coverInBody = article
    ? Boolean(article.cover) && article.body.includes(article.cover)
    : false;

  /*
    The closing CTA belongs to the page, not to the body — the body stays the
    original report, word for word. It only shows up when the story has a
    LinkedIn post to point at (`linkedinUrl`).
  */
  const linkedinPostTitle =
    article && article.linkedinTitle && article.linkedinTitle !== article.title
      ? article.linkedinTitle
      : '';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!article) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center px-6 pt-32">
        <div className="text-center">
          <h1 className="text-3xl md:text-5xl font-black text-white mb-6">Article not found.</h1>
          <Link
            to="/news"
            className="inline-flex items-center gap-2 bg-[#3533cd] text-white px-8 py-4 rounded-full font-semibold hover:bg-[#008080] transition-colors duration-300"
          >
            <ArrowLeft className="w-4 h-4" /> Back to all news
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a] pb-24 md:pb-32">
      <article className="max-w-3xl mx-auto px-6 pt-36 md:pt-48">
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-white/50 hover:text-[#008080] transition-colors duration-300 font-semibold mb-10"
        >
          <ArrowLeft className="w-4 h-4" /> All News
        </Link>

        {article.category && (
          <div className="mb-3">
            <span className="uppercase tracking-[0.3em] text-xs text-[#008080] font-semibold">
              {article.category}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3 mb-6 flex-wrap text-sm">
          <span className="text-slate-400">
            By <span className="text-slate-100 font-medium">{article.author}</span>
          </span>
          {article.date && (
            <>
              <span className="h-3 w-px bg-white/20" />
              <span className="text-slate-500">Published {formatDate(article.date)}</span>
            </>
          )}
          <span className="h-3 w-px bg-white/20" />
          <span className="text-slate-600">{readingMinutes(article.body)} min read</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-6">
          {article.title}
        </h1>

        {/*
          The excerpt is a teaser for the list page and the meta description —
          it is never printed above the body. The body IS the article: printing
          the excerpt here duplicated the opening sentence of every story.

          The source block lives at the very end of the page, not under the
          headline: a citation is the last thing a reader wants, not the first.
        */}

        {article.cover && !coverInBody && (
          <img
            src={article.cover}
            alt={article.coverAlt || article.title}
            className="w-full h-auto rounded-2xl mb-12"
          />
        )}

        <div className="news-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkCjkLineBreaks]} components={markdownComponents}>
            {article.body}
          </ReactMarkdown>
        </div>

        {article.video && (
          <figure className="mt-12">
            <video
              src={article.video}
              poster={article.cover || undefined}
              controls
              playsInline
              preload="metadata"
              className="w-full aspect-video rounded-2xl bg-black"
            />
            {article.videoCaption && (
              <figcaption className="mt-3 text-sm text-slate-500">{article.videoCaption}</figcaption>
            )}
          </figure>
        )}

        {article.linkedinUrl && (
          <a
            href={article.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-12 flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-[#008080]/50 hover:bg-white/[0.06]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#008080]/15">
              <Linkedin className="h-5 w-5 text-[#008080]" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-semibold leading-relaxed text-white md:text-lg">
                Have your own thoughts? Get social on LinkedIn! We'd love to hear your take.
              </span>
              {linkedinPostTitle && (
                <span className="mt-2 block text-sm text-slate-400">{linkedinPostTitle}</span>
              )}
            </span>
          </a>
        )}

        {article.sourceUrl && (
          <div className="mt-12 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3">
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold mb-1.5">
              Source
            </div>
            {article.source && <div className="text-sm text-slate-300 mb-1">{article.source}</div>}
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-[#008080] hover:text-white transition-colors break-all"
            >
              {article.sourceUrl}
            </a>
          </div>
        )}

        <Link
          to="/news"
          className="mt-12 inline-flex items-center gap-3 bg-[#3533cd] text-white px-8 py-4 rounded-full font-semibold hover:bg-[#008080] transition-colors duration-300"
        >
          <ArrowLeft className="w-4 h-4" /> Back to all news
        </Link>
      </article>
    </div>
  );
}
