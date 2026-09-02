import { ImageResponse } from "next/og";

/* The tab icon. The same two rectangles as the logo, redrawn at 32px with
   heavier strokes — the hairlines that read well at 26px vanish at favicon
   size. */
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex",
        alignItems: "center", justifyContent: "center", background: "#080d16",
      }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="2.4"
                stroke="#5eead4" strokeWidth="2" opacity="0.55" />
          <rect x="6.4" y="6" width="11.2" height="9.6" rx="1.1"
                stroke="#5eead4" strokeWidth="2.2" />
          <path d="M4.6 19.1h14.8" stroke="#5eead4" strokeWidth="2"
                strokeLinecap="round" opacity="0.45" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
