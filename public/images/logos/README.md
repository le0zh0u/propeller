# Partner logos

Files here are served as-is from the site root, e.g. `public/images/logos/aws.svg`
is served at `/images/logos/aws.svg`.

Naming: one file per brand, named after the brand's `slug` in
`src/sections/TrustedBySection.tsx`. SVG is preferred (crisp at any size, small);
PNG with a transparent background works too.

| Brand | File name |
| --- | --- |
| Volkswagen | `volkswagen.svg` |
| AWS | `aws.svg` |
| Alibaba | `alibaba.svg` |
| 杭州市开源人工智能基金会 | `hangzhou-open-source-ai-foundation.svg` |
| 临港集团 | `lingang-group.svg` |
| 上海对外经贸大学 | `shanghai-university-of-international-business-and-economics.svg` |
| Magnific | `magnific.svg` |
| 千问办公 | `qwen-office.svg` |
| Kiro | `kiro.svg` |
| Qoder | `qoder.svg` |
| Orbit Ventures | `orbit-ventures.svg` |
| EMQ | `emq.svg` |

Once a file is in place, add the matching `src: '/images/logos/<file>'` to the
brand entry in `src/sections/TrustedBySection.tsx`. Brands without a file show
their name as a wordmark instead.
