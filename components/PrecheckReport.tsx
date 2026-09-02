"use client";

import type { PlotInput, PlanVerdict } from "@/lib/bylaws";
import type { Seen, Geo } from "@/components/SiteCapture";

/**
 * THE THING YOU CAN ACTUALLY TAKE TO THE COUNTER
 * ----------------------------------------------
 * Every other screen in this product is interactive and therefore useless the
 * moment the applicant closes the tab. A file needs a document.
 *
 * This is that document. It states, on one page: what was claimed, which rule
 * set it was measured against, which checks passed and which did not, by how
 * many centimetres, and what was photographed where and when.
 *
 * It is deliberately NOT an approval, and says so twice — once at the top where
 * a clerk will look and once at the bottom where the applicant signs. The whole
 * value of a pre-check is that it is honest about being a pre-check: it tells
 * you what would come back before you pay the fee and wait eight weeks to be
 * told the same thing.
 *
 * Printing is the delivery mechanism because a municipal counter takes paper.
 * The print stylesheet drops the shell, the 3D canvas and every control, and
 * lays this out on A4.
 */

type Shot = Seen & { url: string; at: string; geo: Geo | null };

function fmt(n: number, unit = "m") {
  return `${n.toFixed(2)} ${unit}`;
}

export function PrecheckReport({
  input,
  verdict,
  shots,
  refNo,
  generatedAt,
}: {
  input: PlotInput;
  verdict: PlanVerdict;
  shots: Shot[];
  refNo: string;
  generatedAt: string;
}) {
  const e = verdict.envelope;
  const failed = verdict.checks.filter((c) => c.status === "blocker");

  return (
    <section className="report" id="report">
      <header className="rep-head">
        <div>
          <p className="rep-eyebrow">Naksha &middot; plan pre-check statement</p>
          <h2 className="rep-title">
            {verdict.blockers > 0
              ? `${verdict.blockers} item${verdict.blockers === 1 ? "" : "s"} would be returned`
              : "No breach of the published limits was found"}
          </h2>
        </div>
        <dl className="rep-meta">
          <div><dt>Reference</dt><dd className="mono">{refNo}</dd></div>
          <div><dt>Generated</dt><dd>{generatedAt}</dd></div>
          <div><dt>Rule set</dt><dd className="mono">{verdict.bylawVersion}</dd></div>
          <div><dt>Effective</dt><dd>{verdict.bylawEffective}</dd></div>
        </dl>
      </header>

      <p className="rep-warn">
        This is not an approval and confers no permission to build. It is a comparison
        of figures supplied by the applicant against a published rule set, produced
        before submission so that errors can be corrected at the applicant&rsquo;s own cost
        rather than through a rejection. No measurement in this statement was taken by
        any instrument. Every figure below was entered by the applicant.
      </p>

      <div className="rep-cols">
        <div className="rep-block">
          <h3>What the applicant states</h3>
          <table className="rep-tbl">
            <tbody>
              <tr><th>Plot</th><td>{fmt(input.width)} &times; {fmt(input.depth)} = {verdict.plotArea.toFixed(1)} sq m</td></tr>
              <tr><th>Abutting road</th><td>{fmt(input.roadWidth)}</td></tr>
              <tr><th>Use</th><td>{input.use === "residential" ? "Residential" : "Mixed"}</td></tr>
              <tr><th>Built footprint</th><td>{input.builtFootprint.toFixed(1)} sq m</td></tr>
              <tr><th>Floors</th><td>{input.floors} including ground</td></tr>
              <tr><th>Total height</th><td>{fmt(input.proposedHeight)}</td></tr>
              <tr><th>Setback front / rear</th><td>{fmt(input.setbackFront)} / {fmt(input.setbackRear)}</td></tr>
              <tr><th>Setback sides</th><td>{fmt(input.setbackSide1)} / {fmt(input.setbackSide2)}</td></tr>
            </tbody>
          </table>
        </div>

        <div className="rep-block">
          <h3>What the rule set allows</h3>
          <table className="rep-tbl">
            <tbody>
              <tr><th>Setback front</th><td>{fmt(e.setbacks.front)} minimum</td></tr>
              <tr><th>Setback rear</th><td>{fmt(e.setbacks.rear)} minimum</td></tr>
              <tr><th>Setback sides</th><td>{fmt(e.setbacks.side1)} / {fmt(e.setbacks.side2)} minimum</td></tr>
              <tr><th>Ground coverage</th><td>{e.maxFootprint.toFixed(1)} sq m maximum</td></tr>
              <tr><th>Total floor area</th><td>{e.maxFloorArea.toFixed(1)} sq m maximum</td></tr>
              <tr><th>Height</th><td>{fmt(e.maxHeight)} maximum</td></tr>
              <tr><th>Applicant proposes</th><td>{verdict.proposedFloorArea.toFixed(1)} sq m of floor area</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="rep-block">
        <h3>Findings &mdash; {verdict.checks.length} checks</h3>
        <table className="rep-tbl rep-checks">
          <thead>
            <tr>
              <th>#</th><th>Check</th><th>Required</th><th>Stated</th><th>Gap</th><th>Result</th><th>Rule</th>
            </tr>
          </thead>
          <tbody>
            {verdict.checks.map((c, i) => (
              <tr key={c.id} className={c.status}>
                <td className="mono">{i + 1}</td>
                <td>{c.label}{c.relaxable ? <em className="rep-rel"> (relaxable on application)</em> : null}</td>
                <td>{c.required}</td>
                <td>{c.actual}</td>
                <td className="mono">{c.gap || "—"}</td>
                <td className="rep-res">
                  {c.status === "pass" ? "Complies" : c.status === "blocker" ? "Returned" : "Advisory"}
                </td>
                <td className="mono rep-rule">{c.ruleId}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {failed.length ? (
        <div className="rep-block">
          <h3>What to change before filing</h3>
          <ol className="rep-fix">
            {failed.map((c) => (
              <li key={c.id}>
                <strong>{c.label}.</strong> {c.why} {c.remedy ? <span>{c.remedy}</span> : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {verdict.notTheBlocker ? (
        <div className="rep-block">
          <h3>Do not redraw this</h3>
          <p className="rep-p">
            <strong>{verdict.notTheBlocker.label}.</strong> {verdict.notTheBlocker.why}
          </p>
        </div>
      ) : null}

      {shots.length ? (
        <div className="rep-block">
          <h3>Site photographs on record</h3>
          <div className="rep-shots">
            {shots.map((s, i) => (
              <figure key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.url} alt={`Site photograph ${i + 1}`} />
                <figcaption>
                  <strong>Photograph {i + 1}.</strong> {s.description}
                  <span className="rep-exif mono">
                    {new Date(s.at).toLocaleString("en-IN")}
                    {s.geo
                      ? ` · ${s.geo.lat.toFixed(5)}, ${s.geo.lon.toFixed(5)} ±${s.geo.accuracy} m`
                      : " · location unavailable"}
                  </span>
                  {s.visibleFloors !== null ? (
                    <span className="rep-exif">
                      Storeys visible in this photograph: {s.visibleFloors}. Applicant states {input.floors}.
                    </span>
                  ) : null}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="rep-p rep-small">
            The description under each photograph was written by a vision model reading the
            image. It describes what is visible. It measured nothing, and no dimension in
            this statement derives from it.
          </p>
        </div>
      ) : null}

      <footer className="rep-foot">
        <div>
          <p className="rep-small">
            Prepared by the applicant using Naksha, a prototype. The rule set named above is a
            synthetic model set for demonstration and is not the bylaw of any specific
            authority. Nothing in this statement approves, sanctions or permits any
            construction, and no officer is bound by it.
          </p>
        </div>
        <div className="rep-sign">
          <span />
          <p>Signature of applicant &middot; date</p>
        </div>
      </footer>
    </section>
  );
}
