#!/usr/bin/env node
/*
 * Visual QA driver.
 *
 * Builds Storybook (if missing), serves the static bundle, then drives
 * Playwright over every story to capture light + dark screenshots and a
 * single HTML contact sheet so a human can scan for alignment / clipping /
 * chart-overflow / theme-parity issues in 30 seconds.
 *
 * See .claude/skills/visual-qa-playwright/SKILL.md for the design rules.
 */
import { chromium } from 'playwright';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '..');
const STATIC_DIR = path.join(ROOT, 'storybook-static');
const OUT = path.join(ROOT, 'artifacts/visual');
const PORT = Number(process.env.VISUAL_QA_PORT ?? 6207);
const THEMES = ['light', 'dark'];
const MAX_STORIES = process.env.VISUAL_QA_LIMIT ? Number(process.env.VISUAL_QA_LIMIT) : Infinity;

const log = (...args) => console.log('[visual-qa]', ...args);

const waitForPort = (port, timeoutMs = 30_000) =>
  new Promise((resolve, reject) => {
    const start = Date.now();
    const tick = () => {
      const req = http.get(`http://localhost:${port}/index.json`, (res) => {
        res.resume();
        if (res.statusCode === 200) resolve();
        else if (Date.now() - start > timeoutMs) reject(new Error('server timeout'));
        else setTimeout(tick, 250);
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) reject(new Error('server timeout'));
        else setTimeout(tick, 250);
      });
    };
    tick();
  });

const serveStatic = () => {
  const child = spawn(
    'npx',
    ['http-server', STATIC_DIR, '-p', String(PORT), '--silent', '-c-1'],
    { stdio: 'ignore', cwd: ROOT },
  );
  return () => child.kill('SIGTERM');
};

const layoutForTitle = (title) => {
  const t = title.toLowerCase();
  if (t.startsWith('templates') || t.startsWith('pages') || t.startsWith('blocks')) {
    return { width: 1440, height: 900 };
  }
  if (t.startsWith('organisms')) return { width: 1280, height: 800 };
  return { width: 800, height: 600 };
};

const contactSheet = (stories) => {
  const cards = stories
    .map(
      (s) => `
    <figure>
      <figcaption><span class="title">${s.title}</span> — <span class="name">${s.name}</span></figcaption>
      <div class="row">
        <div class="cell"><img src="light/${s.id}.png" alt="light" loading="lazy" /><span>light</span></div>
        <div class="cell"><img src="dark/${s.id}.png" alt="dark" loading="lazy" /><span>dark</span></div>
      </div>
    </figure>`,
    )
    .join('\n');

  return `<!doctype html><meta charset="utf-8">
<title>Visual QA — ${stories.length} stories</title>
<style>
  :root { color-scheme: dark; }
  body { font: 13px/1.4 system-ui, sans-serif; background:#0F172A; color:#E2E8F0; margin:24px; }
  h1 { font-size:18px; margin:0 0 16px; }
  figure { margin:0 0 24px; background:#1E293B; padding:12px; border-radius:8px; }
  figcaption { font-weight:600; margin-bottom:8px; }
  .title { color:#94A3B8; font-weight:500; }
  .row { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
  .cell { display:flex; flex-direction:column; gap:6px; align-items:flex-start; }
  .cell span { font-size:11px; color:#64748B; text-transform:uppercase; letter-spacing:0.06em; }
  img { width:100%; max-height:560px; object-fit:contain; background:#0B1220; border:1px solid #334155; border-radius:4px; }
</style>
<h1>Visual QA — ${stories.length} stories × ${THEMES.length} themes = ${stories.length * THEMES.length} screenshots</h1>
${cards}
`;
};

const main = async () => {
  if (!existsSync(STATIC_DIR)) {
    log('storybook-static missing — please run `npm run build-storybook` first');
    process.exit(2);
  }

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  log('serving', STATIC_DIR, 'on', PORT);
  const stop = serveStatic();

  try {
    await waitForPort(PORT);
    const indexPath = path.join(STATIC_DIR, 'index.json');
    const index = JSON.parse(await readFile(indexPath, 'utf8'));
    const stories = Object.values(index.entries)
      .filter((e) => e.type === 'story')
      .slice(0, MAX_STORIES);

    log('discovered', stories.length, 'stories');

    const browser = await chromium.launch();
    let done = 0;
    let failures = 0;

    for (const theme of THEMES) {
      await mkdir(path.join(OUT, theme), { recursive: true });
      log('theme:', theme);
      for (const story of stories) {
        const { width, height } = layoutForTitle(story.title);
        const ctx = await browser.newContext({
          viewport: { width, height },
          colorScheme: theme,
          deviceScaleFactor: 1,
        });
        const page = await ctx.newPage();
        await page.addInitScript(`(() => {
          const apply = () => { if (document.documentElement) document.documentElement.dataset.theme = '${theme}'; };
          apply();
          const style = document.createElement('style');
          style.textContent = '*,*::before,*::after{animation-duration:0s !important;animation-delay:0s !important;transition-duration:0s !important;transition-delay:0s !important;caret-color:transparent !important;}';
          (document.head ?? document.documentElement).appendChild(style);
        })();`);
        const url = `http://localhost:${PORT}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`;
        try {
          await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
          await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));
          // Recharts uses JS-driven d3 transitions that are NOT killed by the
          // global CSS injected above — give chart-heavy stories enough time
          // to land at their final geometry before we screenshot.
          const isChart = /chart/i.test(story.title) || /chart/i.test(story.name);
          await page.waitForTimeout(isChart ? 1800 : 200);
          await page.screenshot({
            path: path.join(OUT, theme, `${story.id}.png`),
            animations: 'disabled',
          });
          done += 1;
        } catch (err) {
          failures += 1;
          console.warn('[visual-qa] failed', story.id, '·', err.message);
        }
        await ctx.close();
      }
    }

    await browser.close();
    await writeFile(path.join(OUT, 'index.html'), contactSheet(stories), 'utf8');

    log('done — wrote', done, 'screenshots,', failures, 'failures');
    log('contact sheet:', path.join(OUT, 'index.html'));
  } finally {
    stop();
  }
};

main().catch((err) => {
  console.error('[visual-qa] fatal:', err);
  process.exit(1);
});
