/**
 * The landing page.
 *
 * The argument, in order: the inspection visit is the bottleneck, the numbers
 * that decide the outcome are already published, and nobody lets you check them
 * yourself. Everything else follows from that.
 */

const STEPS = [
  {
    n: "01",
    t: "Enter what you already know",
    b: "Plot width and depth, the road you face, what you intend to build. These are numbers an applicant has in hand long before an inspector is free.",
  },
  {
    n: "02",
    t: "See the envelope you are allowed",
    b: "The published setbacks, coverage, FAR and height ceiling become a shape. Your proposed building sits inside it, or pokes out of it, in 3D.",
  },
  {
    n: "03",
    t: "Get the gap in centimetres",
    b: "Not “may not be eligible”. The rule wants 4.50 m, you have 3.90 m, you are 60 cm short, and here is which wall to move.",
  },
];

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
    l: "ways for an applicant to check their own numbers against those limits before the visit",
    s: "The gap this prototype addresses",
  },
];

export default function Home() {
  return (
    <main>
      <section className="wrap hero">
        <p className="eyebrow">Independent prototype &middot; Build What Moves India</p>
        <h1 className="h1">The rules are public. The check is not.</h1>
        <p className="lead">
          Every municipal authority publishes exactly how far back your building must sit,
          how much of the plot it may cover, how much floor area you get and how tall you may
          go. An applicant can read all of it. What they cannot do is find out whether their
          own plan clears those numbers &mdash; that only happens when an inspector finally
          travels to the site, weeks later, and often the file comes back over a shortfall of
          a few centimetres.
        </p>
        <p className="claim">
          <strong>Naksha approves nothing.</strong> It takes the limits the authority has
          already published, checks the applicant&rsquo;s own dimensions against them, and
          shows the gap before anyone travels. The decision stays exactly where it is now.
        </p>
        <div className="cta-row">
          <a href="/check" className="btn btn-primary">Check a plan &rarr;</a>
          <a href="#how" className="btn btn-ghost">How it works</a>
        </div>
        <p className="chips">
          <span>NO LOGIN</span>
          <span>NO DOCUMENTS UPLOADED</span>
          <span>SYNTHETIC BYLAW SET</span>
          <span>APPROVES NOTHING</span>
        </p>
      </section>

      <section className="wrap">
        <div className="stats">
          {FACTS.map((f) => (
            <div className="stat" key={f.n}>
              <p className="stat-n">{f.n}</p>
              <p className="stat-l">{f.l}</p>
              <p className="stat-s">{f.s}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section" id="how">
        <p className="kicker">How it works</p>
        <h2 className="h2">Three steps, none of which decide anything.</h2>
        <p className="p">
          The authority still inspects, still verifies and still approves. This only removes
          the part where an applicant waits weeks to be told about a shortfall they could
          have seen on day one.
        </p>
        <div className="cards">
          {STEPS.map((s) => (
            <article className="card" key={s.n}>
              <p className="card-n">{s.n}</p>
              <h3 className="card-t">{s.t}</h3>
              <p className="card-b">{s.b}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <p className="kicker">Why 3D</p>
        <h2 className="h2">A plan on paper hides the one thing that matters.</h2>
        <p className="p">
          Setbacks, coverage and height are not separate rules. Together they describe a
          single solid &mdash; the envelope you are permitted to build inside. On a drawing
          that shape is invisible, so a plan can satisfy every line item on paper and still
          breach the envelope. Two boxes make it obvious: the one you are allowed, and the one
          you have drawn.
        </p>
        <p className="p">
          The second question people actually ask is <em>&ldquo;can I add a floor?&rdquo;</em>
          {" "}Naksha answers it directly, and names which limit stops you &mdash; floor area
          or height &mdash; because the answer changes what you would do about it.
        </p>
        <div className="cta-row">
          <a href="/check" className="btn btn-primary">See it on a plot &rarr;</a>
        </div>
      </section>

      <section className="wrap section">
        <p className="kicker">What this is not</p>
        <h2 className="h2">The boundary, stated plainly.</h2>
        <div className="boundary">
          <p>
            <strong style={{ color: "var(--ink)" }}>It does not measure your land.</strong> A
            phone camera is not a survey instrument, and no municipality would accept one.
            The dimensions are yours to enter, from your own plot papers or your architect.
          </p>
          <p>
            <strong style={{ color: "var(--ink)" }}>It does not approve, certify or file
            anything.</strong> It connects to no municipal system. Approval is a statutory act
            by an authority, and it stays there.
          </p>
          <p>
            <strong style={{ color: "var(--ink)" }}>The bylaw figures are a model set.</strong>{" "}
            They are shaped like typical Indian development control rules but are not lifted
            from any one city. A real deployment would load the actual authority&rsquo;s
            schedule, and the version stamp on every verdict is there so you can tell which
            set answered you.
          </p>
        </div>
      </section>
    </main>
  );
}
