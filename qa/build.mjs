#!/usr/bin/env node
// Builds the Paisley QA checker: a web export of the app (EXPO_PUBLIC_QA=1) that runs from any URL
// sub-path, plus the checker page, plus files.json for the publisher.
//   node qa/build.mjs                full build + serve-check
//   node qa/build.mjs --skip-export  reuse qa/out/game, redo rewrite + checks
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appDir = path.join(root, 'app');
const out = path.join(root, 'qa/out');
const game = path.join(out, 'game');
const MAX_BYTES = 15 * 1024 * 1024;
const MOUNT = '/_f/123/';
const textExt = new Set(['.html', '.js', '.css', '.json', '.map', '.txt']);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const fail = (message) => { console.error(`qa: ${message}`); process.exit(1); };

async function walk(dir) {
  const files = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full))); else files.push(full);
  }
  return files;
}

// 1. Export
if (!process.argv.includes('--skip-export')) {
  await fs.rm(game, { recursive: true, force: true });
  await fs.mkdir(out, { recursive: true });
  const started = Date.now();
  const run = spawnSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', game], {
    cwd: appDir, stdio: 'inherit', env: { ...process.env, EXPO_PUBLIC_QA: '1', CI: '1' },
  });
  if (run.status !== 0) fail('expo export failed');
  console.log(`qa: expo export took ${((Date.now() - started) / 1000).toFixed(1)} s`);
}
await fs.access(path.join(game, 'index.html')).catch(() => fail('qa/out/game/index.html missing'));

// 2. Rewrite root-absolute URLs (/_expo/..., /assets/..., /favicon.ico) to relative ones.
const tops = await fs.readdir(game);
const alt = tops.map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const absolute = new RegExp(`(["'\`(=])/(${alt})(?=[/"'\`)?#. ]|$)`, 'g');
let rewrites = 0;
for (const file of await walk(game)) {
  if (!textExt.has(path.extname(file))) continue;
  const before = await fs.readFile(file, 'utf8');
  const after = before.replace(absolute, (_, lead, name) => { rewrites++; return `${lead}${name}`; });
  if (after !== before) await fs.writeFile(file, after);
}
console.log(`qa: rewrote ${rewrites} absolute URLs to relative`);

// 3. expo-router routes by URL path. Before any script runs, pin every relative URL to the folder
//    the page was served from (<base>), keep the checker's query for the app, then make the path
//    "/" so the router starts at Home. The QA bridge then resets to the fixture's route.
const BOOT = `<script>(function(){var b=document.createElement('base');b.href=location.href.replace(/[?#].*$/,'').replace(/[^/]*$/,'');document.head.insertBefore(b,document.head.firstChild);window.__QA_QUERY=location.search;try{localStorage.removeItem('paisley-store')}catch(e){}history.replaceState(null,'','/');})();</script>`;
const indexPath = path.join(game, 'index.html');
let indexHtml = await fs.readFile(indexPath, 'utf8');
if (!indexHtml.includes('__QA_QUERY')) {
  indexHtml = indexHtml.replace(/<head>/i, (m) => `${m}${BOOT}`);
  if (!indexHtml.includes('__QA_QUERY')) fail('could not add the boot script to index.html');
  await fs.writeFile(indexPath, indexHtml);
}

// 4. Anything root-absolute left that points at a file we ship is a bug.
const stray = [];
const strayPattern = /(["'`(=])\/(?!\/)([A-Za-z_][A-Za-z0-9_.@-]*(?:\/[^"'`)\s\\]*)?)/g;
for (const file of await walk(game)) {
  if (!textExt.has(path.extname(file)) || file.endsWith('.map')) continue;
  const text = await fs.readFile(file, 'utf8');
  for (const [, , target] of text.matchAll(strayPattern)) {
    const clean = target.split(/[?#]/)[0];
    if (tops.includes(clean.split('/')[0])) stray.push(`${path.relative(game, file)}: /${clean}`);
  }
}
if (stray.length) fail(`absolute references remain:\n  ${[...new Set(stray)].slice(0, 20).join('\n  ')}`);

// 5. Sizes and files.json
const files = await walk(game);
const map = {};
let total = 0;
for (const file of files.sort()) {
  const { size } = await fs.stat(file);
  if (size > MAX_BYTES) fail(`${path.relative(game, file)} is ${(size / 1048576).toFixed(1)} MB (limit 15 MB)`);
  total += size;
  map[`game/${path.relative(game, file).split(path.sep).join('/')}`] = file;
}
if (Object.keys(map).length + 1 > 255) fail('more than 255 files; split the publish');
console.log(`qa: ${files.length} app files, ${(total / 1048576).toFixed(1)} MB`);

// 6. Checker page
await fs.copyFile(path.join(root, 'qa/shell.html'), path.join(out, 'index.html'));
await fs.writeFile(path.join(out, 'files.json'), JSON.stringify(map, null, 2) + '\n');

// 7. Serve-check under a sub-path: the page, every script the app page names, every asset the
//    bundles name relative to it. Fails on any 404.
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith(MOUNT)) { res.writeHead(404).end(); return; }
  const rel = decodeURIComponent(url.pathname.slice(MOUNT.length)) || 'index.html';
  const file = path.join(out, rel);
  if (!file.startsWith(out)) { res.writeHead(403).end(); return; }
  try {
    const body = await fs.readFile(file);
    res.writeHead(200, { 'content-type': mime[path.extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve) => server.listen(Number(process.env.QA_PORT || 0), '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}${MOUNT}`;
const bad = [];
const check = async (rel, from) => {
  const url = new URL(rel, from);
  const r = await fetch(url);
  if (!r.ok) bad.push(`${r.status} ${url.pathname}`);
  return r;
};
await check('index.html', base);
const gameBase = new URL('game/', base);
const html = await (await check('index.html', gameBase)).text();
const refs = new Set([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((r) => !/^(https?:|data:|#)/.test(r)));
for (const file of files.filter((f) => f.endsWith('.js'))) {
  const text = await fs.readFile(file, 'utf8');
  for (const [, ref] of text.matchAll(/"((?:assets|_expo)\/[^"?#]+)/g)) refs.add(ref);
}
for (const ref of refs) await check(ref, gameBase);
if (process.argv.includes('--serve')) {
  console.log(`qa: serving ${base} (Ctrl+C to stop)`);
} else {
  server.close();
  if (bad.length) fail(`${bad.length} missing:\n  ${bad.slice(0, 20).join('\n  ')}`);
  console.log(`qa: serve-check ok (${refs.size} references)`);
}
