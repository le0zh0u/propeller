---
title: "Sample Article: How Publishing a Weekly China Tech Story Works"
date: 2026-12-14
company: PROPELLER Newsroom
category: How It Works
source: Internal
excerpt: A placeholder story showing how articles look on the news page — the real ones start with your own China tech coverage every week.
cover: ""
tags: sample, guide
---

This is a **placeholder article**, written to show you what the news page looks like before
your own stories go in. Delete this file whenever you're ready, or keep it as a live example
of the format.

## The article body is plain Markdown

You can use headings, lists, quotes and links:

- **Bold** and *italic* work as expected.
- [Links](https://globalpropeller.com) open in a new tab.
- > Blockquotes are styled with the brand teal.

## 正文可以用中文写

这一段就是中文正文。页面的框架（栏目名、日期、标签、按钮）保持英文，
文章本身你用什么语言写，页面上就显示什么语言——不用翻译，也不用改代码。

## 每个星期新增一篇文章

在 `src/content/news/` 里放进一个新的 Markdown 文件，填好顶部的字段，
保存，重新构建，文章就会自动出现在 News 列表里，按日期倒序排列。
你不需要手动维护任何列表文件。

> Small print: cover images are optional. Drop a file into `public/images/news/`
> and point to it with `cover:` in the frontmatter.
