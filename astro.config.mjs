import { readFileSync } from 'node:fs';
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

    let pictureCount = 0;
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
      const image = node.children[0];
      const src = image.properties.src || '';
      const path = src.slice(basePrefix.length);
      const screenshot = /^\/projects\/[a-z-]+\/[a-z0-9-]+\.png$/.test(path);
      let media = image;
      const properties = {};
      if (screenshot) {
        // Native dimensions reserve space for the screenshots while the page loads.
        const png = readFileSync(new URL('./public' + path, import.meta.url));
        const width = png.readUInt32BE(16);
        const height = png.readUInt32BE(20);
        const first = pictureCount++ === 0;
        Object.assign(image.properties, { width, height, decoding: 'async', loading: first ? 'eager' : 'lazy', fetchPriority: first ? 'high' : 'auto' });
        const wide = first || width >= 1750 || /\/(figure|numbers)\.png$/.test(path);
        properties.className = ['capture', ...(wide ? ['wide'] : width < 1120 || height > width * .8 ? ['detail'] : [])];
        properties.style = '--aspect:' + (width / height).toFixed(3);
        media = { type: 'element', tagName: 'a', properties: { href: src, className: ['enlarge'] }, children: [image] };
      }
      const figure = {
        type: 'element',
        tagName: 'figure',
        properties,
        children: [
          media,
          { type: 'element', tagName: 'figcaption', properties: {}, children: caption.children[0].children },
        ],
      };
      parent.children.splice(index, captionIndex - index + 1, figure);
      return [SKIP, index + 1];
    });

    // Adjacent captioned screenshots form a pair. Paragraphs always separate groups.
    const isShot = node => node?.tagName === 'figure' && node.properties?.className?.includes('capture');
    const nodes = tree.children;
    for (let i = 0; i < nodes.length; i++) {
      if (!isShot(nodes[i])) continue;
      let j = i + 1;
      while (nodes[j]?.type === 'text' && !nodes[j].value.trim()) j++;
      if (isShot(nodes[j])) {
        nodes.splice(i, j - i + 1, {
          type: 'element', tagName: 'div', properties: { className: ['comparison'] },
          children: [nodes[i], nodes[j]],
        });
      }
    }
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
