// Local only. Screenshots capture the real C/WASM observatory under a URL subpath.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const libs = path.join(os.homedir(), '.local/lib/chromium-deps/usr/lib/x86_64-linux-gnu');
if (existsSync(libs))
  process.env.LD_LIBRARY_PATH =
    libs + (process.env.LD_LIBRARY_PATH ? `:${process.env.LD_LIBRARY_PATH}` : '');
/** @type {Record<string, string>} */
const types = {
  '.html': 'text/html',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.wasm': 'application/wasm',
  '.jpg': 'image/jpeg',
};
const root = path.resolve('dist');
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
    assert(pathname.startsWith('/ripple/'));
    const file = path.resolve(root, decodeURIComponent(pathname.slice(8)) || 'index.html');
    assert(file.startsWith(root + path.sep));
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(undefined)));
const address = server.address();
if (!address || typeof address === 'string') throw new Error('the server has no port');
const url = `http://127.0.0.1:${address.port}/ripple/`;
/** @type {import('playwright').Browser | undefined} */
let browser;
/** @type {string[]} */
const checks = [],
  /** @type {string[]} */
  errors = [],
  /** @type {string[]} */
  external = [],
  /** @type {string[]} */
  failedResponses = [],
  /** @type {string[]} */
  consoleErrors = [];
/**
 * @template T
 * @param {T | undefined} view
 * @param {string} name
 * @returns {T}
 */
const present = (view, name) => {
  if (view === undefined) throw new Error(`the page has no ${name} yet`);
  return view;
};
/** @param {import('playwright').Locator} locator */
const boxOf = async (locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error('the element is not visible');
  return box;
};
/**
 * Goes to the last page of the open scene, where its answers are.
 * @param {import('playwright').Page} page
 * @param {boolean} skip in one press; otherwise page after page with Next
 */
async function toAnswers(page, skip) {
  const button = page.locator(skip ? '#scene-options .skip' : '#scene-options .next');
  while (await button.count()) await button.click();
  await page.waitForFunction(() => {
    const shown = window.lineView?.story;
    return shown && shown.page === shown.pages - 1;
  });
}
/** @param {import('playwright').Page} page */
const inspect = async (page) => present(await page.evaluate(() => window.fieldView), 'fieldView');
/**
 * @param {import('playwright').Page} page
 * @param {number} time
 */
const waitTime = (page, time) =>
  page.waitForFunction((t) => (window.fieldView?.time ?? -1) >= t, time);
/**
 * @param {import('playwright').Page} page
 * @param {{ fallback?: boolean }} [options]
 */
const track = (page, { fallback = false } = {}) => {
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('request', (req) => {
    if (new URL(req.url()).origin !== new URL(url).origin) external.push(req.url());
  });
  if (!fallback) {
    page.on('response', (r) => {
      if (r.status() >= 400) failedResponses.push(`${r.status()} ${r.url()}`);
    });
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
  }
};
await mkdir('docs/images', { recursive: true });
await mkdir('out', { recursive: true });
/**
 * An open scene is captured with its picture in place, not halfway through the fade.
 * @param {import('playwright').Page} page
 */
async function settle(page) {
  if (!(await page.locator('#scene').isVisible())) return;
  await page.locator('#scene-art.ready').waitFor({ state: 'attached' });
  await page.evaluate(() => {
    for (const motion of document.getElementById('scene')?.getAnimations({ subtree: true }) ?? [])
      motion.finish();
  });
}
/**
 * @param {import('playwright').Page} page
 * @param {string} name
 */
const shot = async (page, name) => {
  await settle(page);
  await page.screenshot({
    path: `docs/images/${name}.jpg`,
    type: 'jpeg',
    quality: 85,
    fullPage: true,
  });
};
try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  track(page);
  await page.goto(url);
  await page.waitForFunction(() => window.fieldView?.artLoaded);
  assert.equal((await inspect(page)).started, false);
  await shot(page, 'title');
  checks.push('subpath: WASM and original art load; entry stays still');
  await page.locator('#start').click();
  assert.equal((await inspect(page)).paused, true);
  assert(Math.abs((await inspect(page)).energy - 8) < 0.01);
  checks.push('entry opens the measured field at rest, with E≈8');

  for (const speed of [0.6, 0.9]) {
    await page.locator(`[data-speed="${speed}"]`).click();
    let s = await inspect(page);
    assert.equal(s.time, 0);
    assert.equal(s.initialSpeed, speed);
    assert(Math.abs(s.width - Math.sqrt(1 - speed * speed)) < 0.02);
    assert(Math.abs(s.energy / (8 / Math.sqrt(1 - speed * speed)) - 1) < 0.01);
    await page.locator('#pause').click();
    await waitTime(page, 3);
    await page.locator('#pause').click();
    s = await inspect(page);
    assert(Math.abs(s.position - speed * s.time) < 0.1);
    const frozen = await inspect(page);
    await page.waitForTimeout(180);
    // The walk-through card may move on while the field is paused; the measured state must not.
    assert.deepEqual({ ...(await inspect(page)), coach: null }, { ...frozen, coach: null });
    await shot(page, speed === 0.6 ? 'coasting' : 'contracted');
  }
  checks.push('0.6c and 0.9c: Lorentz width, 8γ energy, x≈vt; pause freezes state');
  await page.locator('#reset').click();
  assert.equal((await inspect(page)).time, 0);
  assert((await inspect(page)).paused);
  await page.locator('[data-speed="0"]').click();
  await page.keyboard.down('d');
  await waitTime(page, 6);
  await page.keyboard.up('d');
  let s = await inspect(page);
  assert(s.velocity > 0.15 && s.position > 0.4);
  await page.waitForFunction(() => window.fieldView?.force === 0);
  await waitTime(page, s.time + 1);
  s = await inspect(page);
  assert(s.velocity > 0.15);
  checks.push('keyboard right push accelerates C field; release coasts');
  await page.keyboard.down('a');
  await waitTime(page, s.time + 6);
  await page.keyboard.up('a');
  s = await inspect(page);
  assert(Math.abs(s.velocity) < 0.1);
  checks.push('opposing keyboard force brakes the kink');
  await page.keyboard.down('a');
  await waitTime(page, s.time + 0.5);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.keyboard.up('a');
  s = await inspect(page);
  assert(s.paused && s.held.length === 0 && s.force === 0);
  checks.push('focus loss pauses and clears input');
  // The free walk-through (#73): the preset, Pause, Reset, the right and the left push above complete it.
  await page.waitForFunction(() => window.fieldView?.coach.seen.includes('free'), null, {
    timeout: 10000,
  });
  checks.push(
    'free walk-through: preset, pause, reset, right and left push done by real input, no Skip',
  );

  // Real touch events, including cancellation, rather than a synthetic click.
  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const touch = await mobile.newPage();
  track(touch);
  await touch.goto(url);
  await touch.locator('#start').tap();
  await touch.locator('#left').scrollIntoViewIfNeeded();
  const box = await boxOf(touch.locator('#left'));
  const cdp = await mobile.newCDPSession(touch);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [
      {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
        id: 1,
        radiusX: 3,
        radiusY: 3,
        force: 1,
      },
    ],
  });
  await waitTime(touch, 5);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await touch.waitForFunction(
    () => window.fieldView?.held.length === 0 && window.fieldView?.force === 0,
  );
  s = await inspect(touch);
  assert(s.velocity < -0.15 && s.position < -0.3);
  await touch.locator('#pause').tap();
  assert(await touch.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await shot(touch, 'mobile');
  await mobile.close();
  checks.push('390px: real left touch, cancellation and pause; horizontal overflow 0');

  await page.locator('[data-speed="0.9"]').click();
  await page.locator('#pause').click();
  // Render-frame time is not altered. Wait for the actual finite-domain stop.
  await page.waitForFunction(() => window.fieldView?.stopped, null, { timeout: 30000 });
  s = await inspect(page);
  assert(s.paused && s.position >= 75 && s.held.length === 0);
  assert(await page.locator('#pause').isDisabled());
  assert(await page.locator('#limit-note').isVisible());
  await page.locator('#reset').click();
  assert.equal((await inspect(page)).time, 0);
  assert.equal((await inspect(page)).stopped, false);
  checks.push('finite-domain limit stops and explains completion; reset recovers');

  // The Flood Line: two whole nights with real keys and clicks, one per ending. A simple driver reads only what the
  // page shows (the speed needle after spin-down and the distance to the mark) and holds A / D.
  /** @param {import('playwright').Page} page */
  const line = async (page) => present(await page.evaluate(() => window.lineView), 'lineView');
  /**
   * @param {number} route
   * @param {number} ford
   * @param {boolean} shots
   */
  async function night(route, ford, shots) {
    if (!browser) throw new Error('no browser');
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    track(p);
    await p.goto(`${url}?rate=3`);
    await p.waitForFunction(() => {
      const button = document.getElementById('line-start');
      return button instanceof HTMLButtonElement && !button.disabled;
    });
    await p.locator('#line-start').click();
    /** @type {(string | null)[]} */
    const seen = [],
      /** @type {(string | null)[]} */
      quiet = [];
    let held = null,
      heavyOpen = null,
      legShot = false,
      gaugeSeen = false;
    /** @type {Record<string, [string | null, string]>} the result card each scene opened with */
    const results = {};
    /** @type {number[]} legs whose mark-held burst ran over the line */
    const bursts = [];
    const deadline = Date.now() + 170000;
    for (;;) {
      assert(Date.now() < deadline, 'night did not finish');
      const v = await line(p);
      if (v.scene) {
        if (held) {
          await p.keyboard.up(held);
          held = null;
        }
        if (seen.at(-1) !== v.scene) {
          seen.push(v.scene);
          results[v.scene] = [v.resultKind, v.resultText];
          // The first scene is read with Next, one voice a page; the others jump to their answers (#131).
          await toAnswers(p, v.scene !== 'hut');
          // The first scene says how to close it, the first choice that nothing moves until a press (#75).
          const { sceneText } = await line(p);
          if (v.scene === 'hut') assert.match(sceneText ?? '', /Press an answer/);
          if (v.scene === 'stones') assert.match(sceneText ?? '', /A choice\. Nothing moves/);
        }
        if (['spill', 'ford', 'cut'].includes(v.scene)) {
          assert(!v.bannerShown, `banner over ${v.scene}`);
          heavyOpen = v.scene;
        }
        if (v.scene === 'stones' && shots) await shot(p, 'line-choice');
        if (v.scene === 'cut' && shots) await shot(p, 'line-bottom');
        if (v.scene === 'dawn') {
          if (shots) await shot(p, ford ? 'line-ending-siren' : 'line-ending-ford');
          break;
        }
        const option = v.scene === 'stones' ? route : v.scene === 'ford' ? ford : 0;
        await p.locator('#scene-options .answer').nth(option).click();
        if (heavyOpen) {
          // The first moments after a heavy scene: no "mark held" banner.
          for (let k = 0; k < 4; k++) {
            const w = await line(p);
            assert(!/MARK HELD/.test(w.bannerShown ? (w.bannerText ?? '') : ''));
            await p.waitForTimeout(60);
          }
          quiet.push(heavyOpen);
          heavyOpen = null;
        }
        continue;
      }
      assert(
        await p.evaluate(
          () => document.getElementById('l-lost')?.textContent === String(window.lineView?.fails),
        ),
      );
      if (v.gauge) gaugeSeen = true;
      if (v.burstLeg && !bursts.includes(v.burstLeg)) {
        bursts.push(v.burstLeg);
        if (shots && v.burstLeg === 1) await shot(p, 'line-held');
      }
      if (v.leg === 3 && ford === 0) {
        assert.equal(v.target, 49);
        assert.match(
          (await p.locator('#line-goal').textContent()) ?? '',
          /ford|motor|winding|catch arm/i,
        );
      }
      if (shots && !legShot && v.leg === 1 && Math.abs(v.remaining) < 8) {
        await shot(p, 'line-play');
        legShot = true;
      }
      const dir = v.remaining >= 0 ? 1 : -1,
        dist = Math.abs(v.remaining),
        speed = v.coastV * dir;
      const aim = dist < 0.8 ? 0 : Math.min(0.42, 0.22 * Math.sqrt(Math.max(0, dist - 0.8)));
      const want =
        speed < aim - 0.04
          ? dir > 0
            ? 'd'
            : 'a'
          : speed > aim + 0.04
            ? dir > 0
              ? 'a'
              : 'd'
            : null;
      if (want !== held) {
        if (held) await p.keyboard.up(held);
        if (want) await p.keyboard.down(want);
        held = want;
      }
      await p.waitForTimeout(40);
    }
    // The night walk-through (#74) counts the motor wound up, let go, the brake and a held mark: the driver's
    // own keys complete it, with no click on Skip.
    await p.waitForFunction(() => window.lineView?.coach.seen.includes('night'), null, {
      timeout: 10000,
    });
    const v = await line(p);
    await p.close();
    return {
      seen,
      quiet,
      results,
      bursts,
      gaugeSeen,
      ending: v.story?.all ?? '',
      fails: v.fails,
      time: v.time,
    };
  }
  const nightA = await night(1, 0, true),
    nightB = await night(0, 1, true);
  for (const n of [nightA, nightB]) {
    assert.deepEqual(n.seen, ['hut', 'stones', 'bell', 'spill', 'ford', 'cut', 'dawn']);
    assert.deepEqual(n.quiet, ['spill', 'ford', 'cut']);
    // The success layer (#70-#72): result cards on the leg ends, one plain line on the heavy ones, the
    // burst only after an ordinary held mark (the bell's answer opens the spill at once), the corner gauge.
    const r = n.results;
    assert.equal(r.hut[0], null);
    assert.equal(r.spill[0], null);
    assert(r.stones[0] === 'cleared' && /1 \/ 5/.test(r.stones[1]), `stones card ${r.stones}`);
    assert(r.bell[0] === 'cleared' && /2 \/ 5/.test(r.bell[1]), `bell card ${r.bell}`);
    assert(r.ford[0] === 'quiet' && /3 \/ 5/.test(r.ford[1]), `ford card ${r.ford}`);
    assert(r.cut[0] === 'quiet' && /4 \/ 5/.test(r.cut[1]), `cut card ${r.cut}`);
    assert(r.dawn[0] === 'dawn' && /Night clock/.test(r.dawn[1]), `dawn card ${r.dawn}`);
    assert.deepEqual(n.bursts, [1]);
    assert(n.gaugeSeen, 'no corner gauge while a leg ran');
  }
  assert(
    /heard a bell where no bell should be/.test(nightA.ending) && /never rang/.test(nightB.ending),
  );
  checks.push(
    `flood line: two nights with real keys (church + ford bell, ${nightA.time.toFixed(0)} t, ${nightA.fails} failures; mill + siren, ${nightB.time.toFixed(0)} t, ${nightB.fails} failures); 7 scenes in order, both endings, heavy scenes with no banner`,
    'flood line walk-through: motor up, let go, brake and a held mark by the driver; the first scene and the first choice explain themselves',
    'flood line: result cards on the 5 leg ends (held 1-2, a plain line on the heavy 3-4, first light with the clock), the burst after leg 1 only, the corner gauge while a leg runs',
  );

  // Phone, upright and sideways: touch only. Words 14 CSS px or more, targets 44 px or more, the plot over half the screen.
  /** @type {[number, number, string | null][]} */
  const phones = [
    [375, 812, 'line-mobile'],
    [812, 375, null],
    [667, 375, null],
  ];
  for (const [w, h, name] of phones) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const p = await ctx.newPage();
    track(p);
    await p.goto(url);
    await p.waitForFunction(() => {
      const button = document.getElementById('line-start');
      return button instanceof HTMLButtonElement && !button.disabled;
    });
    await p.locator('#line-start').tap();
    await toAnswers(p, true);
    await p.locator('#scene-options .answer').first().tap();
    // The footer lines stay clear of the motor buttons (#84: at 667x375 they were drawn over "Up the valley").
    const crossed = await p.evaluate(() =>
      [...document.querySelectorAll('footer span')].flatMap((s) => {
        const a = s.getBoundingClientRect();
        return [...document.querySelectorAll('.line-controls .hold')]
          .map((h) => h.getBoundingClientRect())
          .some((h) => a.left < h.right && h.left < a.right && a.top < h.bottom && h.top < a.bottom)
          ? [(s.textContent ?? '').trim().slice(0, 20)]
          : [];
      }),
    );
    assert.deepEqual(crossed, [], `footer over the motor buttons at ${w}x${h}`);
    const b = await boxOf(p.locator('[data-motor=down]'));
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: b.x + b.width / 2, y: b.y + b.height / 2, id: 1, radiusX: 3, radiusY: 3, force: 1 },
      ],
    });
    await p.waitForTimeout(2500);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(600);
    const v = await line(p);
    assert(v.x > 0.3 && v.v > 0.05, 'touch did not move the turn');
    const m = await p.evaluate(() => {
      const small = [],
        tiny = [];
      /** @param {Element} e */
      const vis = (e) => {
        const r = e.getBoundingClientRect();
        const st = getComputedStyle(e);
        return (
          r.width > 0 &&
          r.height > 0 &&
          st.visibility !== 'hidden' &&
          r.bottom > 0 &&
          r.top < innerHeight
        );
      };
      for (const e of document.querySelectorAll('body *')) {
        if (!vis(e)) continue;
        for (const n of e.childNodes)
          if (
            n.nodeType === 3 &&
            n.textContent?.trim() &&
            parseFloat(getComputedStyle(e).fontSize) < 14
          )
            small.push((n.textContent ?? '').trim().slice(0, 20));
      }
      for (const e of document.querySelectorAll('button,a[href],input,select')) {
        if (!vis(e)) continue;
        const r = e.getBoundingClientRect();
        if (r.width < 44 || r.height < 44) tiny.push(e.id || e.textContent.trim().slice(0, 20));
      }
      const plot = document.getElementById('line-plot');
      if (!plot) throw new Error('missing #line-plot');
      const c = plot.getBoundingClientRect();
      return {
        small,
        tiny,
        area:
          (Math.min(c.width, innerWidth) * Math.min(c.height, innerHeight)) /
          (innerWidth * innerHeight),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert.deepEqual(m.small, []);
    assert.deepEqual(m.tiny, []);
    assert(m.area >= 0.5, `plot share ${m.area}`);
    assert(!m.overflow);
    if (name) await shot(p, name);
    await ctx.close();
    checks.push(
      `${w}x${h} touch: footer clear of the motor; hold moves the turn; words >=14 px, targets >=44 px, plot ${(m.area * 100).toFixed(0)} % of the screen`,
    );
  }

  // Collisions and breathers: the same C (src/pair.c) through WebAssembly; the native test prints the reference values.
  const native = execFileSync('./test_pair', { encoding: 'utf8' });
  /** @param {RegExp} pattern a pattern with one number captured */
  const nativeValue = (pattern) => {
    const match = native.match(pattern);
    if (!match) throw new Error(`test_pair printed no ${pattern}`);
    return Number(match[1]);
  };
  const nativeShift = nativeValue(/\[panel\] pair v = 0\.5: shift ([0-9.]+)/);
  const nativeOmega = nativeValue(/\[panel\] breather omega 0\.6: measured ([0-9.]+)/);
  /** @param {import('playwright').Page} p */
  const cv = async (p) => present(await p.evaluate(() => window.collideView), 'collideView');
  /** @param {import('playwright').Page} p */
  async function collideRun(p, timeout = 60000) {
    await p.locator('#collide-run').click();
    await p.waitForFunction(() => window.collideView?.done === 1, null, { timeout });
    return cv(p);
  }
  {
    const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    track(p);
    await p.goto(url);
    await p.waitForFunction(() => {
      const button = document.getElementById('collide-open');
      return button instanceof HTMLButtonElement && !button.disabled;
    });
    await p.locator('#collide-open').click();
    let c = await cv(p);
    assert.equal(c.mode, 0);
    assert.equal(c.param, 0.5);
    assert(Math.abs(c.left + 20) < 1e-3 && Math.abs(c.right - 20) < 1e-3, 'fronts start at ±20');
    assert(Math.abs(c.energy / c.energyTheory - 1) < 0.002, 'pair energy 16 gamma');
    c = await collideRun(p);
    assert(
      Math.abs(c.shift - nativeShift) < 1e-4,
      `WASM shift ${c.shift} vs native ${nativeShift}`,
    );
    assert(
      Math.abs(c.shift / c.shiftTheory - 1) < 0.05 &&
        c.gap < 0.15 &&
        Math.abs(c.momentum) < 1e-9 &&
        c.fronts === 2,
    );
    await p
      .locator('#collide')
      .screenshot({ path: 'docs/images/collide-pair.jpg', type: 'jpeg', quality: 85 });
    checks.push(
      `collision panel: v = 0.5 pair passes through, shift ${c.shift.toFixed(5)} (theory ${c.shiftTheory.toFixed(5)}, native ${nativeShift}), gap to exact ${c.gap.toFixed(3)} rad, |P| ${Math.abs(c.momentum).toExponential(1)}`,
    );
    await p.locator('#collide-presets button', { hasText: '0.9 c' }).click();
    c = await cv(p);
    assert.equal(c.param, 0.9);
    assert.equal(c.time, c.start);
    c = await collideRun(p);
    assert(Math.abs(c.shift / c.shiftTheory - 1) < 0.05, `v 0.9 shift ${c.shift}`);
    const fast = c;
    // The real slider drives C: keyboard on the range input.
    await p.locator('#collide-param').focus();
    await p.keyboard.press('ArrowLeft');
    c = await cv(p);
    assert(Math.abs(c.param - 0.85) < 1e-9 && c.time === c.start);
    checks.push(
      `preset 0.9 c: shift ${fast.shift.toFixed(5)} (theory ${fast.shiftTheory.toFixed(5)}); slider key moves v to 0.85 and restarts`,
    );
    await p.locator('[data-collide-mode="1"]').click();
    c = await cv(p);
    assert.equal(c.mode, 1);
    assert.equal(c.param, 0.5);
    c = await collideRun(p);
    assert(Math.abs(c.omega / 0.5 - 1) < 0.01 && Math.abs(c.energy / c.energyTheory - 1) < 0.003);
    const breath = c;
    await p
      .locator('#collide')
      .screenshot({ path: 'docs/images/collide-breather.jpg', type: 'jpeg', quality: 85 });
    // Same WASM as the native adapter test at omega = 0.6.
    await p.evaluate(() => {
      const s = document.getElementById('collide-param');
      if (!(s instanceof HTMLInputElement)) throw new Error('missing #collide-param');
      s.value = '0.6';
      s.dispatchEvent(new Event('input'));
    });
    c = await collideRun(p);
    assert(
      Math.abs(c.omega - nativeOmega) < 1e-5,
      `WASM omega ${c.omega} vs native ${nativeOmega}`,
    );
    checks.push(
      `breather panel: omega 0.5 measured ${breath.omega.toFixed(5)}, energy ${breath.energy.toFixed(3)} (theory ${breath.energyTheory.toFixed(3)}), widest gap ${breath.separation.toFixed(3)} (theory ${breath.separationTheory.toFixed(3)}); omega 0.6 WASM ${c.omega} = native ${nativeOmega}`,
    );
    // B4 (#76): the collisions walk-through is done by the runs above (run, a preset, the breather run).
    await p.waitForFunction(() => window.coachViews?.collide.seen.includes('collide'), null, {
      timeout: 10000,
    });
    // How to play stops the running experiment and gives it back when the page closes.
    await p.locator('#help-lab').click();
    assert(await p.locator('#tmhelp').isVisible());
    const heldAt = await p.textContent('#c-clock');
    assert.equal(await p.locator('#tmhelp svg').count(), 5);
    await p.waitForTimeout(600);
    assert.equal(await p.textContent('#c-clock'), heldAt, 'time stands still behind the page');
    await p.keyboard.press('Escape');
    assert(await p.locator('#tmhelp').isHidden());
    // B5 (#77): the step-by-step cards page lists the three walk-throughs and what this tab has read; "Practise again"
    // only forgets the lesson, so its cards run again the next time.
    await p.locator('#observatory .howto-open').click();
    assert(await p.locator('#howto').isVisible());
    assert.equal(await p.locator('#howto .howto-lesson').count(), 3);
    assert.equal(
      await p.textContent('#howto [data-lesson="collide"] .howto-state'),
      'read in this tab',
    );
    await p.locator('#howto [data-lesson="collide"] .howto-practise').click();
    assert(await p.locator('#howto').isHidden());
    // coachViews is written once per frame: wait for the frame after the click.
    await p.waitForFunction(() => window.coachViews?.collide.seen.length === 0, null, {
      timeout: 5000,
    });
    checks.push(
      'collisions walk-through done by the runs; how-to page lists 3 lessons with their read state, Practise again forgets one',
    );
    for (const w of [1440, 1024]) {
      await p.setViewportSize({ width: w, height: 900 });
      await p.waitForTimeout(100);
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `horizontal scroll at ${w}`,
      );
    }
    checks.push('collision panel at 1440 and 1024 px wide: no horizontal scroll');
    await p.close();
  }
  /** @type {[number, number, string | null][]} */
  const collidePhones = [
    [390, 844, 'collide-mobile'],
    [844, 390, null],
  ];
  for (const [w, h, name] of collidePhones) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: h },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const p = await ctx.newPage();
    track(p);
    await p.goto(url);
    await p.waitForFunction(() => {
      const button = document.getElementById('collide-open');
      return button instanceof HTMLButtonElement && !button.disabled;
    });
    await p.locator('#collide-open').tap();
    await p.locator('[data-collide-mode="1"]').tap();
    await p.locator('#collide-presets button').last().tap();
    await p.locator('#collide-run').tap();
    await p.waitForFunction(() => window.collideView?.done === 1, null, { timeout: 60000 });
    const c = await cv(p);
    assert(Math.abs(c.omega / 0.9 - 1) < 0.01, `touch breather ${c.omega}`);
    const m = await p.evaluate(() => {
      const small = [],
        tiny = [],
        root = document.getElementById('collide');
      if (!root) throw new Error('missing #collide');
      /** @param {Element} e */
      const vis = (e) => {
        const r = e.getBoundingClientRect();
        const st = getComputedStyle(e);
        return r.width > 0 && r.height > 0 && st.visibility !== 'hidden';
      };
      for (const e of root.querySelectorAll('*')) {
        if (!vis(e)) continue;
        for (const n of e.childNodes)
          if (
            n.nodeType === 3 &&
            n.textContent?.trim() &&
            parseFloat(getComputedStyle(e).fontSize) < 14
          )
            small.push((n.textContent ?? '').trim().slice(0, 20));
      }
      for (const e of root.querySelectorAll('button,a[href],input,select')) {
        if (!vis(e)) continue;
        const r = e.getBoundingClientRect();
        if (r.width < 44 || r.height < 44) tiny.push(e.id || e.textContent.trim().slice(0, 20));
      }
      return { small, tiny, overflow: document.documentElement.scrollWidth > innerWidth };
    });
    assert.deepEqual(m.small, []);
    assert.deepEqual(m.tiny, []);
    assert(!m.overflow, 'horizontal overflow');
    if (name)
      await p
        .locator('#collide')
        .screenshot({ path: `docs/images/${name}.jpg`, type: 'jpeg', quality: 85 });
    await ctx.close();
    checks.push(
      `${w}x${h} touch: breather run by taps (omega ${c.omega.toFixed(4)}); collision panel words >=14 px, targets >=44 px, no horizontal overflow`,
    );
  }

  // C5 (#82): the collisions panel in Japanese; formulas and the C numbers stay as they are.
  const kja = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  track(kja);
  await kja.goto(`${url}?lang=ja`);
  await kja.waitForFunction(() => {
    const button = document.getElementById('collide-open');
    return button instanceof HTMLButtonElement && !button.disabled;
  });
  await kja.locator('#collide-open').click();
  await kja.waitForFunction(() => window.collideView);
  assert.equal(await kja.textContent('#collide-title'), '衝突とブリーザー');
  assert.equal(await kja.getAttribute('#collide-title', 'lang'), 'ja');
  assert.equal(await kja.textContent('#collide-run'), '走らせる');
  assert.equal(await kja.textContent('#c-a-name'), 'ずれ(測定)');
  assert.match((await kja.textContent('#c-a-theory')) ?? '', /^理論 2√\(1−v²\) ln\(1\/v\) = \d/);
  assert.equal(await kja.textContent('#collide-param-name'), 'それぞれの速さ v');
  await kja.locator('#lang').click();
  assert.equal(await kja.textContent('#collide-run'), 'Run');
  assert.equal(await kja.textContent('#collide-param-name'), 'Speed of each, v');
  await kja.close();
  checks.push(
    'collisions in Japanese: titles, controls, readout names and theory lines; the switch returns to English',
  );

  // Languages (#69, docs/i18n.md): ?lang=ja words the moved parts in Japanese, marks the rest English,
  // and the switch returns to English. Nothing is stored, so a plain address is English again.
  const ja = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  track(ja);
  await ja.goto(`${url}?lang=ja`);
  await ja.waitForFunction(() => window.fieldView);
  assert.equal(await ja.getAttribute('html', 'lang'), 'ja');
  assert.equal(await ja.textContent('.edition'), '01 / 場の観測所');
  assert.equal(await ja.getAttribute('#mute', 'aria-label'), '音楽を消す');
  // C4 (#81): the night is fully translated, so #line carries no English mark any more.
  assert.equal(await ja.getAttribute('#line', 'lang'), null);
  // C1 (#78): the entry card and free observation are Japanese and name their own language; the collisions
  // panel waits for C5 and stays English.
  assert.equal(await ja.textContent('#welcome-title'), '一夜。線の上の 5 つの turn。');
  assert.equal(await ja.getAttribute('#welcome-title', 'lang'), 'ja');
  assert.equal(await ja.textContent('#start'), '自由観測');
  assert.equal(await ja.getAttribute('#observatory', 'lang'), null);
  // C5 (#82): the collisions panel is translated too, so it carries no English mark.
  assert.equal(await ja.getAttribute('#collide', 'lang'), null);
  await ja.locator('#start').click();
  assert.equal(await ja.textContent('#state-label'), '一時停止中');
  assert.equal(await ja.textContent('#pause'), '再開');
  assert.equal(await ja.textContent('#force-label'), '惰性 · ε = 0');
  assert.equal(await ja.getAttribute('#left', 'aria-label'), '左へ押す');
  await ja.locator('#back-line').click();
  // C2 (#79): the night's HUD and controls; the scenes wait for C3 and stay English.
  await ja.locator('#line-start').click();
  // The first mark is set when the hut scene is answered (src/line.c start_leg).
  await toAnswers(ja, true);
  await ja.locator('#scene-options .answer').first().click();
  assert.equal(await ja.textContent('#line-leg'), '区間 1 / 5 · 堰へ');
  assert.equal(await ja.getAttribute('#line-leg', 'lang'), 'ja');
  assert.equal(await ja.textContent('#line-goal'), 'turn を堰の印まで運び、止める。');
  assert.equal(await ja.textContent('#l-motor'), '停止');
  assert.equal(await ja.textContent('[data-motor=down] span'), '谷を下る');
  assert.equal(await ja.textContent('#line-restart'), '夜をやり直す');
  await ja.locator('#lang').click();
  assert.equal(await ja.textContent('#line-leg'), 'LEG 1 / 5 · TO THE WEIR');
  assert.equal(
    await ja.textContent('#line-goal'),
    'Bring the turn to the weir mark and let it stand still.',
  );
  assert.equal(await ja.textContent('#l-motor'), 'stopped');
  await ja.locator('#line-leave').click();
  assert.equal(await ja.textContent('#welcome-title'), 'One night. Five turns of the line.');
  assert.equal(await ja.textContent('#state-label'), 'Paused');
  assert.equal(await ja.getAttribute('html', 'lang'), 'en');
  assert.equal(await ja.textContent('.edition'), '01 / FIELD OBSERVATORY');
  assert.equal(await ja.getAttribute('#line', 'lang'), null);
  await ja.locator('#lang').click();
  await ja.reload();
  await ja.waitForFunction(() => window.fieldView);
  assert.equal(await ja.getAttribute('html', 'lang'), 'ja');
  await ja.goto(url);
  await ja.waitForFunction(() => window.fieldView);
  assert.equal(await ja.getAttribute('html', 'lang'), 'en');
  await ja.close();
  checks.push(
    'languages: ?lang=ja words the masthead, footer, entry card and free observation (C1), the night HUD and controls (C2), untranslated panels are lang="en", the switch returns to English, nothing is stored',
  );

  // C3 (#80): the scenes in Japanese, one to one with the English (speakers, lines, answers, notes); a scene left
  // open is drawn again in the new language and still waits for its answer.
  const story = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  track(story);
  await story.goto(`${url}?lang=ja`);
  await story.waitForFunction(() => {
    const button = document.getElementById('line-start');
    return button instanceof HTMLButtonElement && !button.disabled;
  });
  await story.locator('#line-start').click();
  let sv = await line(story);
  assert.deepEqual(sv.untranslated, []);
  assert.equal(sv.scene, 'hut');
  assert.equal(await story.textContent('#scene-title'), '中継小屋、夜の十時');
  assert.equal(await story.getAttribute('#scene', 'lang'), 'ja');
  assert.match(sv.sceneText ?? '', /^エイダダムがしゃべってる/);
  // The log lists what has been read, and the switch keeps the line on screen (#131).
  await story.locator('#scene-options .next').click();
  await story.locator('#scene-log').click();
  assert.equal(await story.locator('#scene-history .row').count(), 2);
  await story.locator('#scene-log').click();
  await story.locator('#lang').click();
  assert.match((await story.textContent('#scene-text')) ?? '', /past the red line/);
  await story.locator('#lang').click();
  await toAnswers(story, true);
  assert.equal(await story.textContent('#scene-options .answer'), '最初の turn を送る');
  await story.locator('#lang').click();
  sv = await line(story);
  assert.equal(await story.textContent('#scene-options .answer'), 'Send the first turn');
  assert.equal(await story.textContent('#scene-title'), 'The relay hut, ten at night');
  assert.equal(sv.scene, 'hut');
  assert(sv.paused, 'the scene still waits for its answer');
  await story.close();
  checks.push(
    'scenes in Japanese: one to one with the English (untranslated 0), speakers in katakana, redrawn in place on the switch',
  );

  const fallback = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  track(fallback, { fallback: true });
  await fallback.route('**/assets/**', (route) => route.fulfill({ status: 404, body: '' }));
  await fallback.goto(url);
  await fallback.waitForFunction(() => window.fieldView);
  assert(await fallback.locator('#art-warning').isVisible());
  assert.equal((await inspect(fallback)).artLoaded, false);
  await fallback.locator('#start').click();
  await fallback.keyboard.down('d');
  await waitTime(fallback, 3);
  await fallback.keyboard.up('d');
  assert((await inspect(fallback)).position > 0.1);
  await fallback.close();
  checks.push('missing illustration keeps readable controls and measured physics');
  assert.deepEqual(errors, []);
  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(failedResponses, []);
  assert.deepEqual(external, []);
  checks.push('page errors 0; console errors 0; unexpected HTTP failures 0; external requests 0');
  const images = [];
  for (const name of [
    'before.png',
    'title.jpg',
    'coasting.jpg',
    'contracted.jpg',
    'mobile.jpg',
    'line-play.jpg',
    'line-choice.jpg',
    'line-bottom.jpg',
    'line-ending-ford.jpg',
    'line-ending-siren.jpg',
    'line-mobile.jpg',
    'collide-pair.jpg',
    'collide-breather.jpg',
    'collide-mobile.jpg',
  ]) {
    const file = `docs/images/${name}`;
    images.push({ file, bytes: (await stat(file)).size });
  }
  const summary = {
    checks,
    errors,
    consoleErrors,
    failedResponses,
    externalRequests: external,
    images,
  };
  await writeFile('out/smoke.json', `${JSON.stringify(summary, null, 2)}\n`);
  console.log(JSON.stringify(summary, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
