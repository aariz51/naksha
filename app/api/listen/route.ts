import { NextResponse } from "next/server";

/**
 * VOICE INTAKE
 * ------------
 * The person applying for a building plan is often not the person who reads
 * development control regulations. They know their plot: "thirty by sixty, on a
 * thirty foot road, I want three floors." That sentence contains every number
 * this engine needs, and asking them to convert it into six labelled boxes is
 * the friction.
 *
 * gpt-4o-transcribe hears it in whatever language it was spoken. gpt-4.1-mini
 * converts it to fields, including the unit conversion Indians actually use:
 * plots are discussed in feet and yards far more often than metres.
 *
 * It fills the form. It does not decide. Every number lands in an input the
 * applicant can see and correct before anything is checked.
 */

export const runtime = "nodejs";
export const maxDuration = 60;

const EXTRACT = `You convert a spoken description of a building plot into metres.

Return ONLY JSON with these keys, using null for anything not actually said:
  width          plot width in METRES
  depth          plot depth in METRES
  roadWidth      width of the abutting road in METRES
  floors         integer number of floors including ground
  proposedHeight total height in METRES

Conversion rules, applied silently:
- 1 foot = 0.3048 m. 1 yard (gaj) = 0.9144 m. 1 gaj = 1 square yard when used
  for area, but when someone says "thirty by sixty" they mean feet unless they
  say metres.
- "Thirty by sixty" is width 30 ft, depth 60 ft, so width 9.14, depth 18.29.
- "Tees foot road" or "thirty foot road" is roadWidth 9.14.
- "Do manzil" is 2 floors. "Teen manzil" is 3.
- If they give floors but not height, estimate nothing. Leave height null.
- Never invent a number that was not spoken.

Return the JSON and nothing else.`;

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY || process.env.OPENAI_KEY;
  if (!key) {
    return NextResponse.json({ error: "Voice needs an OpenAI key on the server." }, { status: 503 });
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    const f = form.get("audio");
    if (f instanceof File) file = f;
  } catch {
    return NextResponse.json({ error: "Could not read the recording." }, { status: 400 });
  }
  if (!file || file.size === 0) {
    return NextResponse.json({ error: "No audio was received." }, { status: 400 });
  }
  if (file.size > 20 * 1024 * 1024) {
    return NextResponse.json({ error: "That recording is too long." }, { status: 413 });
  }

  let transcript = "";
  try {
    const up = new FormData();
    up.append("file", file, file.name || "speech.webm");
    up.append("model", process.env.OPENAI_TRANSCRIBE_MODEL || "gpt-4o-transcribe");
    up.append("response_format", "json");
    const tr = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: up,
    });
    if (!tr.ok) throw new Error(`transcribe ${tr.status}`);
    const tj = (await tr.json()) as { text?: string };
    transcript = tj.text?.trim() ?? "";
  } catch (error) {
    console.error("[listen] transcription failed", error);
    return NextResponse.json(
      { error: "Could not hear that clearly. Type the numbers instead." },
      { status: 502 },
    );
  }
  if (!transcript) {
    return NextResponse.json({ error: "Nothing was said in that recording." }, { status: 422 });
  }

  const heard: Record<string, number | string | null> = {
    transcript,
    width: null, depth: null, roadWidth: null, floors: null, proposedHeight: null,
  };

  try {
    const cr = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        temperature: 0,
        max_tokens: 200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: EXTRACT },
          { role: "user", content: transcript },
        ],
      }),
    });
    const cj = (await cr.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = cj.choices?.[0]?.message?.content;
    if (raw) {
      const p = JSON.parse(raw) as Record<string, unknown>;
      for (const k of ["width", "depth", "roadWidth", "floors", "proposedHeight"]) {
        const v = p[k];
        if (typeof v === "number" && v > 0 && v < 500) {
          heard[k] = k === "floors" ? Math.round(v) : Math.round(v * 100) / 100;
        }
      }
    }
  } catch (error) {
    console.error("[listen] extraction failed, transcript only", error);
  }

  return NextResponse.json(heard);
}
