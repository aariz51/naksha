import { NextResponse } from "next/server";

/**
 * SITE PHOTOGRAPHS
 * ----------------
 * What a photograph of a plot can honestly do, and what it cannot.
 *
 * It CANNOT measure. There is no monocular photograph from a phone that
 * establishes a setback to the centimetre a municipal inspector would accept,
 * and pretending otherwise is the single thing that would make this product
 * dishonest. The dimensions stay the applicant's own, from their plot papers.
 *
 * What it CAN do is make the file complete before anyone travels:
 *   - say what is actually on the ground today: bare plot, foundation, one
 *     finished floor, three floors with a fourth started
 *   - count storeys that are visible, which is the fact most often disputed in
 *     an additional-construction application
 *   - note whether the abutting road, boundary wall and neighbouring structures
 *     are visible, which is what an inspector photographs on arrival
 *   - flag when the photograph is too dark, too close or too cropped to serve
 *     as a site record, so the applicant retakes it now rather than after a
 *     rejection
 *
 * The model is gpt-4.1-mini with vision. It describes. It never decides, never
 * measures, and its output is labelled on screen as a description rather than
 * a finding.
 */

export const runtime = "nodejs";
export const maxDuration = 60;

interface Seen {
  stage: "bare-plot" | "foundation" | "under-construction" | "completed" | "unclear";
  visibleFloors: number | null;
  description: string;
  usableAsRecord: boolean;
  problems: string[];
}

const SYSTEM = `You describe a photograph of a building plot or house for a municipal file.

You are NOT measuring anything. Never estimate a dimension, a setback, an area or
a height. If asked to, refuse in the description.

Return ONLY JSON:
  stage           "bare-plot" | "foundation" | "under-construction" | "completed" | "unclear"
  visibleFloors   integer count of storeys you can actually see, or null
  description     two sentences, plain English, describing only what is visible.
                  Mention the boundary wall, the abutting road and neighbouring
                  structures if they appear.
  usableAsRecord  true only if this would serve as a dated site photograph:
                  the plot or structure is legible, framed wide enough to show
                  context, and adequately lit
  problems        array of short strings naming what makes it unusable, empty
                  when usableAsRecord is true. Examples: "too dark",
                  "framed too close to show the boundary", "motion blur",
                  "shot at night", "obstructed by a vehicle"

Return the JSON and nothing else.`;

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY || process.env.OPENAI_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Photo reading needs an OpenAI key on the server." },
      { status: 503 },
    );
  }

  let file: File | null = null;
  try {
    const form = await request.formData();
    const f = form.get("photo");
    if (f instanceof File) file = f;
  } catch {
    return NextResponse.json({ error: "Could not read the upload." }, { status: 400 });
  }
  if (!file || file.size === 0) {
    return NextResponse.json({ error: "No photograph was received." }, { status: 400 });
  }
  if (file.size > 12 * 1024 * 1024) {
    return NextResponse.json({ error: "That image is too large. Under 12 MB please." }, { status: 413 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "That is not an image." }, { status: 415 });
  }

  const b64 = Buffer.from(await file.arrayBuffer()).toString("base64");
  const dataUrl = `data:${file.type};base64,${b64}`;

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_VISION_MODEL || "gpt-4.1-mini",
        temperature: 0,
        max_tokens: 400,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          {
            role: "user",
            content: [
              { type: "text", text: "Describe this site photograph for the file." },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`vision ${res.status}`);
    const body = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const raw = body.choices?.[0]?.message?.content;
    if (!raw) throw new Error("empty");

    const p = JSON.parse(raw) as Partial<Seen>;
    const stages = ["bare-plot", "foundation", "under-construction", "completed", "unclear"];
    const seen: Seen = {
      stage: (typeof p.stage === "string" && stages.includes(p.stage) ? p.stage : "unclear") as Seen["stage"],
      visibleFloors:
        typeof p.visibleFloors === "number" && p.visibleFloors >= 0 ? Math.round(p.visibleFloors) : null,
      description: typeof p.description === "string" ? p.description : "",
      usableAsRecord: p.usableAsRecord === true,
      problems: Array.isArray(p.problems) ? p.problems.filter((x) => typeof x === "string").slice(0, 5) : [],
    };
    return NextResponse.json(seen);
  } catch (error) {
    console.error("[see] vision failed", error);
    return NextResponse.json(
      { error: "Could not read that photograph. The plan check works without it." },
      { status: 502 },
    );
  }
}
