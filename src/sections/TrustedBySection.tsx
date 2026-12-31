/**
 * "TRUSTED BY LEADING BRANDS WORLDWIDE" — a single row of partner logos
 * scrolling on its own.
 *
 * Logo files live in `public/images/logos/`. Drop a file there named after the
 * brand's `slug` (SVG preferred, PNG works) and add the matching `src` to the
 * entry below. A brand without a file renders its name as a wordmark, so the
 * row never shows a broken image while the assets are still coming in.
 */

type Brand = {
  /** Name shown to screen readers, and the wordmark drawn until a file exists. */
  name: string;
  /** File name stem under public/images/logos/. */
  slug: string;
  /** Path under public/ once the logo file is in place. */
  src?: string;
};

const brands: Brand[] = [
  { name: 'Volkswagen', slug: 'volkswagen' },
  { name: 'AWS', slug: 'aws' },
  { name: 'Alibaba', slug: 'alibaba' },
  { name: '杭州市开源人工智能基金会', slug: 'hangzhou-open-source-ai-foundation' },
  { name: '临港集团', slug: 'lingang-group' },
  { name: '上海对外经贸大学', slug: 'shanghai-university-of-international-business-and-economics' },
  { name: 'Magnific', slug: 'magnific' },
  { name: '千问办公', slug: 'qwen-office' },
  { name: 'Kiro', slug: 'kiro' },
  { name: 'Qoder', slug: 'qoder' },
  { name: 'Orbit Ventures', slug: 'orbit-ventories' },
  { name: 'EMQ', slug: 'emq' },
];

function BrandSlot({ brand }: { brand: Brand }) {
  return (
    <li className="flex shrink-0 items-center justify-center px-8 md:px-12">
      {brand.src ? (
        <img
          src={brand.src}
          alt={brand.name}
          loading="lazy"
          className="h-7 md:h-9 w-auto max-w-[180px] object-contain opacity-60 transition-opacity duration-300 hover:opacity-100"
        />
      ) : (
        <span className="whitespace-nowrap text-sm md:text-lg font-bold tracking-[0.12em] text-white/55 transition-colors duration-300 hover:text-white">
          {brand.name}
        </span>
      )}
    </li>
  );
}

export default function TrustedBySection() {
  // Two identical lists side by side: the track slides exactly half its own
  // width, so the row loops forever without a visible seam.
  return (
    <section id="trusted-by" aria-label="Trusted by leading brands worldwide" className="bg-[#0a0f1a] border-y border-white/5 py-14 md:py-16">
      <p className="text-center font-mono uppercase tracking-[0.3em] text-[10px] md:text-xs text-slate-400 mb-9 md:mb-11 px-6">
        Trusted by leading brands worldwide
      </p>
      <div className="logo-marquee">
        <div className="logo-marquee__track flex w-max items-center">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {brands.map((brand) => (
                <BrandSlot key={brand.slug} brand={brand} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
