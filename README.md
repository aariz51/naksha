# Naksha

**Find out what your building plan would be returned for, before you file it.**

Live: https://naksha-wheat.vercel.app

Naksha is a plan pre-check. It tells a homeowner what a building-plan file would
be returned for, before they pay the fee and wait for an inspector.

Today that answer costs eight weeks. You file, then learn months later that your
floor area was over the ceiling by twenty square metres, when arithmetic could
have shown it instantly. Every authority already publishes these limits. What has
never existed is a way to check yourself against them.

> **This approves nothing.** It is an independent prototype, not a government
> service, and no officer is bound by anything it says. The bylaw figures are a
> synthetic model set rather than any one city's development control rules.

## What it does

**Speak your plot instead of typing it.** Hindi, Kannada, Tamil, Marathi, Bengali,
Telugu or English. Feet and gaj convert to metres. Every number it heard is shown
back for correction before anything is computed, because speech recognition
mishears numbers and a wrong dimension entering silently is the worst failure this
product could have.

**Photograph the site.** The photo becomes a dated record with GPS coordinates, and
a vision model reports how many storeys are visible, which is the fact most often
disputed when someone adds a floor. If the shot is too dark or framed too tight to
serve as a record, it says so while you are still standing there.

**See the envelope in 3D.** Two boxes: the envelope the bylaw allows, and what you
have drawn. If yours pokes out, that is your rejection, visible before anyone
travels to the site. When a photo shows floors already standing, the massing
splits into what exists and what you are adding.

**Seven checks, each with a version stamp.** Front, rear and side setbacks, ground
coverage, floor area ratio, height, and a parking advisory. Each names what the
rule wants, what your plan has, and the gap in centimetres.

**It names what not to redraw.** The most expensive mistake in a returned file is
redrawing the part that was already correct. When your setbacks comply and floor
area is the real blocker, it says so.

**A printable statement.** One A4 page carrying your figures, the findings, the
rule-set version and your photographs. A municipal counter takes paper.

## How the models are used

Two OpenAI models do two narrow jobs, and neither decides anything.

| Model | Job |
|---|---|
| `gpt-4o-transcribe` | Turns spoken plot dimensions into numbers, in any of seven languages, converting feet and gaj |
| `gpt-4.1-mini` (vision) | Describes a site photograph and counts visible storeys |

The vision system prompt forbids the model from estimating a single dimension:

> You are NOT measuring anything. Never estimate a dimension, a setback, an area
> or a height. If asked to, refuse in the description.

That constraint is the point. No monocular phone photograph establishes a setback
to the centimetre a municipal inspector would accept, and pretending otherwise is
the one thing that would make this product dishonest.

**Every verdict comes from a deterministic rule engine** in [`lib/bylaws.ts`](lib/bylaws.ts).
Same numbers in, same answer out, every time. Each check records the rule that
produced it and the version of the rule set it came from, so an answer can be
traced rather than trusted blindly. The app works with no API key at all: voice and
photo simply become unavailable, and the plan check is unaffected.

## Running it

```bash
npm install
npm run dev
```

Voice and photo need an OpenAI key. Everything else runs without one.

```bash
OPENAI_API_KEY=sk-...   # or OPENAI_KEY
```

## Tests

```bash
node tests/e2e.mjs                  # 24 checks: journey, report, print layout, API surface
node tests/voice.mjs                # 7 languages parsed from real speech
BASE=https://naksha-wheat.vercel.app node tests/e2e.mjs    # against production
```

Both suites need Playwright available. `tests/voice.mjs` needs generated audio
samples, which are not committed.

## Layout

```
app/
  page.tsx              landing
  check/page.tsx        the pre-check journey
  api/listen/route.ts   speech  -> plot dimensions
  api/see/route.ts      photo   -> site description
components/
  PlotScene.tsx         the envelope, in 3D (react-three-fiber)
  SiteCapture.tsx       microphone and camera
  PrecheckReport.tsx    the printable statement
lib/
  bylaws.ts             the rule engine
```

Next.js 16 with the App Router, React 19, Tailwind v4, three.js via
react-three-fiber. Built with Codex throughout.

## What it deliberately does not do

- It does not approve anything, and no officer is bound by it.
- It does not measure. Dimensions are the applicant's own, from their plot papers.
- It does not read land records and connects to no municipal system.
- It stores nothing. No login, no account, no upload of your documents.
- The bylaw figures are synthetic. Your authority's will differ, and the version
  that produced any answer is printed beside it.

Built for Build What Moves India.

## Licence

MIT. See [LICENSE](LICENSE).
