"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll reveal.
 *
 * Sections lift into place once, as they come into view, and then stay put.
 * Deliberately restrained: 16 pixels of travel and a fade, never a slide across
 * the screen or a bounce. Motion here is meant to direct the eye down the page
 * in the order the argument is made, not to be noticed as an effect.
 *
 * Anyone who has asked their system not to animate gets the finished state
 * immediately, and so does anyone without JavaScript, because the element
 * starts visible and is only hidden once this mounts.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  as?: React.ElementType;
  className?: string;
}) {
  /* A polymorphic tag defeats JSX prop inference: TypeScript tries to satisfy
     every element in React's union at once and gives up. Only block-level tags
     are ever passed here, all of which are HTMLElements taking the same three
     props, so the tag is pinned to one concrete type for checking and the real
     tag is still what renders. */
  const El = Tag as "div";
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown(true); return; }
    setArmed(true);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <El
      ref={ref}
      className={`reveal ${armed ? "armed" : ""} ${shown ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </El>
  );
}
