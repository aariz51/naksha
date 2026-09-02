import { Reveal } from "@/components/Reveal";
import { Logo } from "@/components/Logo";

/**
 * The landing page.
 *
 * The argument, in order: the inspection visit is the bottleneck, the numbers
 * that decide the outcome are already published, and nobody lets you check them
 * yourself. Everything after that explains what the product does about it, and
 * the last word is always what it refuses to do — because a page about building
 * approvals that is vague on whether it approves things is a page that will get
 * somebody into trouble.
 */

const FACTS = [
  {
    n: "Weeks",
    l: "between filing a plan and an inspector being free to visit, in most municipalities",
    s: "Widely reported; varies by authority",
  },
  {
    n: "Published",
    l: "setbacks, ground coverage, FAR and height limits are already public in every development control regulation",
    s: "Municipal DCR / building bylaws",
  },
  {
    n: "Zero",
    l: "ways for an applicant to check their own numbers against those limits before that visit",
    s: "The gap this prototype addresses",
  },
];

const STEPS = [
  {
    n: "01",
    t: "Say the plot, or type it",
    b: "Width, depth, the road you face, and what you intend to build. Speak it in Hindi, Kannada, Tamil, Marathi, Bengali, Telugu or English and the numbers land in the boxes — feet and gaj converted to metres for you. Every number it heard is shown back for correction before anything is computed.",
    k: "Numbers an applicant has in hand long before an inspector is free.",
  },
  {
    n: "02",
    t: "Photograph the site",
    b: "The photograph becomes a dated record with coordinates, and a vision model reports how many storeys are visible in it — the fact most often argued over when somebody adds a floor. If the shot is too dark or framed too tight to serve as a record, it says so while you are still standing there.",
    k: "It measures nothing, and says so on screen.",
  },
  {
    n: "03",
    t: "See the envelope you are allowed",
    b: "The published setbacks, coverage, floor area and height ceiling stop being a table and become a shape. Your proposed building sits inside that shape, or pokes out of it. If it pokes out, that is your rejection, visible before anyone travels.",
    k: "Two boxes say what a page of figures cannot.",
  },
  {
    n: "04",
    t: "Take the statement to the counter",
    b: "Seven checks against a versioned rule set, each naming what the rule wants, what your plan has, and the gap in centimetres. It prints as one A4 page carrying your figures, the findings, the rule-set version and your photographs.",
    k: "Not “may not be eligible”. Sixty centimetres short, and which wall to move.",
  },
];

const FEATURES = [
  {
    t: "Seven checks, each with a version stamp",
    b: "Front, rear and side setbacks, ground coverage, floor area ratio, building height, and a parking advisory. Every one records which rule produced it and which revision of the rule set that was, so an answer can be traced later rather than trusted blindly.",
  },
  {
    t: "It names what not to redraw",
    b: "The most expensive mistake in a returned file is redrawing the part that was already correct. When your setbacks comply and floor area is the real blocker, it says so in as many words, and tells you to leave the setbacks alone.",
  },
  {
    t: "Voice, in seven languages",
    b: "Speech goes to a multilingual transcriber, and the dimensions are pulled out of ordinary sentences — “thirty by sixty, thirty foot road, three floors”. Feet and gaj convert automatically. Nothing is filled in silently: the transcript and every extracted number are shown for checking.",
  },
  {
    t: "The additional-floor question, answered",
    b: "The thing people actually want to know is whether one more floor is possible. It answers directly, and names which limit is binding — floor area or height — because those two have completely different remedies.",
  },
  {
    t: "Nothing is stored",
    b: "No login, no account, no upload of your plot papers. The figures live in the page while you are on it. The photograph is read once and never kept.",
  },
  {
    t: "A document, not a dashboard",
    b: "A municipal counter takes paper. The statement prints on A4 in black on white, with the controls, the canvas and the decoration stripped out, and page breaks that never orphan a findings table.",
  },
];

const LANGS = ["English", "हिन्दी", "ಕನ್ನಡ", "தமிழ்", "मराठी", "বাংলা", "తెలుగు"];

export default function Home() {
  return (
    <main>
      {/* ---------------- hero ---------------- */}
      <section className="wrap hero">
        <Reveal>
          <p className="eyebrow">Independent prototype &middot; Build What Moves India</p>
        </Reveal>
        <Reveal delay={70}>
          <h1 className="h1">
            The rules are public.
            <br />
            The check <em>is not</em>.
          </h1>
        </Reveal>
        <Reveal delay={140}>
          <p className="lead">
            Every municipal authority publishes exactly how far back your building must sit,
            how much of the plot it may cover, how much floor area you get and how tall you
            may go. An applicant can read all of it. What they cannot do is find out whether
            their own plan clears those numbers &mdash; that only happens when an inspector
            finally travels to the site, weeks later, and often the file comes back over a
            shortfall of a few centimetres.
          </p>
        </Reveal>
        <Reveal delay={200}>
          <div className="cta-row">
            <a href="/check" className="btn btn-primary btn-lg">Check a plan</a>
            <a href="#how" className="btn btn-ghost btn-lg">How it works</a>
          </div>
        </Reveal>
        <Reveal delay={260}>
          <ul className="chips">
            <li>No login</li>
            <li>No documents uploaded</li>
            <li>Seven languages</li>
            <li>Approves nothing</li>
          </ul>
        </Reveal>
      </section>

      {/* ---------------- the gap ---------------- */}
      <section className="wrap band">
        <div className="facts">
          {FACTS.map((f, i) => (
            <Reveal key={f.n} delay={i * 90} className="fact">
              <p className="fact-n">{f.n}</p>
              <p className="fact-l">{f.l}</p>
              <p className="fact-s">{f.s}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- how it works ---------------- */}
      <section className="wrap band" id="how">
        <Reveal>
          <p className="kicker">How it works</p>
          <h2 className="h2">
            Four steps, none of which <em>decide anything</em>.
          </h2>
          <p className="lead lead-sm">
            The authority still inspects, still verifies and still approves. This only
            removes the part where an applicant waits weeks to be told about a shortfall they
            could have seen on day one.
          </p>
        </Reveal>

        <ol className="steps">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 80} as="li" className="step">
              <div className="step-rail">
                <span className="step-n">{s.n}</span>
                {i < STEPS.length - 1 ? <span className="step-line" aria-hidden /> : null}
              </div>
              <div className="step-body">
                <h3 className="step-t">{s.t}</h3>
                <p className="step-b">{s.b}</p>
                <p className="step-k">{s.k}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ---------------- the envelope ---------------- */}
      <section className="wrap band">
        <div className="split">
          <Reveal>
            <p className="kicker">The 3D view</p>
            <h2 className="h2">
              Two boxes, and whether one <em>pokes out</em> of the other.
            </h2>
            <p className="lead lead-sm">
              A plan on paper hides the thing that decides the outcome: whether the building
              sits inside the envelope the bylaw allows. The green wireframe is that envelope
              &mdash; the setbacks taken off every edge, the height ceiling your road width
              gives you. The solid block is what you have drawn.
            </p>
            <p className="lead lead-sm">
              When a site photograph shows floors already standing, the massing splits: what
              exists today is grey, and what you are proposing to add sits on top of it in
              its own colour. That is the additional-construction case, which is where most
              of these files come back from.
            </p>
          </Reveal>
          <Reveal delay={90}>
            <div className="env-card">
              <div className="env-legend">
                <span><i className="sw sw-env" />What the bylaw allows</span>
                <span><i className="sw sw-built" />Already built, from your photo</span>
                <span><i className="sw sw-bad" />What you are adding</span>
              </div>
              <ul className="env-list">
                <li><em>Front setback</em><span className="mono">at least 4.50 m</span></li>
                <li><em>Ground coverage</em><span className="mono">at most 65% of the plot</span></li>
                <li><em>Floor area ratio</em><span className="mono">at most 1.8</span></li>
                <li><em>Height</em><span className="mono">road width × 1.5 + front setback</span></li>
              </ul>
              <p className="env-note">
                Figures from a synthetic model rule set. Your authority&rsquo;s will differ, and
                the version that produced any answer is printed beside it.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- what it does ---------------- */}
      <section className="wrap band">
        <Reveal>
          <p className="kicker">What it does</p>
          <h2 className="h2">Built around the mistakes that actually return files.</h2>
        </Reveal>
        <div className="grid-6">
          {FEATURES.map((f, i) => (
            <Reveal key={f.t} delay={(i % 3) * 70} className="cardf">
              <h3 className="cardf-t">{f.t}</h3>
              <p className="cardf-b">{f.b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- languages ---------------- */}
      <section className="wrap band">
        <Reveal>
          <div className="lang">
            <div>
              <p className="kicker">Voice</p>
              <h2 className="h2 h2-sm">
                Say it the way you would <em>say it</em>.
              </h2>
              <p className="lead lead-sm">
                A form in English is a wall for most of the people who need this. Speak the
                plot instead, in the language you think in, and the numbers land in the boxes
                &mdash; already converted out of feet or gaj.
              </p>
            </div>
            <ul className="lang-list">
              {LANGS.map((l, i) => (
                <li key={l} style={{ transitionDelay: `${i * 45}ms` }}>{l}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      {/* ---------------- the boundary ---------------- */}
      <section className="wrap band">
        <Reveal>
          <div className="bound">
            <Logo size={30} />
            <h2 className="h2 h2-sm">What it will not do.</h2>
            <p className="bound-b">
              It does not approve anything, and no officer is bound by it. It does not read
              your land records and connects to no municipal system. It does not measure:
              there is no monocular photograph from a phone that establishes a setback to the
              centimetre an inspector would accept, and pretending otherwise is the one thing
              that would make this product dishonest. The dimensions stay yours, from your own
              plot papers, and the bylaw figures are a synthetic model set rather than any one
              city&rsquo;s development control rules.
            </p>
            <p className="bound-s">
              That refusal is the point. A pre-check is only worth having if it is honest
              about being a pre-check.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ---------------- close ---------------- */}
      <section className="wrap band close">
        <Reveal>
          <h2 className="h2">
            Find out now, not in <em>eight weeks</em>.
          </h2>
          <div className="cta-row">
            <a href="/check" className="btn btn-primary btn-lg">Check a plan</a>
          </div>
          <p className="close-s">
            Nothing is sent anywhere. Nothing is stored. Nothing here approves your plan.
          </p>
        </Reveal>
      </section>
    </main>
  );
}
