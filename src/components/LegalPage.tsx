import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { LegalDocument } from '../content/legal';

/**
 * The shared layout for the three legal pages.
 *
 * They all read the same way: a title, a line saying what the page is for, the
 * date the text last changed, and then the sections. One component means the
 * three pages cannot drift apart in type, spacing or wording of the header.
 *
 * `action` is the one control a page may bring along — it sits under the
 * intro, in the context of the text it belongs to, rather than floating over
 * the page as a second way into the same thing.
 */
export default function LegalPage({
  document,
  action,
}: {
  document: LegalDocument;
  action?: ReactNode;
}) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      {/* Header */}
      <section className="relative pt-36 md:pt-48 pb-12 md:pb-16">
        <div className="max-w-4xl mx-auto px-6">
          <span className="uppercase tracking-[0.3em] text-sm text-[#008080] font-semibold mb-4 block">
            Legal
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-white leading-tight mb-6">
            {document.title}
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl">{document.intro}</p>
          {action && <div className="mt-8">{action}</div>}
          <div className="mt-8 flex items-center gap-4 text-sm text-white/40">
            <span className="uppercase tracking-[0.2em] font-semibold">Last updated</span>
            <span className="h-px w-12 bg-white/20" />
            <span>{document.updated}</span>
          </div>
        </div>
      </section>

      {/* The document */}
      <section className="pb-24 md:pb-32">
        <div className="max-w-4xl mx-auto px-6">
          {document.sections.map((section) => (
            <div key={section.heading} className="mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5">
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="text-slate-400 leading-relaxed mb-4">
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-6 space-y-2 text-slate-400 leading-relaxed mt-2">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          {/* The other two pages, so nothing here is a dead end */}
          <div className="mt-16 pt-8 border-t border-white/10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <Link
              to="/privacy-policy"
              className="text-[#008080] hover:text-white transition-colors duration-200"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-of-use"
              className="text-[#008080] hover:text-white transition-colors duration-200"
            >
              Terms of Use
            </Link>
            <Link
              to="/cookie-settings"
              className="text-[#008080] hover:text-white transition-colors duration-200"
            >
              Cookie Settings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
