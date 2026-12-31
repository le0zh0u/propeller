# PROPELLER GEO — agent notes

## Change rules: backend yes, frontend ask first

**Backend code (server, build pipeline, content schema, data, scripts) is
yours to change without asking. Anything the user sees on the front end —
pages, components, templates, styles, layout, copy shown on screen — is
not.**

Before touching front-end code, stop and ask the user what they want.
Wait for the answer. Do not bundle a front-end change into a larger task
"to save a round trip", and do not treat a front-end edit as a detail
while implementing a backend change. If a backend change forces a
front-end change to work, describe the front-end part first and get
approval.

When in doubt about whether a file is front end or back end: if it
produces what is rendered on a page, it is front end — ask.

## The News column: how a piece of text becomes an article

When the user sends a piece of text in this project, they are handing over an
article for the **News column**. The job is to publish that text on the local
site — not to rewrite it into something else.

**Ask the user for these three things before publishing:**

1. **文章原文 — the original article.** The full source text the piece came
   from. This is what the body is written against, and it is what decides
   bold, headings and structure. Read all of it, every word, before writing.
2. **图片 — a picture.** The image for the article (file path under
   `public/images/news/`, plus one line of alt text describing what it shows).
3. **文章来源 — where it came from.** Publisher name and the original URL.
   `source` and `sourceUrl` are both required — the build fails without them,
   and an article that cannot be traced back to its report is a claim nobody
   can check.

If one of the three is missing, ask for it. Do not invent a source, a URL or
an image path.

**The article file** goes to `src/content/news/YYYY-MM-DD-<slug>.md` with
frontmatter. The full field list and the build steps are in
[`src/content/news/README.md`](src/content/news/README.md).

## Bold follows the original — nothing else

**Bold only what the original article bolds. If the original has no bold, the
body has no bold. Never add bold for emphasis, for a lead-in, for a phrase
you think is important, or to make a heading look stronger.**

This applies to headings too. If the original report has section headings, keep
them; if it does not, do not invent any. A heading that the source never had is
structure you made up, and it is the thing that gets quoted back with the wrong
subject attached.

Same rule for the rest of the formatting: no block quotes, no footnote markers,
no cover element above the text, no CTA or sign-off in the body. The image goes
inside the body where the original put it; the video goes at the end of the
body.

**The one CTA on the page is not yours to write.** The page itself ends with
*"Have your own thoughts? Get social on LinkedIn! We'd love to hear your take."*
and links it to the story's own LinkedIn post. That post is set with
`linkedinUrl` (and `linkedinTitle`) in the frontmatter. Never put CTA text in
the body, and never invent a LinkedIn URL — if the story has no post yet, leave
`linkedinUrl` out and no CTA is printed.

The excerpt is a teaser for the list page, the meta description and `llms.txt`.
It is **not** printed above the body — the body already is the article.

## Before you say you are done

- `pnpm build` passes.
- The prerendered HTML in `dist/` was checked: the body has the headings the
  original has (no more, no less), `<strong>` appears exactly where the
  original bolds, and no sentence appears twice on the page.
