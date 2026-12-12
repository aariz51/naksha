/**
 * Screen recording for the Naksha demo.
 *
 * Nine segments, one per narration take. Chromium is launched with a fake
 * microphone fed from a real Kannada recording, so the voice segment is not
 * mimed — the audio genuinely goes to the transcription API and the numbers
 * that appear are the ones it actually returned.
 *
 * Standalone Chromium, never the browser extension: an automation banner across
 * the top of the frame would be in the finished video.
 */
import { chromium } from '/Users/aarizazizrasheed/cyber-fraud-action-room/node_modules/playwright/index.mjs';
import { mkdirSync, renameSync, readdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

const BASE = process.env.BASE || 'http://localhost:3311';
const OUT = resolve('segments');
const MIC = resolve('../tests/audio/kn.mp3');

/* Chromium's --use-file-for-fake-audio-capture is compiled out of Playwright's
   build: the fake device returns silence, the transcriber hears nothing and
   invents a word. So the microphone is substituted one layer up instead, by
   handing getUserMedia a MediaStream sourced from a real recording.
   Everything downstream of that is genuine — the button click, MediaRecorder,
   the upload, the transcription, and the numbers that come back. Only the
   hardware is stubbed, which is all the Chromium flag was ever meant to do. */
const MIC_B64 = readFileSync(MIC).toString('base64');
const MIC_SHIM = `
  const b64 = "${MIC_B64}";
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  navigator.mediaDevices.getUserMedia = async () => {
    const ac = new AudioContext();
    const buf = await ac.decodeAudioData(bytes.buffer.slice(0));
    const src = ac.createBufferSource();
    src.buffer = buf;
    const dest = ac.createMediaStreamDestination();
    src.connect(dest);
    src.start();
    return dest.stream;
  };
`;
const PHOTO = resolve('site-photo.jpg');
const W = 1600, H = 900;
mkdirSync(OUT, { recursive: true });

const only = process.argv[2] ? Number(process.argv[2]) : null;
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function seg(n, durationMs, body) {
  if (only && only !== n) return;
  const dir = `${OUT}/tmp${n}`;
  const launchedAt = Date.now();
  const browser = await chromium.launch({
    args: [
      '--use-fake-ui-for-media-stream',
      '--use-fake-device-for-media-capture',
      `--use-file-for-fake-audio-capture=${MIC}`,
      '--autoplay-policy=no-user-gesture-required',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
    ],
  });
  const ctx = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    permissions: ['microphone', 'geolocation'],
    geolocation: { latitude: 12.9716, longitude: 77.5946, accuracy: 12 },
    recordVideo: { dir, size: { width: W, height: H } },
  });
  const page = await ctx.newPage();
  await page.addInitScript(MIC_SHIM);
  page.__launchedAt = launchedAt;
  const t0 = Date.now();
  try {
    await body(page);
  } catch (e) {
    console.log(`  seg${n} body error: ${e.message}`);
  }
  const left = durationMs - (Date.now() - t0);
  if (left > 0) await wait(left);
  await ctx.close();
  await browser.close();
  const f = readdirSync(dir).find(x => x.endsWith('.webm'));
  renameSync(`${dir}/${f}`, `${OUT}/seg${n}.webm`);
  console.log(`  seg${n}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

/* Settling: the canvas needs a beat to paint, and recording a half-drawn scene
   is the fastest way to get a white flash at the head of a segment. */
const settle = async (page, ms = 1800) => { await page.waitForLoadState('networkidle'); await wait(ms); };
const goCheck = async (page) => { await page.goto(`${BASE}/check`); await settle(page, 2600); };

// 1 — the problem, on the landing page
await seg(1, 17000, async (page) => {
  await page.goto(BASE);
  await settle(page, 2200);
  for (let i = 0; i < 26; i++) { await page.mouse.wheel(0, 26); await wait(90); }
  await wait(1200);
  for (let i = 0; i < 22; i++) { await page.mouse.wheel(0, 30); await wait(90); }
});

// 2 — what it is: into the tool
await seg(2, 15000, async (page) => {
  await page.goto(BASE);
  await settle(page, 1600);
  const cta = page.getByRole('link', { name: /check|start|plan/i }).first();
  if (await cta.count()) { await cta.hover(); await wait(700); await cta.click(); }
  else await page.goto(`${BASE}/check`);
  // the canvas needs several seconds to compile shaders and paint; cutting to a
  // dark empty box under this line makes the product look broken
  await settle(page, 7000);
  await page.waitForFunction(() => {
    const c = document.querySelector('canvas');
    return c && c.width > 0;
  }, { timeout: 15000 }).catch(() => {});
  await wait(2500);
});

// 3 — the voice button
await seg(3, 6000, async (page) => {
  await goCheck(page);
  const b = page.getByRole('button', { name: /speak the dimensions/i });
  await b.scrollIntoViewIfNeeded();
  await wait(700);
  await b.hover();
  await wait(1600);
});

// 4 — real Kannada speech through the real API
await seg(4, 22000, async (page) => {
  await goCheck(page);
  const b = page.getByRole('button', { name: /speak the dimensions/i });
  await b.scrollIntoViewIfNeeded();
  await wait(600);
  await b.click();
  await wait(12200);                                   // let the clip play out
  const stop = page.getByRole('button', { name: /^stop/i });
  if (await stop.count()) await stop.click();
  await page.waitForSelector('.heard', { timeout: 20000 }).catch(() => {});
  await wait(1500);
  await page.locator('.heard').scrollIntoViewIfNeeded().catch(() => {});
  await wait(2500);
});

// 5 — the site photograph
await seg(5, 17000, async (page) => {
  await goCheck(page);
  const b = page.getByRole('button', { name: /site photograph/i });
  await b.scrollIntoViewIfNeeded();
  await wait(600);
  await page.setInputFiles('input[type=file]', PHOTO);
  await page.waitForSelector('.shot', { timeout: 40000 }).catch(() => {});
  await wait(1400);
  await page.locator('.shot').first().scrollIntoViewIfNeeded().catch(() => {});
  await wait(4500);
});

// 6 — the envelope against the massing
await seg(6, 17000, async (page) => {
  await goCheck(page);
  await page.setInputFiles('input[type=file]', PHOTO).catch(() => {});
  await page.waitForSelector('.shot', { timeout: 40000 }).catch(() => {});
  await page.locator('.scene').scrollIntoViewIfNeeded();
  await wait(3000);
  // a slow manual orbit reads better than the autorotate alone
  const box = await page.locator('.scene').boundingBox();
  if (box) {
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 0; i < 60; i++) { await page.mouse.move(cx + i * 4, cy - i * 0.7); await wait(45); }
    await page.mouse.up();
  }
  await wait(2000);
});

// 7 — the seven checks
await seg(7, 12000, async (page) => {
  await goCheck(page);
  await page.locator('.checks').scrollIntoViewIfNeeded();
  await wait(1800);
  for (let i = 0; i < 34; i++) { await page.mouse.wheel(0, 22); await wait(105); }
  await wait(1200);
});

// 8 — the thing you should not redraw
await seg(8, 14000, async (page) => {
  await goCheck(page);
  const h = page.locator('.herring').first();
  await h.scrollIntoViewIfNeeded();
  await wait(4200);
  for (let i = 0; i < 22; i++) { await page.mouse.wheel(0, 20); await wait(105); }
  await wait(3000);
});

// 9 — the page you carry to the counter
await seg(9, 18000, async (page) => {
  await goCheck(page);
  await page.setInputFiles('input[type=file]', PHOTO).catch(() => {});
  await page.waitForSelector('.shot', { timeout: 40000 }).catch(() => {});
  const prep = page.getByRole('button', { name: /prepare the statement/i });
  await prep.scrollIntoViewIfNeeded();
  await wait(900);
  await prep.click();
  await page.waitForSelector('#report', { timeout: 8000 });
  await wait(2600);
  for (let i = 0; i < 40; i++) { await page.mouse.wheel(0, 24); await wait(95); }
  await wait(1600);
});

console.log('\nsegments written to', OUT);
