import { spawn } from 'node:child_process';
import { mkdir, readdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';

const port = 4379;
const origin = `http://127.0.0.1:${port}`;
const base = '/' + (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '');
const root = origin + (base === '/' ? '' : base) + '/';
const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--host', '127.0.0.1', '--port', String(port)], {
  stdio: 'inherit',
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
});
const pause = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('Astro preview exited before responding');
    if (await fetch(root).then(response => response.ok).catch(() => false)) return;
    await pause(250);
  }
  throw new Error('Astro preview did not respond');
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch({ channel: process.env.PORTFOLIO_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chrome') });
  const page = await browser.newPage();
  for (const lang of ['zh', 'en']) {
    const path = lang === 'en' ? 'en/articles/' : 'articles/';
    const directories = await readdir(resolve('dist', path), { withFileTypes: true });
    const articles = directories.filter(entry => entry.isDirectory()).map(entry => entry.name);
    const destination = resolve('public/print', lang);
    await mkdir(destination, { recursive: true });
    for (const file of await readdir(destination, { withFileTypes: true })) {
      if (file.isFile() && file.name.endsWith('.pdf') && !articles.includes(file.name.slice(0, -4))) {
        await unlink(resolve(destination, file.name));
      }
    }
    for (const slug of articles) {
      const address = new URL(path + slug + '/', root);
      const response = await page.goto(address.href, { waitUntil: 'networkidle' });
      if (!response?.ok()) throw new Error(`Cannot print ${address}`);
      await page.evaluate(async () => {
        const images = Array.from(document.querySelectorAll('.prose img'));
        images.forEach(image => { image.loading = 'eager'; });
        await Promise.all([document.fonts.ready, ...images.map(image => image.decode())]);
      });
      if (await page.locator('code.language-mermaid').count()) {
        await page.locator('code.language-mermaid').first().waitFor({ state: 'detached', timeout: 15000 });
      }
      if (process.env.SITE_URL) {
        await page.locator('a[href]').evaluateAll((links, site) => {
          for (const link of links) {
            const href = link.getAttribute('href');
            if (href?.startsWith('/') && !href.startsWith('//')) {
              link.setAttribute('href', new URL(href, site).href);
            }
          }
        }, process.env.SITE_URL);
      }
      await page.pdf({ path: resolve(destination, slug + '.pdf'), preferCSSPageSize: true, printBackground: true, tagged: true });
    }
    console.log(`Exported ${articles.length} PDFs for ${lang}`);
  }
} finally {
  await browser?.close();
  server.kill();
}
