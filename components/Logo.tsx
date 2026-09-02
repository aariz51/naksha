/**
 * The mark.
 *
 * A plot, and the envelope you are allowed inside it — which is the entire
 * product in two rectangles. The outer square is the boundary; the inner one is
 * inset unevenly, because setbacks are never equal on all four sides, and its
 * front edge is deeper, the way a front setback always is. The small notch on
 * the lower edge is the road the plot abuts, since road width is what sets the
 * height limit.
 *
 * Drawn on a 24-unit grid so it stays crisp at favicon sizes. No gradients, no
 * depth, no figures: it should read as a survey drawing, not an illustration.
 */

export function Logo({ size = 26, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden
    >
      {/* the plot boundary */}
      <rect
        x="2.6" y="2.6" width="18.8" height="18.8" rx="2.4"
        stroke="currentColor" strokeWidth="1.6" opacity="0.55"
      />
      {/* the buildable envelope, inset by unequal setbacks */}
      <rect
        x="6.4" y="6" width="11.2" height="9.6" rx="1.1"
        stroke="currentColor" strokeWidth="1.6"
      />
      {/* the abutting road */}
      <path
        d="M4.6 19.1h14.8" stroke="currentColor" strokeWidth="1.6"
        strokeLinecap="round" opacity="0.4"
      />
    </svg>
  );
}

/** The mark plus the name, as used in the header. */
export function Wordmark({ size = 26 }: { size?: number }) {
  return (
    <span className="wordmark">
      <Logo size={size} />
      <span className="wordmark-t">Naksha</span>
    </span>
  );
}
