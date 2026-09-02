import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { Logo } from "@/components/Logo";
import "./globals.css";

/**
 * Three faces, each with a job.
 *
 * Inter carries everything functional — it is the most legible thing available
 * at the small sizes a table of setbacks needs. Instrument Serif appears only
 * as italic accents inside headlines, which is what stops a dark technical page
 * reading like a dashboard. JetBrains Mono is reserved for rule identifiers and
 * measurements, so a number that came from the rule set always looks different
 * from a number in prose.
 */
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["italic", "normal"],
  display: "swap",
  variable: "--font-serif",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

const SITE = "https://naksha-wheat.vercel.app";
const TITLE = "Naksha — find out what your building plan would be returned for";
const DESC =
  "Check a plot's setbacks, ground coverage, floor area and height against a published rule set, see the legal envelope in 3D, and print a one-page statement for the counter. Speak your plot in any Indian language. It approves nothing.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: "%s — Naksha" },
  description: DESC,
  applicationName: "Naksha",
  keywords: [
    "building plan approval", "setback calculator", "FAR", "floor area ratio",
    "ground coverage", "building bylaws India", "plan sanction",
    "additional floor construction", "development control rules",
  ],
  authors: [{ name: "Aariz" }],
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Naksha",
    title: TITLE,
    description: DESC,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
  robots: { index: true, follow: true },
  category: "civic technology",
};

export const viewport: Viewport = {
  themeColor: "#080d16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <div className="field" aria-hidden />
        <div className="grid-lines" aria-hidden />
        <nav className="nav">
          <div className="wrap nav-in">
            <a href="/" className="brand">
              <Logo size={26} />
              <span>Naksha</span>
            </a>
            <a href="/check" className="btn btn-primary btn-sm">
              Check a plan
            </a>
          </div>
        </nav>
        {children}
        <footer className="foot">
          <div className="wrap">
            Naksha is an independent prototype built for Build What Moves India. It is not a
            government service, is not affiliated with any municipal authority, and
            <strong> approves nothing</strong>. The bylaw figures in it are a synthetic model
            set, not any one city&rsquo;s development control rules. Every plot, dimension and
            verdict shown is invented.
          </div>
        </footer>
      </body>
    </html>
  );
}
