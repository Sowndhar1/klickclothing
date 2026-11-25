import { useEffect, useMemo, useRef, useState } from 'react';
import { ANATOMY_SPECS, ASSET_BASE, CHAPTERS, MATERIALS } from '../data/catalog';
import { Link } from '../context/RouterContext';
import Footer from '../components/Footer';
import '../styles/about.css';

export default function AboutPage() {
  const [anatomyIdx, setAnatomyIdx] = useState(0);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [chapterSwapping, setChapterSwapping] = useState(false);
  const [matIdx, setMatIdx] = useState(0);

  const chapterTimerRef = useRef(null);
  const tabRefs = useRef([]);

  const reduced = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    document.title = 'About Us — klickclothing';
    return () => clearTimeout(chapterTimerRef.current);
  }, []);

  // Reveal & count-up metrics
  useEffect(() => {
    const els = [...document.querySelectorAll('.ab-page [data-reveal]')];
    if (reduced) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-in');
          const counter = entry.target.querySelector('[data-count-to]');
          if (counter) {
            const target = Number(counter.dataset.countTo);
            const suffix = counter.dataset.suffix || '';
            const pad = Number(counter.dataset.pad) || 0;
            const start = performance.now();
            const dur = 900;
            const step = (now) => {
              const t = Math.min(1, (now - start) / dur);
              const eased = 1 - Math.pow(1 - t, 3);
              const val = Math.round(target * eased);
              counter.textContent =
                (pad ? String(val).padStart(pad, '0') : String(val)) + suffix;
              if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          }
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reduced]);

  const selectChapter = (idx) => {
    if (idx === chapterIdx) return;
    if (reduced) {
      setChapterIdx(idx);
      return;
    }
    clearTimeout(chapterTimerRef.current);
    setChapterSwapping(true);
    chapterTimerRef.current = setTimeout(() => {
      setChapterIdx(idx);
      setChapterSwapping(false);
    }, 180);
  };

  const handleTabKeyDown = (e, cur) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (cur + 1) % CHAPTERS.length;
      selectChapter(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (cur - 1 + CHAPTERS.length) % CHAPTERS.length;
      selectChapter(prev);
      tabRefs.current[prev]?.focus();
    }
  };

  const spec = ANATOMY_SPECS[anatomyIdx];
  const chapter = CHAPTERS[chapterIdx];
  const mat = MATERIALS[matIdx];

  return (
    <div className="ab-page">
      {/* 1. Manifesto Hero + Interactive Garment Anatomy */}
      <section className="ab-hero" aria-label="Brand manifesto and garment anatomy">
        <div className="ab-hero__left">
          <div data-reveal>
            <span className="ab-kicker">00 / ATELIER &amp; DESIGN PHILOSOPHY</span>
            <h1 className="ab-hero__title">
              BUILT FOR MOVEMENT.
              <br />
              TAILORED IN SILENCE.
            </h1>
            <p className="ab-hero__lead">
              klickclothing was founded on a simple conviction: everyday streetwear deserves architectural pattern-making, disciplined proportions, and zero decorative clutter. Every piece in our six-look archive is engineered to interoperate across seasons.
            </p>
            <div className="ab-hero__actions">
              <Link className="ab-btn" to="/runway">
                <span>Enter 3D Runway</span>
                <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </Link>
              <Link className="ab-btn ab-btn--pill" to="/about#materials">
                Inspect Materials ↓
              </Link>
            </div>
          </div>

          <div className="ab-spec-box" aria-live="polite" data-reveal>
            <div className="ab-spec-box__head">
              <span className="ab-kicker">{spec.code}</span>
              <span className="ab-kicker">{spec.metric}</span>
            </div>
            <h2 className="ab-spec-box__title">{spec.title}</h2>
            <p className="ab-spec-box__copy">{spec.copy}</p>
            <div className="ab-spec-pills">
              {spec.pills.map((p) => (
                <span className="ab-spec-pill" key={p}>
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="ab-anatomy">
          <span className="ab-anatomy__hint">Tap a numbered pin to inspect craft</span>
          <div className="ab-anatomy__figure">
            <span className="ab-anatomy__shadow" aria-hidden="true" />
            <img
              className="ab-anatomy__img"
              src={`${ASSET_BASE}original-look-4.webp`}
              alt="klickclothing Seasonal Layering garment study"
              width={1080}
              height={1920}
              draggable={false}
            />
            {ANATOMY_SPECS.map((s, idx) => (
              <button
                key={s.code}
                className="ab-pin"
                type="button"
                data-tip={s.tip}
                style={{ left: s.left, top: s.top }}
                aria-pressed={idx === anatomyIdx}
                aria-label={`${idx + 1}: ${s.tip}`}
                onClick={() => setAnatomyIdx(idx)}
              >
                <span className="ab-pin-dot">{idx + 1}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Atelier Metrics */}
      <section className="ab-metrics" aria-label="Studio standards">
        <div className="ab-metric" data-reveal>
          <span className="ab-metric__val" data-count-to="460" data-suffix=" GSM">
            460 GSM
          </span>
          <span className="ab-metric__label">Heavyweight Organic Fleece</span>
        </div>
        <div className="ab-metric" data-reveal>
          <span className="ab-metric__val" data-count-to="6" data-pad="2">
            06
          </span>
          <span className="ab-metric__label">Curated Runway Looks</span>
        </div>
        <div className="ab-metric" data-reveal>
          <span className="ab-metric__val" data-count-to="10" data-suffix="%">
            10%
          </span>
          <span className="ab-metric__label">Full-Look Styling Advantage</span>
        </div>
        <div className="ab-metric" data-reveal>
          <span className="ab-metric__val" data-count-to="8" data-pad="2">
            08
          </span>
          <span className="ab-metric__label">Modular Core Pieces</span>
        </div>
      </section>

      {/* 3. Interactive Chapter Scrubber */}
      <section className="ab-story" aria-labelledby="story-title">
        <div className="ab-story__panel" data-reveal>
          <span className="ab-kicker">OUR EVOLUTION · CHAPTER SCRUBBER</span>
          <div className="ab-ticks" role="tablist" aria-label="Brand story chapters">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.label}
                ref={(el) => (tabRefs.current[idx] = el)}
                className="ab-tick"
                type="button"
                role="tab"
                aria-selected={idx === chapterIdx}
                onClick={() => selectChapter(idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="ab-tick-bar" />
                <span className="ab-tick-label">
                  0{idx + 1}
                  <span className="ab-tick-name">&nbsp;&nbsp;{ch.label}</span>
                </span>
              </button>
            ))}
          </div>
          <h2 className="ab-story__title" id="story-title">
            {chapter.title}
          </h2>
          <p className="ab-story__text">{chapter.text}</p>
          <blockquote className="ab-story__quote">{chapter.quote}</blockquote>
        </div>

        <div className="ab-story__visual" data-reveal>
          <span className="ab-story__cap">{chapter.cap}</span>
          <img
            className={chapterSwapping ? 'is-swapping' : ''}
            src={chapter.img}
            alt={chapter.cap}
          />
        </div>
      </section>

      {/* 4. Interactive Material & Craft Matrix */}
      <section className="ab-materials" id="materials" aria-labelledby="mat-heading">
        <div className="ab-materials__head" data-reveal>
          <span className="ab-kicker">TEXTILE ENGINEERING</span>
          <h2 id="mat-heading">Material &amp; Craft Matrix.</h2>
        </div>

        <div className="ab-mat-grid">
          <div className="ab-mat-list" role="tablist" aria-label="Select textile">
            {MATERIALS.map((m, idx) => (
              <button
                key={m.title}
                className="ab-mat-tab"
                type="button"
                role="tab"
                aria-selected={idx === matIdx}
                onClick={() => setMatIdx(idx)}
              >
                <div>
                  <span className="ab-mat-tab__name">{m.title}</span>
                  <span className="ab-mat-tab__sub">{m.sub}</span>
                </div>
                <span className="ab-kicker">0{idx + 1} →</span>
              </button>
            ))}
          </div>

          <div className="ab-mat-detail" aria-live="polite">
            <div>
              <span className="ab-kicker">{mat.kicker}</span>
              <h3 className="ab-mat-detail__title">{mat.title}</h3>
              <p className="ab-mat-detail__desc">{mat.desc}</p>
            </div>
            <dl className="ab-mat-specs">
              <div>
                <dt>Weight / Density</dt>
                <dd>{mat.weight}</dd>
              </div>
              <div>
                <dt>Surface Handfeel</dt>
                <dd>{mat.hand}</dd>
              </div>
              <div>
                <dt>Stitch Construction</dt>
                <dd>{mat.stitch}</dd>
              </div>
              <div>
                <dt>Care Standard</dt>
                <dd>{mat.care}</dd>
              </div>
            </dl>
            <div>
              <span className="ab-kicker" style={{ display: 'block', marginBottom: 10 }}>
                Featured in these pieces
              </span>
              <div className="ab-mat-pieces">
                {mat.pieces.map((p) => (
                  <Link key={p.label} className="ab-chip-link" to={p.to}>
                    {p.label} ↗
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Design Principles */}
      <section className="ab-values" aria-label="Core design principles">
        <article className="ab-value" data-reveal>
          <span className="ab-kicker">01 · PRINCIPLE</span>
          <h3>Form Over Noise</h3>
          <p>
            Every seam, pocket, and rib collar earns its place through silhouette and longevity rather than seasonal gimmickry.
          </p>
        </article>
        <article className="ab-value" data-reveal>
          <span className="ab-kicker">02 · PRINCIPLE</span>
          <h3>Proportional Balance</h3>
          <p>
            Cropped hems, relaxed torsos, and wide-leg trousers work in harmony with low-profile leather footwear.
          </p>
        </article>
        <article className="ab-value" data-reveal>
          <span className="ab-kicker">03 · PRINCIPLE</span>
          <h3>Digital Runway Precision</h3>
          <p>
            Our interactive 3D Runway lets you inspect head-to-toe styling in depth before shortlisting a single piece.
          </p>
        </article>
      </section>

      {/* 6. Closing Runway CTA */}
      <section className="ab-closing" aria-label="Runway invitation">
        <div data-reveal>
          <span className="ab-kicker">EXPERIENCE THE ARCHIVE IN 3D</span>
          <h2>See all six looks in motion.</h2>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }} data-reveal>
          <Link className="ab-btn" to="/runway">
            <span>Open Try the Look.</span>
            <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 7h24M19 1l6 6-6 6" />
            </svg>
          </Link>
          <Link className="ab-btn ab-btn--pill" to="/#collection">
            Shop Collection
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
