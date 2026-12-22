import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { SKIP, visit } from 'unist-util-visit';

const site = process.env.SITE_URL || 'http://127.0.0.1:4321';
const base = process.env.BASE_PATH || '/';
const basePrefix = base.replace(/\/$/, '');

function prepareMarkdown() {
  return (tree) => {
    visit(tree, 'element', (node) => {
      for (const attribute of ['href', 'src']) {
        const value = node.properties?.[attribute];
        if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
          node.properties[attribute] = basePrefix + value;
        }
      }
    });

    visit(tree, 'element', (node, index, parent) => {
      if (index === undefined || !parent) return;
      if (node.tagName === 'table') {
        parent.children[index] = {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-scroll'], tabIndex: 0 },
          children: [node],
        };
        return [SKIP, index + 1];
      }
      if (node.tagName !== 'p' || node.children.length !== 1 || node.children[0].tagName !== 'img') return;
      let captionIndex = index + 1;
      while (parent.children[captionIndex]?.type === 'text' && !parent.children[captionIndex].value.trim()) captionIndex++;
      const caption = parent.children[captionIndex];
      if (caption?.tagName !== 'p' || caption.children.length !== 1 || caption.children[0].tagName !== 'em') return;
      const figure = {
        type: 'element',
        tagName: 'figure',
        properties: {},
        children: [
          node.children[0],
          { type: 'element', tagName: 'figcaption', properties: {}, children: caption.children[0].children },
        ],
      };
      parent.children.splice(index, captionIndex - index + 1, figure);
      return [SKIP, index + 1];
    });
  };
}

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [mdx(), sitemap()],
  markdown: {
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid'] },
    shikiConfig: { theme: 'github-light' },
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, prepareMarkdown],
    }),
  },
});
