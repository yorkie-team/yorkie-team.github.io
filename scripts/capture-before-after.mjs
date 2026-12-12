#!/usr/bin/env node
/**
 * Before → After captures for a pull request that changes what yorkie.dev shows.
 *
 *   shoot    Open a page and save a PNG per viewport. Run it on `main` for
 *            "before", on the branch for "after".
 *   compose  Put each before/after pair side by side, one PNG per pair and viewport.
 *   publish  Push the composed PNGs to an `assets/pr-<n>` branch (never the PR
 *            branch) and print the Markdown to paste into the PR body.
 *
 *   node scripts/capture-before-after.mjs shoot --path /docs --out before/docs.png \
 *     [--base http://localhost:3000] [--viewport both|desktop|phone] [--full-page] \
 *     [--selector <css>] [--theme light|dark] [--wait 1000]
 *   node scripts/capture-before-after.mjs compose --out pr-assets \
 *     --pair "Docs index|before/docs.png|after/docs.png[|cropPx]"
 *   node scripts/capture-before-after.mjs publish --pr 420 --dir pr-assets [--remote origin] [--dry-run]
 *
 * Viewports: the site is read on desktops and phones, and a layout change
 * often breaks only one breakpoint, so `shoot` takes both by default and
 * writes `<out>-desktop.png` (1440×900 @1x) and `<out>-phone.png` (393×659
 * @2x: an iPhone 16 with Safari's toolbars, touch and a mobile user agent).
 * `--viewport desktop` or `--viewport phone` takes one. `compose` finds the
 * variants from the same `<out>` name and makes one image per viewport.
 *
 * `--full-page` captures the whole scrolling page (docs pages are long); it
 * scrolls to the bottom first so lazy images load. Crop a tall pair in
 * `compose` with the fourth `--pair` field, the frame height in CSS pixels.
 * `--selector` captures the first matching element instead of the page, e.g.
 * one example iframe or one component.
 *
 * The page follows the system theme, so `shoot` pins light; `--theme dark`
 * emulates dark. It waits for `load` (never `networkidle`: the examples keep
 * connections open), then `--wait` ms for fonts and animations to settle.
 *
 * Chromium: `npx playwright install chromium` once. To use another build
 * (e.g. a cached headless shell whose revision differs from this Playwright's),
 * set `PLAYWRIGHT_CHROMIUM_PATH` to its executable.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const VIEWPORTS = {
  desktop: { label: 'Desktop 1440×900', scale: 1, column: 720 },
  phone: { label: 'Phone 393×659', scale: 2, column: 393 },
};

function parseArgs(argv) {
  const args = { pair: [] };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, '');
    const next = argv[i + 1];
    // A bare flag (`--full-page`) is `true`; anything else takes the next word.
    const value = next === undefined || next.startsWith('--') ? true : next;
    if (value !== true) i++;
    if (key === 'pair') args.pair.push(value);
    else args[key] = value;
  }
  return args;
}

function launch() {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;
  return chromium.launch({ executablePath });
}

/** `before/docs.png` + `phone` → `before/docs-phone.png`. */
function variantPath(out, viewport) {
  const ext = path.extname(out) || '.png';
  return `${out.slice(0, out.length - path.extname(out).length)}-${viewport}${ext}`;
}

function contextOptions(viewport, theme) {
  const colorScheme = theme;
  if (viewport === 'desktop') {
    return { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme };
  }
  // The iPhone descriptor brings touch, `isMobile` and the user agent; its
  // `defaultBrowserType` is dropped so it runs on Chromium. 659 is the height
  // a visitor sees with Safari's toolbars, not the 852px screen.
  const { defaultBrowserType: _, ...iphone } = devices['iPhone 15'];
  return {
    ...iphone,
    viewport: { width: 393, height: 659 },
    screen: { width: 393, height: 852 },
    deviceScaleFactor: VIEWPORTS.phone.scale,
    colorScheme,
  };
}

async function shoot(args) {
  if (typeof args.path !== 'string' || typeof args.out !== 'string') {
    throw new Error('shoot needs --path and --out');
  }
  const base = args.base ?? 'http://localhost:3000';
  const which = args.viewport ?? 'both';
  const viewports = which === 'both' ? Object.keys(VIEWPORTS) : [which];
  if (!viewports.every((v) => VIEWPORTS[v])) throw new Error(`--viewport needs both, desktop or phone, got ${which}`);
  const theme = args.theme ?? 'light';
  if (theme !== 'light' && theme !== 'dark') throw new Error(`--theme needs light or dark, got ${theme}`);
  const wait = Number(args.wait ?? 1000);
  if (!Number.isInteger(wait) || wait < 0) throw new Error(`--wait needs milliseconds, got ${args.wait}`);

  const browser = await launch();
  try {
    for (const viewport of viewports) {
      const context = await browser.newContext(contextOptions(viewport, theme));
      const page = await context.newPage();
      await page.goto(base + args.path, { waitUntil: 'load' });
      // The dev server's build indicator would show up in a corner.
      await page.addStyleTag({ content: '#__next-build-watcher { display: none !important; }' });
      if (args['full-page'] === true) {
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 100));
          }
          window.scrollTo(0, 0);
        });
      }
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(wait);

      const out = variantPath(args.out, viewport);
      fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
      const options = { path: out, animations: 'disabled' };
      if (typeof args.selector === 'string') await page.locator(args.selector).first().screenshot(options);
      else await page.screenshot({ ...options, fullPage: args['full-page'] === true });
      console.log(`wrote ${out} (${VIEWPORTS[viewport].label})`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
}

async function compose(args) {
  if (typeof args.out !== 'string' || args.pair.length === 0) {
    throw new Error('compose needs --out and at least one --pair "Title|before|after[|cropPx]"');
  }
  fs.mkdirSync(args.out, { recursive: true });
  const browser = await launch();
  try {
    // Drawn at 2x so phone shots keep their pixels and desktop shots, shown
    // at half width, keep theirs too.
    const page = await browser.newPage({ viewport: { width: 1600, height: 100 }, deviceScaleFactor: 2 });
    const dataUrl = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
    let index = 0;
    for (const spec of args.pair) {
      const [title, before, after, crop] = spec.split('|');
      const found = Object.keys(VIEWPORTS).filter(
        (v) => fs.existsSync(variantPath(before, v)) && fs.existsSync(variantPath(after, v)),
      );
      if (found.length === 0) throw new Error(`no before/after shots for "${title}" (${before}, ${after})`);
      for (const viewport of found) {
        const { label, scale, column } = VIEWPORTS[viewport];
        const frame = (caption, file, color) => `
          <figure style="margin:0">
            <figcaption style="color:${color};padding:0 0 6px">${caption}</figcaption>
            <div style="border:1px solid #d4d4d8;overflow:hidden;${crop ? `max-height:${Number(crop)}px` : ''}">
              <img src="${dataUrl(file)}" style="display:block">
            </div>
          </figure>`;
        await page.setContent(`
          <body style="margin:0;font:600 15px system-ui;background:#f4f4f5">
            <div id="pair" style="display:inline-flex;align-items:flex-start;gap:12px;padding:12px">
              ${frame('Before', variantPath(before, viewport), '#b91c1c')}
              ${frame('After', variantPath(after, viewport), '#15803d')}
            </div>
          </body>`);
        // A shot is shown at its CSS size, capped at the column width, so an
        // element shot keeps its size and a desktop page fits beside its pair.
        await page.$$eval(
          'img',
          (imgs, { scale, column }) => {
            for (const img of imgs) img.style.width = `${Math.min(img.naturalWidth / scale, column)}px`;
          },
          { scale, column },
        );
        index++;
        const slug = `${title}-${viewport}`
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');
        const out = path.join(args.out, `${String(index).padStart(2, '0')}-${slug}.png`);
        const pair = page.locator('#pair');
        await pair.screenshot({ path: out });
        const { width } = await pair.boundingBox();
        fs.writeFileSync(`${out}.json`, JSON.stringify({ title: `${title} (${label})`, width: Math.round(width) }));
        console.log(`wrote ${out}`);
      }
    }
  } finally {
    await browser.close();
  }
}

function publish(args) {
  if (!/^\d+$/.test(String(args.pr)) || typeof args.dir !== 'string') {
    throw new Error('publish needs --pr <number> and --dir');
  }
  const git = (...a) => execFileSync('git', a, { cwd: repoRoot, encoding: 'utf8' }).trim();
  const files = fs
    .readdirSync(args.dir)
    .filter((f) => f.endsWith('.png'))
    .sort();
  if (files.length === 0) throw new Error(`no PNGs in ${args.dir}`);
  // Built with plumbing so nothing is checked out: an orphan commit holding
  // only `pr-<n>/*.png`, pushed to its own branch. The PR branch stays free of
  // binaries; the PR body links into this branch, so it outlives the merge.
  // Pages deploys only on pushes to main, so this branch deploys nothing.
  const entries = files.map((f) => `100644 blob ${git('hash-object', '-w', path.resolve(args.dir, f))}\t${f}`);
  const mktree = (input) => execFileSync('git', ['mktree'], { cwd: repoRoot, input, encoding: 'utf8' }).trim();
  const tree = mktree(`040000 tree ${mktree(`${entries.join('\n')}\n`)}\tpr-${args.pr}\n`);
  const commit = git('commit-tree', tree, '-m', `Before/after screenshots for PR #${args.pr}`);
  const remote = args.remote ?? 'origin';
  const ref = `assets/pr-${args.pr}`;
  if (args['dry-run'] === true) console.error(`dry run: would push ${commit} to ${remote} ${ref}`);
  else git('push', '--force', remote, `${commit}:refs/heads/${ref}`);

  const slug = git('remote', 'get-url', remote)
    .replace(/^.*github\.com[:/]/, '')
    .replace(/\.git$/, '');
  const raw = `https://raw.githubusercontent.com/${slug}/${ref}/pr-${args.pr}`;
  const lines = ['## Before → After', ''];
  for (const f of files) {
    const metaFile = path.resolve(args.dir, `${f}.json`);
    const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : { title: f, width: 900 };
    const width = Math.min(meta.width, 900);
    lines.push(
      `### ${meta.title}`,
      '',
      `<img src="${raw}/${f}" width="${width}" alt="${meta.title}: before and after">`,
      '',
    );
  }
  console.log(lines.join('\n'));
}

const [command, ...rest] = process.argv.slice(2);
const commands = { shoot, compose, publish };
if (!commands[command]) {
  console.error('usage: node scripts/capture-before-after.mjs <shoot|compose|publish> [--options]');
  process.exit(2);
}
await commands[command](parseArgs(rest));
