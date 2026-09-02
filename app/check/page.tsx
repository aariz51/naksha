"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { canAddFloor, checkPlan, type PlotInput } from "@/lib/bylaws";
import { SiteCapture, type HeardPlot, type Seen, type Geo } from "@/components/SiteCapture";
import { PrecheckReport } from "@/components/PrecheckReport";

// three.js has no business in the server bundle, and the canvas cannot render
// during SSR anyway.
const PlotScene = dynamic(() => import("@/components/PlotScene").then((m) => m.PlotScene), {
  ssr: false,
  loading: () => <div className="scene" aria-label="Loading the 3D view" />,
});

/* The default plot is chosen to show the instructive case rather than the easy
   one: every setback is correct, and the file would still come back, because
   floor area is the binding limit. That is the situation people misdiagnose. */
const START: PlotInput = {
  width: 12,
  depth: 18,
  roadWidth: 9,
  use: "residential",
  proposedHeight: 14,
  floors: 4,
  setbackFront: 4.6,
  setbackRear: 3.2,
  setbackSide1: 1.6,
  setbackSide2: 1.6,
  builtFootprint: 130,
};

function Field({
  label, value, onChange, step = 0.1, min = 0, hint,
}: {
  label: string; value: number; onChange: (n: number) => void;
  step?: number; min?: number; hint?: string;
}) {
  return (
    <div className="f">
      <label>{label}</label>
      <input
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      {hint ? <small>{hint}</small> : null}
    </div>
  );
}

export default function Check() {
  const [p, setP] = useState<PlotInput>(START);
  const set = (k: keyof PlotInput) => (n: number) => {
    setP((prev) => ({ ...prev, [k]: Number.isFinite(n) ? n : 0 }));
    // A statement that no longer matches the figures on screen is worse than
    // no statement, so editing a number retires the one already produced.
    setDoc(null);
  };

  const [seen, setSeen] = useState<(Seen & { url: string; at: string; geo: Geo | null })[]>([]);

  /* The statement is produced on demand rather than continuously. Two reasons:
     a reference number and a timestamp generated during render would differ
     between server and client, and more importantly a document should be
     something the applicant decides to create, not something that silently
     follows every keystroke. */
  const [doc, setDoc] = useState<{ refNo: string; generatedAt: string } | null>(null);
  const prepare = () => {
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
    setDoc({ refNo: `NK-${stamp}-${rand}`, generatedAt: d.toLocaleString("en-IN") });
    // Let the section mount before we scroll to it.
    setTimeout(() => document.getElementById("report")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const verdict = useMemo(() => checkPlan(p), [p]);
  const extra = useMemo(() => canAddFloor(p), [p]);

  return (
    <main className="wrap" style={{ paddingTop: 44, paddingBottom: 70 }}>
      <p className="eyebrow">Plan pre-check</p>
      <h1 className="h1" style={{ fontSize: "clamp(30px,4.6vw,46px)" }}>
        Your plot, and the envelope you are allowed.
      </h1>
      <p className="lead" style={{ fontSize: 16.5 }}>
        Change any number and both the verdict and the 3D view update. Nothing is sent
        anywhere, nothing is stored, and nothing here approves your plan.
      </p>

      <div style={{ marginTop: 26 }}>
        <SiteCapture
          onHeard={(h: HeardPlot) => {
            /* Voice fills boxes. It never overwrites a number the applicant
               typed with one it merely thought it heard: only fields it is
               confident about are set, and all of them stay editable. */
            setP((prev) => ({
              ...prev,
              width: h.width ?? prev.width,
              depth: h.depth ?? prev.depth,
              roadWidth: h.roadWidth ?? prev.roadWidth,
              floors: h.floors ?? prev.floors,
              proposedHeight: h.proposedHeight ?? prev.proposedHeight,
            }));
          }}
          onSeen={(s2) => setSeen((prev) => [...prev, s2].slice(-4))}
        />
      </div>

      <div style={{ marginTop: 26 }}>
        <PlotScene
          input={p}
          verdict={verdict}
          photoUrl={seen.length ? seen[seen.length - 1].url : null}
          existingFloors={
            seen.length ? seen[seen.length - 1].visibleFloors : null
          }
        />
      </div>

      <section style={{ marginTop: 30 }}>
        <p className="kicker">The plot</p>
        <div className="form-grid" style={{ marginTop: 16 }}>
          <Field label="Plot width (m)" value={p.width} onChange={set("width")} hint="The edge facing the road" />
          <Field label="Plot depth (m)" value={p.depth} onChange={set("depth")} />
          <Field label="Road width (m)" value={p.roadWidth} onChange={set("roadWidth")} hint="This sets your height ceiling" />
        </div>

        <p className="kicker" style={{ marginTop: 28 }}>What you intend to build</p>
        <div className="form-grid" style={{ marginTop: 16 }}>
          <Field label="Built footprint (sq m)" value={p.builtFootprint} onChange={set("builtFootprint")} step={1} />
          <Field label="Floors, including ground" value={p.floors} onChange={set("floors")} step={1} min={1} />
          <Field label="Total height (m)" value={p.proposedHeight} onChange={set("proposedHeight")} />
        </div>

        <p className="kicker" style={{ marginTop: 28 }}>What you have left open</p>
        <div className="form-grid" style={{ marginTop: 16 }}>
          <Field label="Front setback (m)" value={p.setbackFront} onChange={set("setbackFront")} />
          <Field label="Rear setback (m)" value={p.setbackRear} onChange={set("setbackRear")} />
          <Field label="Side setback, tighter (m)" value={p.setbackSide1} onChange={set("setbackSide1")} />
        </div>
      </section>

      <section style={{ marginTop: 36 }}>
        <div className={`verdict ${verdict.blockers > 0 ? "bad" : "ok"}`}>
          <h2 className="verdict-h">
            {verdict.blockers > 0
              ? `${verdict.blockers} thing${verdict.blockers === 1 ? "" : "s"} would send this file back`
              : "Nothing here breaches the published limits"}
          </h2>
          <p className="verdict-s">
            {verdict.checks.length} checks against bylaw set{" "}
            <span className="mono">{verdict.bylawVersion}</span>, effective{" "}
            {verdict.bylawEffective}. Plot {verdict.plotArea.toFixed(1)} sq m, proposed floor
            area {verdict.proposedFloorArea.toFixed(1)} sq m against a ceiling of{" "}
            {verdict.envelope.maxFloorArea.toFixed(1)} sq m.
          </p>
        </div>

        {seen.some((s2) => s2.visibleFloors !== null && s2.visibleFloors !== p.floors) ? (
          <div className="herring" style={{ marginTop: 16 }}>
            <p className="herring-h">Your photograph and your form disagree</p>
            <p className="herring-b">
              You have entered {p.floors} floor{p.floors === 1 ? "" : "s"}, and a site
              photograph appears to show{" "}
              {seen.filter((s2) => s2.visibleFloors !== null).slice(-1)[0]?.visibleFloors}.
              This is the mismatch that most often turns an additional-construction file
              into a site visit, so it is worth resolving before you file rather than after.
            </p>
          </div>
        ) : null}

        {verdict.notTheBlocker ? (
          <div className="herring">
            <p className="herring-h">Do not redraw this: {verdict.notTheBlocker.label}</p>
            <p className="herring-b">{verdict.notTheBlocker.why}</p>
          </div>
        ) : null}

        <ol className="checks">
          {verdict.checks.map((c) => (
            <li key={c.id} className={`chk ${c.status}`}>
              <span className="chk-mark" aria-hidden>
                {c.status === "pass" ? "✓" : c.status === "blocker" ? "✗" : "–"}
              </span>
              <div>
                <p className="chk-t">
                  {c.label}
                  {c.relaxable ? <span className="relaxable">RELAXABLE</span> : null}
                </p>
                <div className="chk-nums">
                  <span><em>The rule wants</em>{c.required}</span>
                  <span><em>Your plan has</em>{c.actual}</span>
                  {c.gap ? <span className="chk-gap"><em>Gap</em>{c.gap}</span> : null}
                </div>
                <p className="chk-why">{c.why}</p>
                {c.remedy ? <p className="chk-fix"><strong>Fix: </strong>{c.remedy}</p> : null}
                <p className="chk-rule mono">
                  {c.ruleId} &middot; {c.ruleVersion}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section style={{ marginTop: 36 }}>
        <p className="kicker">The question people actually ask</p>
        <h2 className="h2" style={{ fontSize: "clamp(24px,3vw,32px)" }}>Can I add another floor?</h2>
        <div className={`verdict ${extra.allowed ? "ok" : "bad"}`} style={{ marginTop: 16 }}>
          <h3 className="verdict-h" style={{ fontSize: 21 }}>
            {extra.allowed ? "Yes, on these numbers" : "Not on these numbers"}
          </h3>
          <p className="verdict-s">{extra.reason}</p>
        </div>
      </section>

      <section style={{ marginTop: 36 }} className="no-print">
        <p className="kicker">Take it to the counter</p>
        <h2 className="h2" style={{ fontSize: "clamp(24px,3vw,32px)" }}>
          A one-page statement of what was checked.
        </h2>
        <p className="lead" style={{ fontSize: 16, marginTop: 10 }}>
          Every figure you entered, every check it was measured against, the rule set
          version, and your dated site photographs &mdash; on one printable page. It approves
          nothing. It shows an officer that the file was checked before it was filed.
        </p>
        <div className="rep-actions">
          <button type="button" className="btn btn-primary" onClick={prepare}>
            {doc ? "Regenerate the statement" : "Prepare the statement"}
          </button>
          {doc ? (
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              Print or save as PDF
            </button>
          ) : null}
        </div>
      </section>

      {doc ? (
        <PrecheckReport
          input={p}
          verdict={verdict}
          shots={seen}
          refNo={doc.refNo}
          generatedAt={doc.generatedAt}
        />
      ) : null}

      <div className="boundary no-print" style={{ marginTop: 30 }}>
        <p>
          This is a prototype. It does not read your land, does not connect to any municipal
          system, and <strong style={{ color: "var(--ink)" }}>does not approve anything</strong>.
          The bylaw figures are a synthetic model set, and the version stamp on each check tells
          you which set produced the answer.
        </p>
      </div>
    </main>
  );
}
