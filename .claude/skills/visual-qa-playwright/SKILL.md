---
name: visual-qa-playwright
description: Visual QA of a Storybook design-system via Playwright CLI — screenshot every story, eyeball alignment, verify charts render inside their container, smoke-test light + dark themes, diff against a baseline. Use when asked to "look at" or "visually verify" a Storybook, when shipping a library refactor, or when wiring visual-regression into CI. Pairs with `storybook-conventions`.
---

# Skill: Visual QA via Playwright + Storybook

**Focus:** drive a running Storybook with Playwright, take a screenshot per story, walk the gallery for alignment / clipping / chart-overflow / contrast smoke checks. Produce a report a human can scan in 30 seconds.

This is **not** a full visual-regression service (Chromatic / Loki / Argos do that better). It is the lightweight CI-friendly version you can run from `npx playwright` against a local Storybook build.

---

## The 10 hard rules

1. **Build, don't dev-serve.** Run `storybook build` then serve `storybook-static`. Dev-mode HMR repaints during the screenshot.
2. **Wait for the iframe.** Storybook renders stories in a `#storybook-preview-iframe`. `waitForLoadState('networkidle')` is not enough — wait for the iframe content too.
3. **Disable animations + transitions.** Add a global stylesheet to the test that sets `*, *::before, *::after { animation: none !important; transition: none !important; }`. Otherwise a spinner story can never settle.
4. **Discover stories from `index.json`.** Storybook 8 emits `storybook-static/index.json` (or `stories.json`). Read it instead of crawling links.
5. **Set a viewport per layer.** Atoms / molecules at 800×600; organisms at 1280×800; templates / pages at 1440×900. Don't screenshot a fullscreen page at 800×600.
6. **Screenshot the iframe `body`, not the chrome.** Mask out Storybook's panel/toolbar.
7. **One screenshot per story per theme.** `light` + `dark` if the library ships themes. Don't combine into one image.
8. **Mask the date/time.** Calendar / DatePicker / "today" indicators must be locked to a fixed date or masked, or every run "fails".
9. **Fonts must be loaded before the shot.** `await page.evaluate(() => document.fonts.ready)`. Otherwise the first run draws a fallback font.
10. **No `sleep(N)`** for "wait for chart to render". Wait for a stable signal: `await iframe.locator('canvas, svg').first().waitFor()` then `await page.waitForFunction(() => !document.querySelector('.recharts-loading'))`.

---

## End-to-end flow

```
1. npm run build-storybook           # → storybook-static/
2. npx http-server storybook-static -p 6006 --silent &   # or `npx serve`
3. Wait for /index.json to respond.
4. Read storybook-static/index.json — list of { id, title, name, importPath }.
5. For each story:
   - Navigate to /iframe.html?id=<id>&viewMode=story
   - Wait for iframe load + fonts + animations to settle.
   - Screenshot iframe body → /artifacts/<theme>/<id>.png
6. Build a contact-sheet HTML index → /artifacts/index.html
7. Tear down server.
```

---

## Reference script

`scripts/visual-qa.mjs`:

```js
import { chromium } from 'playwright';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';

const PORT = 6007;
const ROOT = 'storybook-static';
const OUT  = 'artifacts/visual';
const THEMES = ['light', 'dark'];

const waitForPort = (port, timeoutMs = 30_000) => new Promise((resolve, reject) => {
  const start = Date.now();
  const tick = () => {
    const req = http.get(`http://localhost:${port}/index.json`, (res) => {
      res.resume();
      if (res.statusCode === 200) resolve();
      else if (Date.now() - start > timeoutMs) reject(new Error('timeout'));
      else setTimeout(tick, 250);
    });
    req.on('error', () => {
      if (Date.now() - start > timeoutMs) reject(new Error('timeout'));
      else setTimeout(tick, 250);
    });
  };
  tick();
});

const serve = () => {
  const child = spawn('npx', ['http-server', ROOT, '-p', String(PORT), '--silent', '-c-1'], {
    stdio: 'ignore',
  });
  return () => child.kill();
};

const layout = (title) => {
  const t = title.toLowerCase();
  if (t.startsWith('templates') || t.startsWith('pages') || t.startsWith('blocks')) {
    return { width: 1440, height: 900 };
  }
  if (t.startsWith('organisms')) return { width: 1280, height: 800 };
  return { width: 800, height: 600 };
};

const main = async () => {
  if (!existsSync(ROOT)) throw new Error(`${ROOT} missing — run build-storybook first`);
  const stop = serve();
  try {
    await waitForPort(PORT);
    const index = JSON.parse(await readFile(path.join(ROOT, 'index.json'), 'utf8'));
    const stories = Object.values(index.entries).filter(e => e.type === 'story');
    const browser = await chromium.launch();
    for (const theme of THEMES) {
      await mkdir(path.join(OUT, theme), { recursive: true });
      for (const story of stories) {
        const { width, height } = layout(story.title);
        const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme });
        const page = await ctx.newPage();
        await page.addInitScript(`
          document.documentElement.dataset.theme = '${theme}';
          const css = '*,*::before,*::after{animation:none!important;transition:none!important;}';
          const tag = document.createElement('style');
          tag.textContent = css;
          document.head.appendChild(tag);
        `);
        const url = `http://localhost:${PORT}/iframe.html?id=${story.id}&viewMode=story&globals=theme:${theme}`;
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(150);
        const target = path.join(OUT, theme, `${story.id}.png`);
        await page.locator('body').screenshot({ path: target, animations: 'disabled' });
        await ctx.close();
      }
    }
    await browser.close();
    await writeContactSheet(stories);
  } finally {
    stop();
  }
};

const writeContactSheet = async (stories) => {
  const cards = stories.map(s => `
    <figure>
      <figcaption>${s.title} — ${s.name}</figcaption>
      <div class="row">
        <img src="light/${s.id}.png" alt="light" />
        <img src="dark/${s.id}.png" alt="dark" />
      </div>
    </figure>
  `).join('\n');
  const html = `<!doctype html><meta charset="utf-8">
    <title>Visual QA — ${stories.length} stories</title>
    <style>
      body{font:14px system-ui;margin:24px;background:#111;color:#eee}
      figure{margin:0 0 32px;background:#1c1c24;padding:12px;border-radius:8px}
      figcaption{font-weight:600;margin-bottom:8px}
      .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      img{width:100%;border:1px solid #333;border-radius:4px}
    </style>
    ${cards}`;
  await writeFile(path.join(OUT, 'index.html'), html, 'utf8');
};

main().catch(err => { console.error(err); process.exit(1); });
```

Run with:

```sh
npm run build-storybook
node scripts/visual-qa.mjs
open artifacts/visual/index.html
```

---

## Heuristics for "looking at" the contact sheet

For each story, check by eye:

- **Alignment**: text baseline, icon vertical centering, button label centering.
- **Truncation**: long labels overflow → flag.
- **Clipping**: focus ring or shadow cut off by parent overflow.
- **Charts**: SVG fits inside its container; axis labels not cut off; tooltip not in upper-left corner of viewport (sign of a misplaced portal).
- **Empty / error states**: icon + headline + helper text aligned along one vertical axis.
- **Theme parity**: dark side has same density / spacing as light side. Pure-black text on near-black background is a smell.
- **Contrast smoke**: muted text still legible on muted backgrounds in both themes.
- **Density**: rows in a data table don't compress to < 32 px in default density.

Track findings as P0 / P1 / P2 with the screenshot filename as proof.

---

## CI integration (optional)

- Commit a baseline set of screenshots to a Git LFS or external store.
- On PR, run the script, diff against baseline using `pixelmatch` or `playwright`'s `toHaveScreenshot()`.
- Fail the job if any diff > 0.5% pixels.
- Generate an HTML report in the artifact bundle.

For FamilyOs, the lightweight path is **the contact sheet only**, reviewed by a human at audit time. Don't wire a pixel-diff gate without a process to approve baselines.

---

## Anti-patterns

- **Running against `storybook dev` (HMR mode)**. The websocket repaints stories mid-screenshot.
- **Selecting on `.storybook-root` text**: the selector survives, the layout doesn't.
- **Using `expect(page).toHaveScreenshot()` without a fixed viewport**: every dev machine produces a different baseline.
- **Storing PNGs in the repo without LFS**: Git balloon.
- **Comparing themes by overlaying two PNGs in one image**: makes diffs unreadable; keep them side by side.

---

## Output format for a visual QA report

```
Story: Atoms/Button — Loading
Theme: dark
File:  artifacts/visual/dark/atoms-button--loading.png
Finding: [P2] spinner clipped by 1 px on right edge — likely a padding miscalc.

Story: Organisms/Chart — AreaChart
Theme: light
File:  artifacts/visual/light/organisms-chart--area-chart.png
Finding: [P1] X-axis labels overflow container by ~12 px on the right.
```
