// Browser smoke test (Chromium + Playwright, software GL via SwiftShader).
// Serves dist/ at /defend-tomistan/, starts a run from the menu, drags palisade lines across both
// gaps, places towers, takes a day screenshot, sounds the horn, plays the night at ×8 with the
// Captain swinging, takes a night screenshot, continues to day 2 if the night was held, and then
// opens the perf scene (500 units) and places / removes blocks. Fails on any console error.
// usage: npm run build && node tools/smoke.js [outDir]
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve('dist');
const out = path.resolve(process.argv[2] || 'reports/smoke');
fs.mkdirSync(out, { recursive: true });
const TYPES = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.map': 'application/json',
};
const srv = http
  .createServer((q, s) => {
    let u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/defend-tomistan\/?/, '/');
    if (u.endsWith('/')) u += 'index.html';
    fs.readFile(path.join(root, u), (e, d) => {
      if (e) {
        s.writeHead(404);
        return s.end();
      }
      s.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' });
      s.end(d);
    });
  })
  .listen(0);
const port = /** @type {any} */ (srv.address()).port;
const base = `http://localhost:${port}/defend-tomistan/`;

const browser = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));
const report = {};
const sleep = (ms) => page.waitForTimeout(ms);
const state = () =>
  page.evaluate(() => {
    const g = window.__game;
    const w = g.world;
    return {
      phase: w && w.phase,
      night: w && w.night,
      tick: w && w.tick,
      res: w && w.supplies,
      structures: w ? w.structures.filter((s) => !s.removed).length : 0,
      keepHp: w && w.structures[w.keepId].hp,
      alive: w && w.enemiesAlive,
      stats: { ...g.stats },
    };
  });
async function tile(x, y) {
  return page.evaluate(([x, y]) => window.__game.tileToScreen(x, y), [x, y]);
}
async function drag(x0, y0, x1, y1) {
  const a = await tile(x0, y0),
    b = await tile(x1, y1);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  await sleep(150);
  await page.mouse.up();
  await sleep(150);
}
async function sample(label, ms = 3000) {
  // fps over a window, relative to the SwiftShader baseline
  const a = await page.evaluate(() => performance.now());
  const f0 = await page.evaluate(() => window.__frames || 0);
  await sleep(ms);
  const s = await state();
  report[label] = {
    fps: s.stats.fps,
    calls: s.stats.calls,
    triangles: s.stats.triangles,
    units: s.stats.units,
    simMs: s.stats.simMs,
    steps: s.stats.steps,
  };
  void a;
  void f0;
  return s;
}

try {
  // ---- menu → run
  await page.goto(base + '?debug=1');
  await sleep(1200);
  await page.screenshot({ path: path.join(out, '0-menu.png') });
  await sample('baselineMenu', 2500); // empty scene: the SwiftShader ceiling on this machine
  await page.click('button[data-a="run"]');
  await sleep(1500);
  let s = await state();
  if (s.phase !== 0) throw new Error('run did not start in DAY');
  report.start = s.res;

  // ---- day: palisade lines across both gaps, towers inside
  await page.keyboard.press('Digit1');
  await drag(33, 22, 33, 25); // east gap
  await drag(21, 33, 25, 33); // south ford
  await page.keyboard.press('Digit4');
  for (const [x, y] of [
    [30, 23],
    [23, 30],
  ]) {
    const p = await tile(x, y);
    await page.mouse.click(p.x, p.y);
    await sleep(120);
  }
  // hover a ghost for the path-line preview screenshot
  await page.keyboard.press('Digit1');
  const hv = await tile(28, 27);
  await page.mouse.move(hv.x, hv.y);
  await sleep(400);
  report.costTag = await page.evaluate(() => {
    const t = document.querySelector('.costtag');
    return t && getComputedStyle(t).display !== 'none' ? t.textContent : null;
  });
  if (!report.costTag || !/·\s*6/.test(report.costTag))
    throw new Error(`cost tag missing: ${report.costTag}`);
  s = await sample('day', 2500);
  report.afterBuild = { res: s.res, structures: s.structures };
  if (s.structures < 1 + 9 + 2) throw new Error(`expected walls and towers, got ${s.structures} structures`);
  await page.screenshot({ path: path.join(out, '1-day.png') });
  await page.keyboard.press('Escape');

  // ---- horn → night
  await page.click('button.horn');
  await sleep(500);
  s = await state();
  if (s.phase !== 1) throw new Error('horn did not start the night');
  await page.evaluate(() => (window.__game.clock.debugSpeed = 2));
  // the captain fights at the east gap
  const c = await tile(31, 24);
  await page.mouse.move(c.x, c.y);
  await page.keyboard.down('KeyD');
  await sleep(1200);
  await page.keyboard.up('KeyD');
  // attack with Space (the laptop / trackpad binding); check the sim sees the held attack
  await page.keyboard.down('Space');
  await sleep(200);
  if (!(await page.evaluate(() => window.__game.world.hero.attackHeld)))
    throw new Error('Space did not attack');
  s = await sample('night', 4000);
  report.nightMid = { alive: s.alive, keepHp: s.keepHp };
  await page.screenshot({ path: path.join(out, '2-night.png') });
  await page.keyboard.down('Shift');
  await sleep(800);
  if (!(await page.evaluate(() => window.__game.clock.tactical)))
    throw new Error('Shift did not open the tactical view');
  await page.screenshot({ path: path.join(out, '3-night-tactical.png') });
  await page.keyboard.up('Shift');
  await page.keyboard.press('KeyQ');
  await page.evaluate(() => (window.__game.clock.debugSpeed = 8));
  for (let k = 0; k < 120; k++) {
    s = await state();
    if (s.phase !== 1) break;
    await sleep(500);
  }
  await page.keyboard.up('Space');
  report.nightEnd = { phase: s.phase, keepHp: s.keepHp, tick: s.tick };
  await page.screenshot({ path: path.join(out, '4-dawn.png') });
  if (s.phase === 2) {
    // the dawn draft: Continue stays disabled until a boon (and the night's road) is chosen
    if (!(await page.$eval('.panel.dawn button.go', (b) => b.disabled)))
      throw new Error('Continue was enabled before the draft');
    await page.click('.panel.dawn [data-boon]');
    await sleep(300);
    if (await page.$('.panel.dawn [data-threat]')) {
      await page.click('.panel.dawn [data-threat]');
      await sleep(300);
    }
    await page.screenshot({ path: path.join(out, '4b-dawn-picked.png') });
    report.boons = await page.evaluate(() => Array.from(window.__game.world.boons));
    await page.click('.panel.dawn button.go');
    await sleep(600);
    s = await state();
    if (s.phase !== 0 || s.night !== 2) throw new Error('continue did not start day 2');
    report.day2 = { res: s.res, keepHp: s.keepHp, structures: s.structures };
    await page.screenshot({ path: path.join(out, '4c-day2-preview.png') });
  }

  // ---- perf scene: same board with 0 units (baseline), then 500
  await page.goto(base + '?scene=perf&n=0&debug=1');
  await sleep(1500);
  await sample('perfBaseline0', 3000);
  await page.goto(base + '?scene=perf&n=500&debug=1');
  await sleep(2000);
  for (const [x, y] of [
    [20, 20],
    [21, 20],
    [22, 20],
    [26, 28],
  ]) {
    const p = await tile(x, y);
    await page.mouse.click(p.x, p.y);
    await sleep(80);
  }
  s = await sample('perf', 5000);
  await page.screenshot({ path: path.join(out, '5-perf.png') });
  const p = await tile(22, 20);
  await page.mouse.click(p.x, p.y); // remove one block
  await sleep(300);
  report.perfBlocks = await page.evaluate(() => {
    const g = window.__game.world.grid;
    let n = 0;
    for (let i = 0; i < g.N; i++) if (g.flags[i] & 512) n++;
    return n;
  });
} catch (e) {
  errors.push('SMOKE: ' + (e && e.message ? e.message : String(e)));
  await page.screenshot({ path: path.join(out, 'failure.png') }).catch(() => {});
}
report.errors = errors;
fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
srv.close();
process.exit(errors.length ? 1 : 0);
