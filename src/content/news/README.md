# News content — how to publish an article

**This is the folder you drop articles into.** One Markdown file = one article.

## Weekly routine

1. Copy `_template.md` → rename it to `2026-12-21-your-story-slug.md`
   (the `YYYY-MM-DD-` prefix sets the publish date).
2. Fill in the frontmatter at the top (title, date, company, category, source…).
3. Write the article body in Markdown, in whatever language the article is written in.
   The site keeps your text as-is — English chrome, original-language body.
4. Optional: put a cover image in `public/images/news/` and point to it with `cover:`.
5. Save. Run `pnpm build`. The article appears on `/news` automatically, newest first,
   and gets its own page at `/news/<the-headline-as-a-slug>`.

There is no index file to update — the list is generated from whatever is in this folder.

> **The URL comes from the headline.** `The most useful humanoid in a factory may not need legs.`
> becomes `/news/the-most-useful-humanoid-in-a-factory-may-not-need-legs`. The file name
> only decides the publish date. Add `slug:` in the frontmatter to force a different address.

> Running `pnpm dev`? The article list is collected when the dev server starts, so restart it
> (or just run `pnpm build`) after adding a new file.

> Running `pnpm build` also pre-renders every page to static HTML (see `scripts/prerender.mjs`),
> so each article URL answers with its full text even to crawlers that never run JavaScript.
> The generated `dist/sitemap.xml` and `dist/llms.txt` pick the new article up automatically.

## Frontmatter fields

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Headline shown on the list and at the top of the article. |
| `date` | recommended | `YYYY-MM-DD`. Falls back to the filename prefix, then to no date. |
| `company` | optional | The company the story is about. It goes into the structured data, not onto the page — register it in `entities.ts` so AI engines can match the Chinese name. |
| `category` | optional | Free text, e.g. `Funding`, `Robotics`, `Going Global`. |
| `author` | optional | Who wrote it. Defaults to `PROPELLER`. |
| `authorType` | optional | `organization` (default) or `person`. Add `authorTitle` and `authorUrl` for a named analyst. |
| `source` | **required** | Where the facts came from, e.g. `36Kr`, `IT桔子`. |
| `sourceUrl` | **required** | The original article, as a plain URL. Shown on the page and used as the citation. |
| `excerpt` | recommended | One or two sentences. Shown on the list page, in the meta description and in `llms.txt`. It is **not** printed at the top of the article — see the rules below. |
| `cover` | optional | Path to an image, e.g. `/images/news/unitree.jpg`. Used as the social preview and as the article's own picture. Leave it out when the original carries no picture — the article then shows none. The list page never shows a thumbnail. |
| `coverAlt` | recommended | One line describing the picture. |
| `video` | optional | Path to an mp4/webm in `public/`. Rendered as a player at the end of the article. |
| `videoCaption` | optional | One line under the player, e.g. where and when it was filmed. |
| `tags` | optional | Comma separated, e.g. `robotics, funding`. |
| `linkedinUrl` | optional | The LinkedIn post that carries this story. The page ends with a CTA linking to it. Without it, no CTA is printed. |
| `linkedinTitle` | optional | Headline of that LinkedIn post. Defaults to the article headline; it is only shown when the two differ. |
| `slug` | optional | Override the URL. By default the address is built from `title`. |

> `source` and `sourceUrl` are required — the build fails without them.
> An article that cannot be traced back to its original report is a claim nobody
> can check, and an AI engine will not quote it.

## House rules for the folder

- Files starting with `_` are ignored — use them for drafts and templates.
- `README.md` is ignored too.
- Articles are listed newest first. Two articles with the same date are sorted by title.

## House rules for the body

The body is the article. The page around it stays English; the body carries the
original report's own wording and structure.

> The publishing workflow an agent follows — what to ask the user for before
> publishing, and the bold rule — is written up in the project root
> [`AGENTS.md`](../../AGENTS.md).

- **The excerpt is not printed above the body.** It is a teaser for the list
  page, the meta description and `llms.txt`. Printing it as a lede duplicated
  the opening sentence of every story — the sentence then appeared twice on the
  page, and once in the structured data.
- **The body is the original, word for word.** Every word of the piece you
  handed over goes in — including the closing question, the "Follow PROPELLER…"
  line and the hashtag line. Do not cut them, do not rewrite them, do not add a
  paragraph of your own. The only thing that is not repeated in the body is the
  headline itself: the page prints it as the `<h1>` above the text.
- **Do not invent subheadings.** If the original report has section headings,
  keep them. If it does not, do not add any. Chopping a continuous report into
  headings splits one fact across several chunks, and a chunk that loses its
  subject can get quoted with the wrong company attached to it.
- **Bold only what the original bolds.** No bold, no block quotes, no footnote
  markers added for emphasis.
- **Never write a CTA into the body.** The one CTA the page carries —
  *"Have your own thoughts? Get social on LinkedIn! We'd love to hear your
  take."* — is printed by the page itself at the very end and links to the
  story's own LinkedIn post (`linkedinUrl`). You never write it into the body.
- **The picture goes inside the body**, where the original put it. There is no
  separate cover element above the text. If the original carries no picture,
  the article carries none — leave `cover` empty. The list page never shows a
  thumbnail; every card ends with a plain "Read" link.
- **The URL is the headline**, so the slug is the headline in lowercase words
  separated by dashes.
