// Inline the built stylesheet into index.html so the first paint needs a single
// request. Font URLs inside the CSS are relative to /assets/, so they are
// rewritten to point back there before the stylesheet is inlined.
import { readFile, writeFile, unlink, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const htmlPath = join(dist, 'index.html');

const html = await readFile(htmlPath, 'utf8');
const linkRe = /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/;
const match = html.match(linkRe);

if (!match) {
  console.log('[inline-css] no stylesheet link found, skipping');
  process.exit(0);
}

const href = match[1];
const cssFile = href.replace(/^\.?\//, '');
const cssPath = join(dist, cssFile);
let css = await readFile(cssPath, 'utf8');

css = css.replace(/url\((['"]?)\.\//g, (_, q) => `url(${q}./assets/`);

const styleTag = `<style>${css}</style>`;
const nextHtml = html.replace(linkRe, styleTag);
await writeFile(htmlPath, nextHtml);

await unlink(cssPath).catch(() => {});

// Vite may have emitted a sibling chunk list; nothing else references this file.
const leftover = (await readdir(join(dist, 'assets'))).filter((f) => f.endsWith('.css'));
if (leftover.length) console.log('[inline-css] note: remaining css assets', leftover);

console.log(
  `[inline-css] inlined ${cssFile} (${(css.length / 1024).toFixed(1)} kB) -> index.html (${(
    nextHtml.length / 1024
  ).toFixed(1)} kB)`
);
