# Naksha — submission video

Two halves, as the form requires. Minute one demonstrates the citizen journey.
Minute two explains how it was built and why those choices were made.
Hard ceiling 2:00; this targets about 1:57.

## PART ONE — the demo, as a citizen

1. Build a house in India and you file a building plan, then wait. Eight weeks
   later a clerk tells you the floor area was over the ceiling by twenty square
   metres. Arithmetic could have told you that on day one.

2. This is Naksha. Every limit it checks is already published by your own
   municipality. You have simply never been able to check yourself against them.

3. I do not type my plot. I speak it, in Kannada.

4. It heard ten metres by fifteen, a nine metre road, two floors, and it shows me
   what it heard so I can correct it first.

5. A site photograph becomes a dated record with coordinates, and it reports one
   floor standing. It measures nothing, and it says so.

6. Now the rules stop being a table. Green is the envelope my bylaw allows. The
   solid block is what I have drawn. Mine pokes out of it.

7. Seven checks. Every setback here is legal. Floor area is what returns this
   file, and it tells me not to redraw the setbacks.

8. Then one page for the counter. My figures, the findings, the rule set version.
   It approves nothing.

## PART TWO — how it was built, and why

9. It is a Next.js app, built with Codex throughout. The envelope is
   react-three-fiber, kept deliberately plain: a survey drawing in three
   dimensions, not an architectural render.

10. Two OpenAI models do two narrow jobs. Transcription turns speech in any Indian
    language into numbers, converting feet and gaj. Vision describes the
    photograph and counts visible storeys.

11. Neither model decides anything. The vision prompt forbids it from estimating a
    single dimension, because no phone photograph establishes a setback to the
    centimetre an inspector would accept.

12. Every verdict comes from a deterministic rule engine. Same numbers in, same
    answer out, each check carrying the rule and the rule set version that
    produced it.

13. That was the whole design choice. A tool here is only worth having if it is
    honest about what it cannot do. So it never measures, never approves, and says
    both on screen.

14. Naksha is live, needs no login, and stores nothing.
