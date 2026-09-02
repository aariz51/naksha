/* End-to-end check of the things a user actually does: load the page, see the
   3D view, produce the statement, and have it survive an edit. Runs against a
   local dev server with a standalone Chromium. */
import { chromium } from '/Users/aarizazizrasheed/cyber-fraud-action-room/node_modules/playwright/index.mjs';

const BASE = process.env.BASE || 'http://localhost:3311';
let pass = 0, fail = 0;
const ok = (n, c, d = '') => { c ? (pass++, console.log(`  ok   ${n}`)) : (fail++, console.log(`  FAIL ${n}${d ? ' — ' + d : ''}`)); };

const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1440, height: 1000 } });
const errs = [];
pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
pg.on('pageerror', e => errs.push(String(e)));

console.log('\n— landing —');
await pg.goto(BASE, { waitUntil: 'networkidle' });
ok('landing renders a heading', await pg.locator('h1').first().isVisible());
ok('landing does not claim to approve', !/\bwe approve\b/i.test(await pg.textContent('body')));

console.log('\n— check page —');
await pg.goto(`${BASE}/check`, { waitUntil: 'networkidle' });
await pg.waitForTimeout(2500);
ok('3D canvas mounted', await pg.locator('canvas').count() === 1);
ok('voice button present', await pg.getByRole('button', { name: /speak the dimensions/i }).isVisible());
ok('photo button present', await pg.getByRole('button', { name: /site photograph/i }).isVisible());

const checks = await pg.locator('.chk').count();
ok(`bylaw checks render (${checks})`, checks >= 6, `got ${checks}`);
ok('every check carries a rule id', (await pg.locator('.chk-rule').count()) === checks);

const verdict = await pg.locator('.verdict-h').first().textContent();
ok('default plot demonstrates a blocker', /would send this file back/i.test(verdict), verdict);
ok('red herring shown', await pg.locator('.herring').count() >= 1);

console.log('\n— the statement —');
await pg.getByRole('button', { name: /prepare the statement/i }).click();
await pg.waitForSelector('#report', { timeout: 5000 });
const rep = await pg.textContent('#report');
ok('report renders', rep.length > 400);
ok('report states it is not an approval', /not an approval/i.test(rep));
ok('report carries a reference number', /NK-\d{8}-[A-Z0-9]{5}/.test(rep));
ok('report carries the rule set version', rep.includes('model-v2026.08.1'));
const rows = await pg.locator('.rep-checks tbody tr').count();
ok(`report lists every check (${rows})`, rows === checks, `${rows} vs ${checks}`);
ok('report names what to change', /what to change before filing/i.test(rep));
ok('print button appears', await pg.getByRole('button', { name: /print or save as pdf/i }).isVisible());

console.log('\n— the statement retires when figures change —');
const w = pg.locator('.f input').first();
await w.fill('9');
await pg.waitForTimeout(400);
ok('stale statement removed after an edit', await pg.locator('#report').count() === 0);
ok('verdict recomputed live', (await pg.locator('.verdict-s').first().textContent()).includes('Plot'));

console.log('\n— print layout —');
await pg.getByRole('button', { name: /prepare the statement/i }).click();
await pg.waitForSelector('#report');
await pg.emulateMedia({ media: 'print' });
await pg.waitForTimeout(300);
ok('controls hidden on paper', !(await pg.locator('.capture').first().isVisible().catch(() => false)));
ok('3D canvas hidden on paper', !(await pg.locator('.scene').first().isVisible().catch(() => false)));
ok('report visible on paper', await pg.locator('#report').isVisible());
await pg.pdf({ path: 'tests/statement.pdf', format: 'A4', printBackground: true });
await pg.emulateMedia({ media: 'screen' });

console.log('\n— api surface —');
for (const r of ['/api/listen', '/api/see']) {
  const res = await pg.request.post(`${BASE}${r}`, { multipart: {} });
  ok(`${r} rejects an empty request without a crash`, res.status() >= 400 && res.status() < 500, `status ${res.status()}`);
}

console.log('\n— console —');
const real = errs.filter(e => !/favicon|Download the React DevTools|WebGL|Third-party/i.test(e));
ok('no runtime errors', real.length === 0, real.slice(0, 3).join(' | '));

await pg.screenshot({ path: 'tests/check.png', fullPage: true });
await b.close();
console.log(`\n${pass} passed, ${fail} failed\n`);
process.exit(fail ? 1 : 0);
