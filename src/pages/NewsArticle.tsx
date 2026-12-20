import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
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
  const articleTitle = article?.title;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    document.title = articleTitle ? `${articleTitle} — PROPELLER` : 'News — PROPELLER';
  }, [articleTitle]);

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

        <div className="flex items-center gap-4 mb-6 flex-wrap">
          {article.category && (
            <span className="uppercase tracking-[0.3em] text-xs text-[#008080] font-semibold">
              {article.category}
            </span>
          )}
          {article.company && <span className="text-sm text-slate-400">{article.company}</span>}
          {article.date && (
            <>
              <span className="h-3 w-px bg-white/20" />
              <span className="text-sm text-slate-500">{formatDate(article.date)}</span>
            </>
          )}
          <span className="text-sm text-slate-600">{readingMinutes(article.body)} min read</span>
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-white leading-tight mb-6">
          {article.title}
        </h1>

        {article.excerpt && (
          <p className="text-lg md:text-xl text-slate-300 leading-relaxed mb-10">{article.excerpt}</p>
        )}

        {article.cover && (
          <img
            src={article.cover}
            alt=""
            className="w-full aspect-[16/9] object-cover rounded-2xl mb-12"
          />
        )}

        <div className="news-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm, remarkCjkLineBreaks]} components={markdownComponents}>
            {article.body}
          </ReactMarkdown>
        </div>

        {article.source && (
          <div className="mt-14 pt-8 border-t border-white/10 text-sm text-slate-500">
            {article.sourceUrl ? (
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#008080] hover:text-white transition-colors font-semibold"
              >
                Read the original on {article.source} <ArrowUpRight className="w-4 h-4" />
              </a>
            ) : (
              <span>Source: {article.source}</span>
            )}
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
