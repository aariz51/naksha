/* Voice is the whole accessibility claim of this product: someone who cannot
   fill a form in English should still be able to state a plot. So it gets
   tested the way it will be used — real speech, seven languages, and the
   numbers checked against what was actually said. */
import { readFileSync } from 'fs';

const BASE = process.env.BASE || 'http://localhost:3311';
const EXPECT = [
  { f: 'en_feet', lang: 'English, spoken in feet', width: 9.14, depth: 18.29, roadWidth: 9.14, floors: 3 },
  { f: 'hi',      lang: 'Hindi',    width: 12, depth: 18, roadWidth: 9,  floors: 4 },
  { f: 'kn',      lang: 'Kannada',  width: 10, depth: 15, roadWidth: 9,  floors: 2 },
  { f: 'ta',      lang: 'Tamil',    width: 12, depth: 20, roadWidth: 7,  floors: 3 },
  { f: 'mr',      lang: 'Marathi',  width: 15, depth: 20, roadWidth: 12, floors: 5 },
  { f: 'bn',      lang: 'Bengali',  width: 10, depth: 18, roadWidth: 9,  floors: 3 },
  { f: 'te',      lang: 'Telugu',   width: 14, depth: 18, roadWidth: 9,  floors: 3 },
];
const near = (a, b) => a !== null && Math.abs(a - b) <= Math.max(0.2, b * 0.03);

let pass = 0, fail = 0;
for (const c of EXPECT) {
  const buf = readFileSync(`tests/audio/${c.f}.mp3`);
  const fd = new FormData();
  fd.append('audio', new Blob([buf], { type: 'audio/mpeg' }), 'speech.mp3');
  const r = await fetch(`${BASE}/api/listen`, { method: 'POST', body: fd });
  const d = await r.json();
  if (!r.ok) { fail++; console.log(`  FAIL ${c.lang} — HTTP ${r.status} ${d.error}`); continue; }
  const bad = [];
  for (const k of ['width', 'depth', 'roadWidth', 'floors']) {
    if (!near(d[k], c[k])) bad.push(`${k} ${d[k]} ≠ ${c[k]}`);
  }
  if (bad.length) { fail++; console.log(`  FAIL ${c.lang}\n       heard: "${(d.transcript||'').slice(0,90)}"\n       ${bad.join(', ')}`); }
  else { pass++; console.log(`  ok   ${c.lang.padEnd(26)} ${d.width}m × ${d.depth}m · ${d.roadWidth}m road · ${d.floors} floors`); }
}
console.log(`\n${pass}/${pass + fail} languages parsed correctly\n`);
process.exit(fail ? 1 : 0);
