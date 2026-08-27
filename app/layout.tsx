import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Naksha — know if your building plan clears, before the inspector comes",
  description:
    "Check your plot's setbacks, coverage, FAR and height against the published limits, and see the legal envelope in 3D. An independent prototype. It does not approve anything.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="field" aria-hidden />
        <div className="grid-lines" aria-hidden />
        <nav className="nav">
          <div className="wrap nav-in">
            <a href="/" className="brand" style={{ color: "inherit", textDecoration: "none" }}>
              <span className="brand-mark" aria-hidden />
              Naksha
            </a>
            <a href="/check" className="btn btn-primary" style={{ minHeight: 40, padding: "0 16px", fontSize: 14 }}>
              Check a plan
            </a>
          </div>
        </nav>
        {children}
        <footer className="foot">
          <div className="wrap">
            Naksha is an independent prototype built for Build What Moves India. It is not a
            government service, is not affiliated with any municipal authority, and
            <strong style={{ color: "var(--ink-2)" }}> approves nothing</strong>. The bylaw
            figures in it are a synthetic model set, not any one city&rsquo;s development
            control rules. Every plot, dimension and verdict shown is invented.
          </div>
        </footer>
      </body>
    </html>
  );
}
