"use client";

import { useCallback, useRef, useState } from "react";

/**
 * Site photographs and voice, side by side.
 *
 * Both are inputs, never authorities. The photo becomes a dated record and a
 * description; the voice fills the number boxes. Everything they produce lands
 * somewhere the applicant can see and correct.
 */

export interface Geo {
  lat: number;
  lon: number;
  accuracy: number;
}

export interface Seen {
  stage: "bare-plot" | "foundation" | "under-construction" | "completed" | "unclear";
  visibleFloors: number | null;
  description: string;
  usableAsRecord: boolean;
  problems: string[];
}

export interface HeardPlot {
  transcript: string;
  width: number | null;
  depth: number | null;
  roadWidth: number | null;
  floors: number | null;
  proposedHeight: number | null;
}

const STAGE_LABEL: Record<Seen["stage"], string> = {
  "bare-plot": "Bare plot",
  foundation: "Foundation laid",
  "under-construction": "Under construction",
  completed: "Completed structure",
  unclear: "Could not tell",
};

export function SiteCapture({
  onHeard,
  onSeen,
}: {
  onHeard: (h: HeardPlot) => void;
  onSeen: (s: Seen & { url: string; at: string; geo: Geo | null }) => void;
}) {
  /* ---------------- voice ---------------- */
  const [vState, setVState] = useState<"idle" | "rec" | "busy">("idle");
  const [vMsg, setVMsg] = useState<string | null>(null);
  const [secs, setSecs] = useState(0);
  // Speech recognition mishears numbers, and a wrong dimension entering
  // silently is the worst failure this product can have. So we show what was
  // heard and what it became, and tell the applicant to check it.
  const [lastHeard, setLastHeard] = useState<HeardPlot | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunks = useRef<BlobPart[]>([]);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  const sendAudio = useCallback(async (blob: Blob) => {
    setVState("busy");
    const fd = new FormData();
    const ext = blob.type.includes("mp4") ? "mp4" : blob.type.includes("ogg") ? "ogg" : "webm";
    fd.append("audio", new File([blob], `speech.${ext}`, { type: blob.type }));
    try {
      const r = await fetch("/api/listen", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) { setVMsg(d.error ?? "That did not work."); setVState("idle"); return; }
      setVMsg(null); setVState("idle");
      setLastHeard(d as HeardPlot);
      onHeard(d as HeardPlot);
    } catch { setVMsg("Could not reach the server."); setVState("idle"); }
  }, [onHeard]);

  const startRec = useCallback(async () => {
    setVMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) { setVMsg("No microphone available here."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      chunks.current = [];
      r.ondataavailable = (e) => { if (e.data.size) chunks.current.push(e.data); };
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const b = new Blob(chunks.current, { type: r.mimeType || "audio/webm" });
        if (b.size) void sendAudio(b);
      };
      r.start(); recRef.current = r; setSecs(0); setVState("rec");
      tick.current = setInterval(() => {
        setSecs((s) => { if (s >= 44) { recRef.current?.stop(); if (tick.current) clearInterval(tick.current); } return s + 1; });
      }, 1000);
    } catch { setVMsg("Microphone permission was refused."); }
  }, [sendAudio]);

  /* ---------------- photo ---------------- */
  const [pState, setPState] = useState<"idle" | "busy">("idle");
  const [pMsg, setPMsg] = useState<string | null>(null);
  const [shots, setShots] = useState<(Seen & { url: string; at: string; geo: Geo | null })[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  /* A site photograph without a place and a time is just a picture. Coordinates
     and a timestamp are what make it a record, and they are the two things a
     phone can supply honestly. Failure is not fatal: the photo still counts,
     the record just says the location was unavailable. */
  const readGeo = () =>
    new Promise<Geo | null>((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      const done = (v: Geo | null) => resolve(v);
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          done({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
          }),
        () => done(null),
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
      );
    });

  const sendPhoto = useCallback(async (f: File) => {
    setPState("busy"); setPMsg(null);
    const geo = await readGeo();
    const fd = new FormData();
    fd.append("photo", f);
    try {
      const r = await fetch("/api/see", { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok) { setPMsg(d.error ?? "Could not read that photograph."); setPState("idle"); return; }
      const rec = { ...(d as Seen), url: URL.createObjectURL(f), at: new Date().toISOString(), geo };
      setShots((s) => [...s, rec].slice(-4));
      onSeen(rec);
      setPState("idle");
    } catch { setPMsg("Could not reach the server."); setPState("idle"); }
  }, [onSeen]);

  return (
    <div className="capture">
      <div className="cap-col">
        <p className="cap-h">Say your plot instead of typing it</p>
        <p className="cap-p">
          &ldquo;Thirty by sixty, thirty foot road, three floors.&rdquo; Any Indian language.
          Feet and gaj are converted to metres for you.
        </p>
        {vState === "rec" ? (
          <button type="button" className="btn btn-ghost cap-btn rec" onClick={() => { if (tick.current) clearInterval(tick.current); recRef.current?.stop(); }}>
            Stop ({45 - secs}s)
          </button>
        ) : (
          <button type="button" className="btn btn-ghost cap-btn" onClick={startRec} disabled={vState === "busy"}>
            {vState === "busy" ? "Listening to it…" : "Speak the dimensions"}
          </button>
        )}
        {vMsg ? <p className="cap-err">{vMsg}</p> : null}

        {lastHeard ? (
          <div className="heard">
            <p className="heard-h">Check this before you rely on it</p>
            <p className="heard-t">&ldquo;{lastHeard.transcript}&rdquo;</p>
            <ul className="heard-list">
              {([
                ["Width", lastHeard.width, "m"],
                ["Depth", lastHeard.depth, "m"],
                ["Road", lastHeard.roadWidth, "m"],
                ["Floors", lastHeard.floors, ""],
              ] as [string, number | null, string][])
                .filter(([, v]) => v !== null)
                .map(([k, v, u]) => (
                  <li key={k}>
                    <em>{k}</em>
                    <span className="mono">{v}{u}</span>
                  </li>
                ))}
            </ul>
            <p className="heard-n">
              Numbers spoken aloud are misheard often enough that you should read these
              back. They are already in the boxes below and every one is editable.
            </p>
          </div>
        ) : null}
      </div>

      <div className="cap-col">
        <p className="cap-h">Photograph the site</p>
        <p className="cap-p">
          A dated record of what is actually on the ground, and a check that the shot is
          usable before an inspector travels. It does <strong>not</strong> measure anything.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void sendPhoto(f); e.target.value = ""; }}
        />
        <button type="button" className="btn btn-ghost cap-btn" onClick={() => fileRef.current?.click()} disabled={pState === "busy"}>
          {pState === "busy" ? "Reading the photograph…" : "Add a site photograph"}
        </button>
        {pMsg ? <p className="cap-err">{pMsg}</p> : null}
      </div>

      {shots.length > 0 ? (
        <div className="shots">
          {shots.map((s, i) => (
            <figure className="shot" key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.url} alt="Site photograph supplied by the applicant" />
              <figcaption>
                <span className={`shot-tag ${s.usableAsRecord ? "ok" : "bad"}`}>
                  {s.usableAsRecord ? "Usable as a site record" : "Not usable yet"}
                </span>
                <strong>{STAGE_LABEL[s.stage]}</strong>
                {s.visibleFloors !== null ? <em>{s.visibleFloors} floor{s.visibleFloors === 1 ? "" : "s"} visible</em> : null}
                <p>{s.description}</p>
                {s.problems.length ? <p className="shot-bad">Retake: {s.problems.join(", ")}</p> : null}
                <p className="shot-at">
                  {new Date(s.at).toLocaleString("en-IN")}
                  {s.geo
                    ? ` · ${s.geo.lat.toFixed(5)}, ${s.geo.lon.toFixed(5)} (±${s.geo.accuracy} m)`
                    : " · location unavailable"}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  );
}
