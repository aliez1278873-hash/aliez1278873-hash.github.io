import { readdir, readFile, stat } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { parse } from 'parse5';

const output = resolve('dist');
const base = '/' + (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '');
const prefix = base === '/' ? '' : base;
const origin = 'https://local-check.invalid';
const all = await readdir(output, { recursive: true });
const pages = all.filter(file => file.endsWith('.html'));
const errors = [];
const documents = new Map();
const skip = new Set(['mailto:', 'tel:', 'data:', 'javascript:']);
let checked = 0;

function walk(node, fn) {
  fn(node);
  for (const child of node.childNodes || []) walk(child, fn);
}

for (const file of pages) {
  const html = await readFile(resolve(output, file), 'utf8');
  const anchors = new Set();
  const resources = [];
  let h1 = 0;
  walk(parse(html), node => {
    const attrs = Object.fromEntries((node.attrs || []).map(({ name, value }) => [name, value]));
    if (attrs.id) {
      if (anchors.has(attrs.id)) errors.push(`${file}: duplicate id ${attrs.id}`);
      anchors.add(attrs.id);
    }
    if (node.tagName === 'h1') h1++;
    if (node.tagName === 'img' && !Object.hasOwn(attrs, 'alt')) errors.push(`${file}: image missing alt`);
    for (const attr of ['href', 'src', 'poster']) if (attrs[attr]) resources.push(attrs[attr]);
  });
  if (h1 !== 1) errors.push(`${file}: expected one h1, found ${h1}`);
  documents.set(file.split(sep).join('/'), { anchors, resources });
}

for (const [file, { resources }] of documents) {
  const path = file === 'index.html' ? '' : file.replace(/\/index\.html$/, '/');
  for (const link of new Set(resources)) {
    const destination = new URL(link, origin + prefix + '/' + path);
    if (skip.has(destination.protocol) || destination.origin !== origin) continue;
    checked++;
    const pathname = decodeURIComponent(destination.pathname);
    if (!pathname.startsWith(prefix + '/')) {
      errors.push(`${file}: outside configured base ${link}`);
      continue;
    }
    const local = pathname.slice(prefix.length + 1);
    const target = resolve(output, local);
    if (relative(output, target).startsWith('..')) {
      errors.push(`${file}: outside dist ${link}`);
      continue;
    }
    const fileStat = await stat(target).catch(() => null);
    const pageKey = fileStat?.isDirectory() ? [local.replace(/\/$/, ''), 'index.html'].filter(Boolean).join('/') : local;
    const page = documents.get(pageKey);
    if (!fileStat || (fileStat.isDirectory() && !page)) errors.push(`${file}: missing ${link}`);
    if (destination.hash.length > 1 && page && !page.anchors.has(decodeURIComponent(destination.hash.slice(1)))) {
      errors.push(`${file}: missing fragment ${link}`);
    }
  }
}

if (!pages.length) errors.push('No pages in dist. Run npm run build.');
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log(`${pages.length} HTML pages, ${checked} internal references checked`);
}
