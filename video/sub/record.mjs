/**
 * Screen recording for the submission cut.
 *
 * Thirteen segments, one per narration take. Segments 1-8 are the citizen
 * journey recorded against the live site; 9-13 are the build explanation,
 * recorded against a local page that renders the project's real source.
 *
 * Each segment is recorded longer than its narration so the moment worth
 * showing can be chosen afterwards rather than guessed at while recording.
 */
import { chromium } from '/Users/aarizazizrasheed/cyber-fraud-action-room/node_modules/playwright/index.mjs';
import { mkdirSync, renameSync, readdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

const BASE = process.env.BASE || 'https://naksha-wheat.vercel.app';
const OUT = resolve('segments');
const CODE = 'file://' + resolve('code/viewer.html');
const PHOTO = resolve('../site-photo.jpg');
const W = 1600, H = 900;
mkdirSync(OUT, { recursive: true });

/* Playwright's Chromium is built without --use-file-for-fake-audio-capture, so
   the microphone is substituted a layer up instead. Everything downstream is
   genuine: the click, MediaRecorder, the upload and the transcription. */
const MIC_B64 = readFileSync(resolve('../../tests/audio/kn.mp3')).toString('base64');
const MIC_SHIM = `
  const bytes = Uint8Array.from(atob("${MIC_B64}"), c => c.charCodeAt(0));
  navigator.mediaDevices.getUserMedia = async () => {
    const ac = new AudioContext();
    const buf = await ac.decodeAudioData(bytes.buffer.slice(0));
    const src = ac.createBufferSource();
    src.buffer = buf;
    const dest = ac.createMediaStreamDestination();
    src.connect(dest); src.start();
    return dest.stream;
  };
`;

const only = process.argv[2] ? Number(process.argv[2]) : null;
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function seg(n, ms, body) {
  if (only && only !== n) return;
  const dir = `${OUT}/tmp${n}`;
  const browser = await chromium.launch({ args: ['--hide-scrollbars', '--force-device-scale-factor=1'] });
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    permissions: ['microphone', 'geolocation'],
    geolocation: { latitude: 12.9716, longitude: 77.5946, accuracy: 12 },
    recordVideo: { dir, size: { width: W, height: H } },
  });
  const page = await ctx.newPage();
  await page.addInitScript(MIC_SHIM);
  const t0 = Date.now();
  try { await body(page); } catch (e) { console.log(`  seg${n} error: ${e.message}`); }
  const left = ms - (Date.now() - t0);
  if (left > 0) await wait(left);
  await ctx.close(); await browser.close();
  renameSync(`${dir}/${readdirSync(dir).find(x => x.endsWith('.webm'))}`, `${OUT}/seg${n}.webm`);
  console.log(`  seg${n}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

const settle = async (p, ms = 1800) => { await p.waitForLoadState('networkidle'); await wait(ms); };
const goCheck = async (p) => { await p.goto(`${BASE}/check`); await settle(p, 3000); };
const codePanel = async (p, k) => { await p.goto(`${CODE}?p=${k}`); await settle(p, 1400); };

/* ---------------- PART ONE — the citizen journey ---------------- */

// 1 — the wait, on the landing page
await seg(1, 16000, async (p) => {
  await p.goto(BASE); await settle(p, 2400);
  for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 22); await wait(95); }
});

// 2 — what it is: the published-limits argument
await seg(2, 14000, async (p) => {
  await p.goto(BASE); await settle(p, 1800);
  await p.evaluate(() => document.querySelector('.facts')?.scrollIntoView({ block: 'center' }));
  await wait(3200);
  await p.evaluate(() => document.querySelector('#how')?.scrollIntoView({ block: 'start' }));
  await wait(4000);
});

// 3 — speaking the plot
await seg(3, 11000, async (p) => {
  await goCheck(p);
  const b = p.getByRole('button', { name: /speak the dimensions/i });
  await b.scrollIntoViewIfNeeded(); await wait(900); await b.hover(); await wait(2200);
});

// 4 — the Kannada result, through the real API
await seg(4, 27000, async (p) => {
  await goCheck(p);
  const b = p.getByRole('button', { name: /speak the dimensions/i });
  await b.scrollIntoViewIfNeeded(); await wait(600); await b.click();
  await wait(12200);
  const stop = p.getByRole('button', { name: /^stop/i });
  if (await stop.count()) await stop.click();
  await p.waitForSelector('.heard', { timeout: 25000 }).catch(() => {});
  await wait(4200);
});

// 5 — the site photograph, dated and located
await seg(5, 25000, async (p) => {
  await goCheck(p);
  await p.setInputFiles('input[type=file]', PHOTO);
  await p.waitForSelector('.shot', { timeout: 45000 }).catch(() => {});
  await wait(1200);
  await p.evaluate(() => document.querySelector('.shot')?.scrollIntoView({ block: 'center' }));
  await wait(5500);
});

// 6 — envelope against massing
await seg(6, 19000, async (p) => {
  await goCheck(p);
  await p.evaluate(() => document.querySelector('.scene')?.scrollIntoView({ block: 'center' }));
  await wait(2600);
  const box = await p.locator('.scene').boundingBox();
  if (box) {
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await p.mouse.move(cx, cy); await p.mouse.down();
    for (let i = 0; i < 55; i++) { await p.mouse.move(cx + i * 4.2, cy - i * 0.6); await wait(48); }
    await p.mouse.up();
  }
  await wait(1800);
});

// 7 — the seven checks, and what not to redraw
await seg(7, 17000, async (p) => {
  await goCheck(p);
  await p.evaluate(() => document.querySelector('.herring')?.scrollIntoView({ block: 'center' }));
  await wait(3800);
  for (let i = 0; i < 28; i++) { await p.mouse.wheel(0, 24); await wait(100); }
  await wait(2200);
});

// 8 — the statement for the counter
await seg(8, 27000, async (p) => {
  await goCheck(p);
  await p.setInputFiles('input[type=file]', PHOTO);
  await p.waitForSelector('.shot', { timeout: 45000 }).catch(() => {});
  const prep = p.getByRole('button', { name: /prepare the statement/i });
  await prep.scrollIntoViewIfNeeded(); await wait(700); await prep.click();
  await p.waitForSelector('#report', { timeout: 9000 });
  await wait(2400);
  for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 24); await wait(95); }
  await wait(1500);
});

/* ---------------- PART TWO — how it was built ---------------- */

// 9 — the shape of the app, then the envelope code
await seg(9, 17000, async (p) => {
  await codePanel(p, 'structure'); await wait(6200);
  await codePanel(p, 'scene'); await wait(7000);
});

// 10 — two models, two narrow jobs
await seg(10, 17000, async (p) => { await codePanel(p, 'models'); await wait(14000); });

// 11 — the constraint: it may not measure
await seg(11, 16000, async (p) => { await codePanel(p, 'refuse'); await wait(13000); });

// 12 — the deterministic engine, version stamped
await seg(12, 15000, async (p) => { await codePanel(p, 'engine'); await wait(12000); });

// 13 — back to the app, on what it refuses to do
await seg(13, 16000, async (p) => {
  await p.goto(BASE); await settle(p, 1800);
  await p.evaluate(() => document.querySelector('.bound')?.scrollIntoView({ block: 'center' }));
  await wait(11000);
});

console.log('\nsegments in', OUT);
