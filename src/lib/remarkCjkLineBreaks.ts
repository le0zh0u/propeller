/**
 * Remark plugin: Chinese paragraphs are written without spaces between words,
 * so a soft line break inside one must not become a space.
 *
 * Markdown joins wrapped lines with "\n", which HTML collapses to a space.
 * "…保持英文，\n文章本身…" would render as "保持英文， 文章本身…" — wrong for Chinese.
 * When both sides of the break are Chinese (or Chinese punctuation), the break
 * is removed instead.
 */

interface MarkdownNode {
  type: string;
  value?: string;
  children?: MarkdownNode[];
}

const CJK_BREAK = /([\u3400-\u9fff，。、；：！？）」』】》])[ \t]*\r?\n[ \t]*([\u3400-\u9fff（「『【《])/g;

export function remarkCjkLineBreaks() {
  return (tree: unknown) => {
    const walk = (node: MarkdownNode) => {
      if (node.type === 'text' && typeof node.value === 'string') {
        node.value = node.value.replace(CJK_BREAK, '$1$2');
      }
      node.children?.forEach(walk);
    };

    walk(tree as MarkdownNode);
  };
}
