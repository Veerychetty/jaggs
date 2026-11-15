import { useEffect, useRef, useState } from "react";
import { Mark } from "./icons";

const QUOTES = [
  "The day can wait one quiet minute.",
  "Warm lamp. Cold hour. You, between them.",
  "Leave the bright tabs for morning.",
  "The city can hum. You don't have to.",
  "A brighter you, tomorrow.",
  "Nothing on this desk needs you louder.",
  "The sky is doing its job.",
  "Soft rooms make honest clocks.",
];

const FALLBACK_WEATHER = { temp: 31, label: "Partly Cloudy", city: "Chennai" };

function skyLabel(code) {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Fog";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Showers";
  return "Storm";
}

const SLIDES = [
  { src: "/slides/slide-1.jpeg", alt: "Something is missing. Our tables see everything, but rarely understand." },
  { src: "/slides/slide-2.png", alt: "Meet Jaggs, your table companion." },
  { src: "/slides/slide-3.png", alt: "More than time. Morning, focus, a rainy day, and night." },
  { src: "/slides/slide-4.png", alt: "Relax, plan, smart reminders, and an AI companion." },
  { src: "/slides/slide-5.jpeg", alt: "Thoughtful features of the future Jaggs." },
  { src: "/slides/slide-6.png", alt: "Impact today. Better tomorrow." },
  { src: "/slides/slide-7.png", alt: "Thank you. Let's build the future together." },
];

function Deck() {
  const [index, setIndex] = useState(0);
  const count = SLIDES.length;
  const slide = SLIDES[index];

  function step(direction) {
    setIndex((current) => (current + direction + count) % count);
  }

  return (
    <div className="deck">
      <img src={slide.src} alt={slide.alt} />
      <button type="button" className="deck-arrow prev" onClick={() => step(-1)} aria-label="Previous slide">
        ‹
      </button>
      <button type="button" className="deck-arrow next" onClick={() => step(1)} aria-label="Next slide">
        ›
      </button>
      <p className="deck-count">
        {index + 1} / {count}
      </p>
    </div>
  );
}

function Waitlist() {
  const [done, setDone] = useState(false);

  function onSubmit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const current = JSON.parse(localStorage.getItem("jaggs-list") || "[]");
    current.push({ ...data, at: new Date().toISOString() });
    localStorage.setItem("jaggs-list", JSON.stringify(current));
    setDone(true);
  }

  return (
    <section className="wait" id="list">
      <div>
        <p className="kicker">First light</p>
        <h2>
          Keep a place
          <br />
          <em>on the desk.</em>
        </h2>
        <p className="lede">
          The first Jaggs clock does three things: the hour, the weather, and one line. Leave your name and we will write when it is ready for a desk.
        </p>
      </div>
      {done ? (
        <div className="thanks" role="status">
          <strong>You’re on the list.</strong>
          <p>We’ll write when the first Jaggs clocks are ready for a desk.</p>
        </div>
      ) : (
        <form onSubmit={onSubmit}>
          <label>
            Name
            <input name="name" required autoComplete="name" placeholder="Your name" />
          </label>
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" placeholder="you@email.com" />
          </label>
          <label>
            City
            <input name="city" required defaultValue="Chennai" autoComplete="address-level2" />
          </label>
          <button className="cta" type="submit">
            Save my place
          </button>
        </form>
      )}
    </section>
  );
}

function ScrollFilm({ hours, minutes, colonOn, weather, quote, mode }) {
  const video = useRef(null);

  useEffect(() => {
    const vid = video.current;
    if (!vid) return undefined;
    vid.muted = true;
    const play = () => {
      vid.play().catch(() => {});
    };
    if (vid.readyState >= 2) play();
    else vid.addEventListener("canplay", play);
    return () => vid.removeEventListener("canplay", play);
  }, []);

  const line = mode === "quote" ? quote : `${weather.temp}° ${weather.label} · ${weather.city}`;

  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <p className="kicker">Jaggs clock · table companion</p>
        <h1>
          Meet Jaggs.
          <br />
          <em>Your table companion.</em>
        </h1>
        <p className="lede">
          Designed around your day. The first clock keeps the hour, shows the weather, and leaves one short line.
        </p>
        <div className="hero-actions">
          <a className="cta" href="#list">
            Keep a place
          </a>
          <a className="ghost" href="#later">
            Where it is going
          </a>
        </div>
        <p className="film-line">
          <strong>
            {hours}
            <i className={colonOn ? "on" : ""}>:</i>
            {minutes}
          </strong>
          <span>{line}</span>
        </p>
      </div>
      <figure className="stage-video">
        <video
          ref={video}
          src="/jaggs-desk.mp4"
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          poster="/clock.jpg"
        />
      </figure>
    </section>
  );
}

export default function App() {
  const [now, setNow] = useState(() => new Date());
  const [weather, setWeather] = useState(FALLBACK_WEATHER);
  const [mode, setMode] = useState("weather");
  const [quoteIndex, setQuoteIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let gone = false;
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=13.0827&longitude=80.2707&current=temperature_2m,weather_code&timezone=Asia%2FKolkata"
    )
      .then((response) => response.json())
      .then((data) => {
        if (gone || !data.current) return;
        setWeather({
          temp: Math.round(data.current.temperature_2m),
          label: skyLabel(data.current.weather_code),
          city: "Chennai",
        });
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setMode((current) => {
        if (current === "quote") {
          setQuoteIndex((index) => (index + 1) % QUOTES.length);
          return "weather";
        }
        return "quote";
      });
    }, 7000);
    return () => clearInterval(id);
  }, []);

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const colonOn = now.getSeconds() % 2 === 0;
  const quote = QUOTES[quoteIndex];
  const [section, setSection] = useState("top");
  const dateLabel = now.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  useEffect(() => {
    const sync = () => setSection((window.location.hash || "#top").slice(1) || "top");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <>
      <div className="lights" aria-hidden="true">
        <div className="lamp">
          <span className="shade" />
          <span className="bulb" />
        </div>
        <div className="beam" />
        <div className="blue-pool" />
        <div className="vignette" />
      </div>
      <div className="grain" aria-hidden="true" />

      <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#top" aria-label="Jaggs home">
          J<span>g</span>
        </a>
        <nav className="side-links" aria-label="Sections">
          <a className={section === "top" || section === "" ? "side-link selected" : "side-link"} href="#top">
            <Mark name="home" />
            <span className="side-label">Home</span>
          </a>
          <a className={section === "modes" ? "side-link selected" : "side-link"} href="#modes">
            <Mark name="now" />
            <span className="side-label">Now</span>
          </a>
          <a className={section === "later" ? "side-link selected" : "side-link"} href="#later">
            <Mark name="ahead" />
            <span className="side-label">Later</span>
          </a>
          <a className={section === "list" ? "side-link selected" : "side-link"} href="#list">
            <Mark name="join" />
            <span className="side-label">Join</span>
          </a>
        </nav>
        <div className="sidebar-bottom">
          <span className="connection-mark" title="Live in Chennai">
            <Mark name="live" />
          </span>
          <span className="avatar" aria-hidden="true">CH</span>
        </div>
      </aside>

      <div className="workspace">
      <header className="topbar">
        <div className="home-name">
          <span className="home-icon">
            <Mark name="now" />
          </span>
          <div>
            Jaggs Clock
            <span className="home-subtitle">Chennai · table companion</span>
          </div>
        </div>
        <div className="topbar-right">
          <span className="header-date">{dateLabel}</span>
          <span className="header-clock">
            {hours}
            <i className={colonOn ? "on" : ""}>:</i>
            {minutes}
          </span>
          <a className="cta small topbar-join" href="#list">
            Join
          </a>
        </div>
      </header>

      <main>
        <ScrollFilm
          hours={hours}
          minutes={minutes}
          colonOn={colonOn}
          weather={weather}
          quote={quote}
          mode={mode}
        />

        <section className="modes" id="modes">
          <header className="section-head">
            <p className="kicker">On this clock</p>
            <h2>
              Three things,
              <br />
              <em>for now.</em>
            </h2>
          </header>
          <div className="now-grid">
            <article>
              <Mark name="time" />
              <h3>Time</h3>
              <p>The hour, large enough to read from across the desk.</p>
              <strong className="neon">
                {hours}:{minutes}
              </strong>
            </article>
            <article>
              <Mark name="weather" />
              <h3>Weather</h3>
              <p>The sky outside {weather.city}, live on the side panel.</p>
              <strong className="neon">
                {weather.temp}°<small>{weather.label}</small>
              </strong>
            </article>
            <article>
              <Mark name="quote" />
              <h3>Quotes</h3>
              <p>One short line. A note for the desk, not a lecture.</p>
              <blockquote>“{quote}”</blockquote>
            </article>
          </div>
        </section>

        <section className="later-sec" id="later">
          <header className="section-head">
            <p className="kicker">The Jaggs ahead</p>
            <h2>
              More than time.
              <br />
              <em>Lives with you.</em>
            </h2>
            <p className="lede">
              The clock on this page is the first light. The companion below is where Jaggs is going: a face for the whole day, still on the same desk.
            </p>
          </header>

          <Deck />

          <div className="future-grid">
            <article>
              <Mark name="live" />
              <h3>Real-time info</h3>
              <p>The day as it happens. Date, hour, and what is next, without opening a phone.</p>
            </article>
            <article>
              <Mark name="sky" />
              <h3>Smart weather</h3>
              <p>Temperature, the feel of the air, and a line about the sky you are actually under.</p>
            </article>
            <article>
              <Mark name="focus" />
              <h3>Focus tools</h3>
              <p>A quiet hour on the desk. Distractions off. You on.</p>
            </article>
            <article>
              <Mark name="bell" />
              <h3>Smart reminders</h3>
              <p>The small things, said once, at the right time. A glass of water. A call home.</p>
            </article>
            <article>
              <Mark name="pair" />
              <h3>Clock-to-Clock</h3>
              <p>One Jaggs, then another, sharing the same room without a fuss.</p>
            </article>
            <article>
              <Mark name="face" />
              <h3>AI personality</h3>
              <p>A companion with a tone of its own. It knows the hour you are in.</p>
            </article>
          </div>
        </section>

        <Waitlist />
      </main>

      <footer>
        <span>Jaggs</span>
        <span>Your table companion.</span>
        <span>Chennai</span>
      </footer>
      </div>
      </div>
    </>
  );
}
