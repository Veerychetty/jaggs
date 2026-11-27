import { useCallback, useEffect, useState } from "react";
import AsciiIntro from "./AsciiIntro.jsx";
import ClockScene from "./ClockScene.jsx";

/** Feature gallery — cycles like a GIF */
const GALLERY = [
  { src: "/product/cut/render-1.png?v=5", label: "hi mode", note: "matrix greeting + qr" },
  { src: "/product/cut/render-2.png?v=5", label: "companion", note: "expressive desk presence" },
  { src: "/product/cut/still-3.png?v=5", label: "time", note: "the hour, large on the matrix" },
  { src: "/product/cut/still-4.png?v=5", label: "weather", note: "live sky on the side panel" },
  { src: "/product/cut/still-5.png?v=5", label: "night", note: "soft glow when it is dark" },
];

const FEATURES = [
  { title: "time", copy: "the hour, large on the matrix." },
  { title: "weather", copy: "live sky for chennai on the side panel." },
  { title: "animation", copy: "pixel reactions for sun, rain, cloud, storm." },
  { title: "alarms", copy: "set a time. jaggs shows it when it matters." },
  { title: "reminders", copy: "a note on the desk, not another phone ping." },
  { title: "quotes", copy: "one short line. motivational or quiet." },
];

const SPECS = [
  ["display", "blue led matrix + weather panel"],
  ["body", "matte black desk companion"],
  ["sound", "opt-in alarms and weather alerts"],
  ["setup", "power on · set city · go"],
  ["company", "ocsyn technologies pvt. ltd."],
  ["origin", "chennai"],
];

function Icon({ name }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  return (
    <svg className="te-ico" viewBox="0 0 24 24" aria-hidden="true">
      {name === "product" && (
        <>
          <rect x="4" y="8" width="16" height="9" rx="2" {...common} />
          <circle cx="8" cy="6.5" r="0.8" fill="currentColor" />
          <circle cx="11" cy="6.5" r="0.8" fill="currentColor" />
          <circle cx="14" cy="6.5" r="0.8" fill="currentColor" />
          <circle cx="17" cy="6.5" r="0.8" fill="currentColor" />
        </>
      )}
      {name === "demo" && (
        <>
          <circle cx="12" cy="12" r="7" {...common} />
          <path d="M12 8v4l2.5 1.5" {...common} />
        </>
      )}
      {name === "store" && (
        <>
          <path d="M6 8h12l-1 11H7L6 8z" {...common} />
          <path d="M9 8V7a3 3 0 0 1 6 0v1" {...common} />
        </>
      )}
      {name === "search" && (
        <>
          <circle cx="11" cy="11" r="5.5" {...common} />
          <path d="M15.5 15.5 19 19" {...common} />
        </>
      )}
      {name === "phone" && (
        <path d="M7 4.5h3l1.2 3-1.7 1.2a10 10 0 0 0 5.8 5.8l1.2-1.7 3 1.2v3A1.5 1.5 0 0 1 18 18.5 13.5 13.5 0 0 1 5.5 6 1.5 1.5 0 0 1 7 4.5z" {...common} />
      )}
      {name === "mail" && (
        <>
          <rect x="3.5" y="6" width="17" height="12" rx="1.5" {...common} />
          <path d="m4.5 7.5 7.5 6 7.5-6" {...common} />
        </>
      )}
      {name === "web" && (
        <>
          <circle cx="12" cy="12" r="8" {...common} />
          <path d="M4 12h16M12 4a14 14 0 0 1 0 16M12 4a14 14 0 0 0 0 16" {...common} />
        </>
      )}
    </svg>
  );
}

function BuyForm() {
  const [done, setDone] = useState(false);

  function onSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const current = JSON.parse(localStorage.getItem("jaggs-orders") || "[]");
    current.push({ ...data, at: new Date().toISOString() });
    localStorage.setItem("jaggs-orders", JSON.stringify(current));
    setDone(true);
  }

  if (done) {
    return (
      <div className="te-thanks" role="status">
        <p>order reserved.</p>
        <p className="te-muted">ocsyn will write when payment opens.</p>
      </div>
    );
  }

  return (
    <form className="te-form" onSubmit={onSubmit}>
      <label>
        name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        city
        <input name="city" required defaultValue="chennai" autoComplete="address-level2" />
      </label>
      <label>
        phone
        <input name="phone" required autoComplete="tel" />
      </label>
      <button className="te-buy" type="submit">
        buy jaggs — ₹4,999
      </button>
      <p className="te-fine">no surprise fees · free india shipping at launch · 7-day returns</p>
    </form>
  );
}

function FeatureGallery() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % GALLERY.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const item = GALLERY[index];

  return (
    <div className="te-gallery">
      <figure className="te-gallery-frame">
        {GALLERY.map((g, i) => (
          <img
            key={g.src}
            src={g.src}
            alt=""
            className={i === index ? "is-on" : ""}
          />
        ))}
        <figcaption>
          <span className="te-gallery-label">{item.label}</span>
          <span className="te-gallery-note">{item.note}</span>
        </figcaption>
      </figure>
      <div className="te-gallery-dots" role="tablist" aria-label="feature moments">
        {GALLERY.map((g, i) => (
          <button
            key={g.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            className={i === index ? "active" : ""}
            onClick={() => setIndex(i)}
            aria-label={g.label}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const endIntro = useCallback(() => setShowIntro(false), []);

  return (
    <>
      {showIntro && <AsciiIntro onDone={endIntro} />}

      <div className={`te-frame ${showIntro ? "is-booting" : "is-ready"}`}>
      <div className="te-corners" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>

      {/* Full-bleed 3D — edge to edge behind nav (TE style) */}
      <section className="te-hero" id="top" aria-label="jaggs 3d">
        <figure className="te-stage te-stage-3d">
          {!showIntro && <ClockScene />}
        </figure>
        <p className="te-whisper">
          ocsyn technologies presents jaggs — a desk companion with matrix time, expressive weather,
          and one short line. made for the table you already have.
        </p>
      </section>

      <header className="te-nav">
        <a className="te-logo" href="#top">
          <span className="te-brand">ocsyn</span>
          <span className="te-subbrand">jaggs</span>
        </a>
        <nav>
          <a href="#product">
            <Icon name="product" />
            <span>product</span>
          </a>
          <a href="#features">
            <Icon name="demo" />
            <span>features</span>
          </a>
          <a href="#buy">
            <Icon name="store" />
            <span>store</span>
          </a>
          <a href="#company">
            <Icon name="search" />
            <span>company</span>
          </a>
        </nav>
        <a className="te-cart" href="#buy">
          buy
        </a>
      </header>
      <nav className="te-mobile-nav" aria-label="mobile">
        <a href="#product">product</a>
        <a href="#features">features</a>
        <a href="#buy">store</a>
        <a href="#company">company</a>
      </nav>

      <main>
        <section className="te-band" id="product">
          <div className="te-band-copy">
            <p className="te-kicker">ocsyn / jaggs</p>
            <h1>more than a clock.</h1>
            <p>
              matrix time. expressive weather. one short line on the desk.
              designed in chennai by ocsyn technologies.
            </p>
            <div className="te-actions">
              <a className="te-primary" href="#features">
                explore jaggs
              </a>
              <a className="te-ghost" href="#buy">
                buy now
              </a>
            </div>
          </div>
          <FeatureGallery />
        </section>

        <section className="te-features" id="features">
          <header>
            <p className="te-kicker">features</p>
            <h2>show the result, not just the label.</h2>
          </header>
          <div className="te-grid">
            {FEATURES.map((item) => (
              <article key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="te-specs" id="support">
          <header>
            <p className="te-kicker">specs</p>
            <h2>what you get.</h2>
          </header>
          <dl>
            {SPECS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <ul className="te-box">
            <li>jaggs clock</li>
            <li>usb-c power cable</li>
            <li>quick start card</li>
          </ul>
        </section>

        <section className="te-store" id="buy">
          <div>
            <p className="te-kicker">store</p>
            <h2>buy jaggs.</h2>
            <p className="te-price">
              ₹4,999 <span>incl. gst estimate</span>
            </p>
            <ul>
              <li>free shipping in india at launch</li>
              <li>7-day returns on unused units</li>
              <li>1-year manufacturing warranty</li>
            </ul>
          </div>
          <BuyForm />
        </section>

        <section className="te-company" id="company">
          <header className="te-company-head">
            <p className="te-kicker">company</p>
            <h2>ocsyn</h2>
            <p className="te-company-tag">technologies · chennai</p>
          </header>

          <div className="te-company-grid">
            <div className="te-company-block">
              <p className="te-meta">founder</p>
              <p className="te-company-name">zion christopher</p>
              <p className="te-company-role">founder &amp; ceo</p>
            </div>

            <div className="te-company-block">
              <p className="te-meta">studio</p>
              <address>
                31, abirami nagar
                <br />
                irumbuliyur, west tambaram
                <br />
                chennai-600 045
              </address>
            </div>

            <div className="te-company-block">
              <p className="te-meta">contact</p>
              <a className="te-company-link" href="tel:+919150294166">
                +91 9150294166
              </a>
              <a className="te-company-link" href="mailto:zionchris@ocsyn.net">
                zionchris@ocsyn.net
              </a>
              <a className="te-company-link" href="https://www.ocsyn.net" target="_blank" rel="noreferrer">
                www.ocsyn.net
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="te-foot">
        <div>
          <strong>ocsyn</strong>
          <p>jaggs desk companion</p>
          <p>chennai, india</p>
        </div>
        <div>
          <a href="#product">product</a>
          <a href="#features">features</a>
          <a href="#buy">store</a>
          <a href="#company">company</a>
        </div>
        <div>
          <p>©{new Date().getFullYear()} ocsyn technologies pvt. ltd.</p>
          <p>all rights reserved</p>
        </div>
      </footer>
      </div>
    </>
  );
}
