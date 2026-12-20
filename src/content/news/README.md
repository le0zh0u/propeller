# News content — how to publish an article

**This is the folder you drop articles into.** One Markdown file = one article.

## Weekly routine

1. Copy `_template.md` → rename it to `2026-12-21-your-story-slug.md`
   (the `YYYY-MM-DD-` prefix sets the publish date; the rest becomes the URL slug).
2. Fill in the frontmatter at the top (title, date, company, category, source…).
3. Write the article body in Markdown, in whatever language the article is written in.
   The site keeps your text as-is — English chrome, original-language body.
4. Optional: put a cover image in `public/images/news/` and point to it with `cover:`.
5. Save. Run `pnpm build`. The article appears on `/news` automatically, newest first.

There is no index file to update — the list is generated from whatever is in this folder.

> Running `pnpm dev`? The article list is collected when the dev server starts, so restart it
> (or just run `pnpm build`) after adding a new file.

## Frontmatter fields

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | Headline shown on the list and at the top of the article. |
| `date` | recommended | `YYYY-MM-DD`. Falls back to the filename prefix, then to no date. |
| `company` | optional | The Chinese company the story is about. Shown next to the date. |
| `category` | optional | Free text, e.g. `Funding`, `Robotics`, `Going Global`. |
| `source` | optional | Where the story came from, e.g. `36Kr`, `IT桔子`. |
| `sourceUrl` | optional | Link to the original article. Shows a "Read the original" link. |
| `excerpt` | recommended | One or two sentences. Shown on the list page. |
| `cover` | optional | Path to an image, e.g. `/images/news/unitree.jpg`. |
| `tags` | optional | Comma separated, e.g. `robotics, funding`. |
| `slug` | optional | Override the URL slug if you don't want to use the filename. |

## House rules for the folder

- Files starting with `_` are ignored — use them for drafts and templates.
- `README.md` is ignored too.
- Articles are listed newest first. Two articles with the same date are sorted by title.
