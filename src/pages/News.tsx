import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper } from 'lucide-react';
import { getArticles, formatDate, readingMinutes } from '../lib/news';

export default function News() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.title = 'News — PROPELLER';
  }, []);

  const articles = getArticles();

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      {/* Hero */}
      <section className="relative pt-36 md:pt-48 pb-14 md:pb-20">
        <div className="max-w-7xl mx-auto px-6">
          <span className="uppercase tracking-[0.3em] text-sm text-[#008080] font-semibold mb-4 block">
            Newsroom
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6 max-w-4xl">
            The Latest From China&apos;s Tech Frontier.
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl">
            Weekly coverage of the Chinese technology companies we keep an eye on — what they
            shipped, who backed them, and why it matters for the global market.
          </p>
          <div className="mt-8 flex items-center gap-4 text-sm text-white/40">
            <span className="uppercase tracking-[0.2em] font-semibold">
              {articles.length} {articles.length === 1 ? 'article' : 'articles'}
            </span>
            <span className="h-px w-12 bg-white/20" />
            <span>Updated weekly</span>
          </div>
        </div>
      </section>

      {/* Article list */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-7xl mx-auto px-6">
          {articles.length === 0 ? (
            <div className="border border-dashed border-white/15 rounded-2xl py-20 px-6 text-center">
              <Newspaper className="w-8 h-8 text-white/30 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-white mb-2">No articles published yet.</h2>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                Drop a Markdown file into <span className="text-[#008080]">src/content/news/</span>{' '}
                and it appears here automatically.
              </p>
            </div>
          ) : (
            <div className="border-t border-white/10">
              {articles.map((article) => (
                <Link
                  key={article.slug}
                  to={`/news/${article.slug}`}
                  className="group grid md:grid-cols-12 gap-4 md:gap-8 py-8 md:py-10 border-b border-white/10 hover:bg-white/[0.02] transition-colors duration-300"
                >
                  <div className="md:col-span-2">
                    <div className="text-sm uppercase tracking-[0.2em] text-slate-500 font-semibold">
                      {formatDate(article.date)}
                    </div>
                    {article.company && (
                      <div className="text-sm text-slate-400 mt-1">{article.company}</div>
                    )}
                  </div>

                  <div className="md:col-span-7">
                    <div className="flex items-center gap-4 mb-3 flex-wrap">
                      {article.category && (
                        <span className="uppercase tracking-[0.2em] text-xs text-[#008080] font-semibold">
                          {article.category}
                        </span>
                      )}
                      <span className="text-xs text-slate-600">
                        {readingMinutes(article.body)} min read
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-white leading-snug group-hover:text-[#008080] transition-colors duration-300">
                      {article.title}
                    </h2>
                    {article.excerpt && (
                      <p className="mt-3 text-slate-400 leading-relaxed">{article.excerpt}</p>
                    )}
                  </div>

                  <div className="md:col-span-3 flex md:justify-end items-start">
                    {article.cover ? (
                      <img
                        src={article.cover}
                        alt=""
                        loading="lazy"
                        className="w-full md:w-44 aspect-[4/3] object-cover rounded-xl"
                      />
                    ) : (
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-white/60 group-hover:text-[#008080] transition-colors duration-300">
                        Read
                        <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
