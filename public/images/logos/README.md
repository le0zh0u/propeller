# Partner logos

Files here are served as-is from the site root, e.g. `public/images/logos/aws.png`
is served at `/images/logos/aws.png`.

Naming: one file per brand, named after the brand's `slug` in
`src/sections/TrustedBySection.tsx`.

**Format: PNG with a transparent background.** Every file is a **white
silhouette** — the artwork recoloured to solid white on transparency — with
the background knocked out. White pockets sealed inside a mark (the VW
roundel, the university seal) are punched out so they do not read as solid
blocks.

**Each file is cropped to the part that carries the brand name, and scaled so
that name lands at the same height on screen.** A logo whose artwork stacks a
mark above or below the name (AWS with its smile, Magnific, 临港集团) would
otherwise shrink its name to a few pixels next to a single-line wordmark.
Because those logos need a taller box to keep the name readable, every brand
carries its own `scale` in `TrustedBySection.tsx`, and `.logo-marquee img` in
`src/index.css` turns that into the rendered height.

| Brand | File name | Name shown in |
| --- | --- | --- |
| Volkswagen | `volkswagen.png` | the roundel |
| AWS | `aws.png` | "aws" + smile arrow |
| Alibaba Cloud | `alibaba.png` | mark + "Alibaba Cloud" |
| 杭州市开源人工智能基金会 | `hangzhou-open-source-ai-foundation.png` | mark + "HOAIF" |
| 临港集团 | `lingang-group.png` | swirl + LINGANG GROUP + 临港集团 |
| 上海对外经贸大学 | `shanghai-university-of-international-business-and-economics.png` | the seal |
| Magnific | `magnific.png` | the black disc: M + Magnific |
| 千问办公 | `qwen-office.png` | mark + 千问办公 |
| Kiro | `kiro.png` | the outlined KIRO wordmark |
| Qoder | `qoder.png` | mark + Qoder |
| Orbit Ventures | `orbit-ventures.png` | ORBIT VENTURES |
| EMQ | `emq.png` | EMQ |
| 上海仪电集团 | `inesa.png` | INESA + 上海仪电 |
| 开立医疗 SonoScape | `sonoscape.png` | SonoScape 开立 |
| 长三角绿洲智谷·赵巷 | `zhaoxiang.png` | mark + 长三角绿洲智谷·赵巷 + English |

Source of the artwork: the partner logo sheet `未命名表格.xlsx` (rows 1–14),
the supplied park photo for 长三角绿洲智谷·赵巷 and the supplied 临港集团
artwork (swirl + LINGANG GROUP + 临港集团), cut out of the images, plus the
supplied KIRO wordmark and Magnific disc.

A brand without a file shows its name as a wordmark instead, so adding a new
partner never breaks the row.
