import { ImageResponse } from "next/og";

/* The card that appears when the link is shared. It has to carry the whole
   proposition in one glance, so it says the thing the product is for and then
   immediately says what it refuses to do — the same order as the page. */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Naksha — find out what your building plan would be returned for";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "space-between", background: "#080d16", padding: "70px 76px",
        fontFamily: "sans-serif",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none">
            <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="2.4"
                  stroke="#5eead4" strokeWidth="1.7" opacity="0.55" />
            <rect x="6.4" y="6" width="11.2" height="9.6" rx="1.1"
                  stroke="#5eead4" strokeWidth="1.8" />
            <path d="M4.6 19.1h14.8" stroke="#5eead4" strokeWidth="1.7" opacity="0.45" />
          </svg>
          <div style={{ fontSize: 30, color: "#f1f5f9", fontWeight: 600, letterSpacing: -0.5 }}>
            Naksha
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{
            fontSize: 68, color: "#f1f5f9", lineHeight: 1.06,
            letterSpacing: -2.6, maxWidth: 940,
          }}>
            The rules are public.
          </div>
          <div style={{
            fontSize: 68, color: "#5eead4", lineHeight: 1.06,
            letterSpacing: -2.6, marginTop: 4,
          }}>
            The check is not.
          </div>
          <div style={{
            fontSize: 25, color: "#b6c2d1", lineHeight: 1.5,
            marginTop: 28, maxWidth: 900,
          }}>
            Check a plot&apos;s setbacks, coverage, floor area and height against a published
            rule set. See the envelope in 3D. Print a statement for the counter.
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {["No login", "Seven languages", "Approves nothing"].map((t) => (
            <div key={t} style={{
              fontSize: 17, color: "#7d8ba0", border: "1px solid #1e2a3b",
              borderRadius: 999, padding: "10px 20px", display: "flex",
            }}>{t}</div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
