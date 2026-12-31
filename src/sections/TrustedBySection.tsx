import type { CSSProperties } from 'react';

/**
 * "TRUSTED BY LEADING BRANDS WORLDWIDE" — a single row of partner logos
 * scrolling on its own.
 *
 * Logo files live in `public/images/logos/`. Drop a file there named after the
 * brand's `slug` (PNG with a transparent background) and add the matching
 * `src` to the entry below. A brand without a file renders its name as a
 * wordmark, so the row never shows a broken image while the assets are still
 * coming in.
 *
 * The logo files are white silhouettes, each cropped to the part of the
 * artwork that carries the brand name and scaled so that name lands at the
 * same height on screen. A logo whose art stacks a mark above or below the
 * name needs a taller box to keep that name readable, so each brand carries
 * its own `scale`.
 */

type Brand = {
  /** Name shown to screen readers, and the wordmark drawn until a file exists. */
  name: string;
  /** File name stem under public/images/logos/. */
  slug: string;
  /** Path under public/ once the logo file is in place. */
  src?: string;
  /**
   * Size multiplier for the logo file. Every file is scaled so the NAME it
   * carries lands at the same height; logos whose artwork stacks a mark above
   * or below the name need a bigger box to keep that name readable, so they
   * carry a scale of their own.
   */
  scale?: number;
};

const brands: Brand[] = [
  { name: 'Volkswagen', slug: 'volkswagen', src: '/images/logos/volkswagen.png', scale: 1.28 },
  { name: 'AWS', slug: 'aws', src: '/images/logos/aws.png', scale: 1.903 },
  { name: 'Alibaba Cloud', slug: 'alibaba', src: '/images/logos/alibaba.png', scale: 1.028 },
  {
    name: '杭州市开源人工智能基金会',
    slug: 'hangzhou-open-source-ai-foundation',
    src: '/images/logos/hangzhou-open-source-ai-foundation.png',
    scale: 1.042,
  },
  { name: '临港集团', slug: 'lingang-group', src: '/images/logos/lingang-group.png', scale: 2.444 },
  {
    name: '上海对外经贸大学',
    slug: 'shanghai-university-of-international-business-and-economics',
    src: '/images/logos/shanghai-university-of-international-business-and-economics.png',
    scale: 2,
  },
  { name: 'Magnific', slug: 'magnific', src: '/images/logos/magnific.png', scale: 2.778 },
  { name: '千问办公', slug: 'qwen-office', src: '/images/logos/qwen-office.png', scale: 1.486 },
  { name: 'Kiro', slug: 'kiro', src: '/images/logos/kiro.png', scale: 1 },
  { name: 'Qoder', slug: 'qoder', src: '/images/logos/qoder.png', scale: 1.014 },
  { name: 'Orbit Ventures', slug: 'orbit-venturies', src: '/images/logos/orbit-ventures.png', scale: 1.694 },
  { name: 'EMQ', slug: 'emq', src: '/images/logos/emq.png', scale: 1.014 },
  { name: '上海仪电集团', slug: 'inesa', src: '/images/logos/inesa.png', scale: 2.111 },
  { name: '开立医疗 SonoScape', slug: 'sonoscape', src: '/images/logos/sonoscape.png', scale: 1.014 },
  { name: '长三角绿洲智谷·赵巷', slug: 'zhaoxiang', src: '/images/logos/zhaoxiang.png', scale: 3.333 },
];

function BrandSlot({ brand }: { brand: Brand }) {
  return (
    <li className="flex shrink-0 items-center justify-center px-8 md:px-12">
      {brand.src ? (
        <img
          src={brand.src}
          alt={brand.name}
          loading="lazy"
          style={{ '--logo-scale': brand.scale ?? 1 } as CSSProperties}
          className="w-auto max-w-[300px] object-contain opacity-60 transition-opacity duration-300 hover:opacity-100"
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
