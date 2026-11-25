import { useEffect, useMemo, useRef, useState } from 'react';
import { KLICK_CATALOG } from '../data/catalog';
import { useBag } from '../context/BagContext';
import { Link } from '../context/RouterContext';
import Footer from '../components/Footer';
import '../styles/landing.css';

export default function LandingPage() {
  const { add, showToast, USD } = useBag();
  const [activeLook, setActiveLook] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [filter, setFilter] = useState('all');
  const [selectedVariants, setSelectedVariants] = useState(() =>
    Object.fromEntries(KLICK_CATALOG.items.map((item) => [item.id, item.variants[0].id]))
  );
  const [addedIds, setAddedIds] = useState({});

  const heroStageRef = useRef(null);
  const heroFigRef = useRef(null);
  const watermarkRef = useRef(null);
  const swapTimerRef = useRef(null);

  const reduced = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  useEffect(() => {
    document.title = 'klickclothing — Gear Up Every Season';
    return () => clearTimeout(swapTimerRef.current);
  }, []);

  // Intersection reveal
  useEffect(() => {
    const els = [...document.querySelectorAll('.lp-page [data-reveal]')];
    if (reduced) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [reduced]);

  // Watermark horizontal scroll drift
  useEffect(() => {
    if (reduced) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        if (watermarkRef.current) {
          watermarkRef.current.style.transform = `translate3d(${((window.scrollY - 400) * -0.06).toFixed(1)}px, 0, 0)`;
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [reduced]);

  const handleSelectLook = (idx) => {
    if (idx === activeLook) return;
    if (reduced) {
      setActiveLook(idx);
      return;
    }
    clearTimeout(swapTimerRef.current);
    setSwapping(true);
    setSweepKey((k) => k + 1);
    swapTimerRef.current = setTimeout(() => {
      setActiveLook(idx);
      setSwapping(false);
    }, 180);
  };

  const handleHeroPointerMove = (e) => {
    if (reduced || !window.matchMedia('(hover: hover)').matches) return;
    const stage = heroStageRef.current;
    const fig = heroFigRef.current;
    if (!stage || !fig) return;
    const r = stage.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    fig.style.transform = `translate3d(${(nx * -14).toFixed(1)}px, 0, 0)`;
  };

  const handleHeroPointerLeave = () => {
    if (heroFigRef.current) heroFigRef.current.style.transform = '';
  };

  const filteredItems = useMemo(
    () => KLICK_CATALOG.items.filter((item) => filter === 'all' || item.category === filter),
    [filter]
  );

  const findFirstLookForProduct = (prodId) => {
    const idx = KLICK_CATALOG.looks.findIndex((l) => l.products.includes(prodId));
    return idx >= 0 ? idx + 1 : 1;
  };

  const handleAddProduct = (item) => {
    const variantId = selectedVariants[item.id];
    try {
      add([{ id: Number(variantId), quantity: 1 }]);
      setAddedIds((prev) => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        setAddedIds((prev) => ({ ...prev, [item.id]: false }));
      }, 1600);
    } catch (err) {
      showToast(err?.message || 'Please choose an available size.');
    }
  };

  const look = KLICK_CATALOG.looks[activeLook];
  const lookNum = String(activeLook + 1).padStart(2, '0');

  return (
    <div className="lp-page">
      {/* 1. Editorial Hero */}
      <section className="lp-hero" aria-label="Featured seasonal edit">
        <div className="lp-hero__copy">
          <div className="lp-hero__top" data-reveal>
            <span className="lp-kicker">01 / SEASONAL ARCHIVE · 2026</span>
            <h1 className="lp-hero__title">
              GEAR UP EVERY SEASON.
              <br />
              STYLE WITHOUT NOISE.
            </h1>
            <p className="lp-hero__sub">
              Structured outerwear, heavyweight fleece, and wide-cut silhouettes from klickclothing — engineered to layer effortlessly from studio mornings to late gallery openings.
            </p>
            <div className="lp-hero__actions">
              <Link className="lp-btn" to={`/runway?look=${activeLook + 1}`}>
                <span>Explore the Runway</span>
                <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </Link>
              <Link className="lp-btn lp-btn--ghost" to="/#collection">
                Browse Products
              </Link>
            </div>
          </div>

          <div className="lp-switcher" data-reveal>
            <div className="lp-switcher__head">
              <span className="lp-kicker">Preview Lookbook Silhouettes</span>
              <span className="lp-switcher__meta">
                Active: <strong>{lookNum} · {look.name}</strong>
              </span>
            </div>
            <div className="lp-switcher__row" role="group" aria-label="Select featured look">
              {KLICK_CATALOG.looks.map((l, i) => (
                <button
                  key={l.key}
                  type="button"
                  className="lp-avatar"
                  aria-pressed={i === activeLook}
                  aria-label={`Preview Look ${i + 1}: ${l.name}`}
                  onClick={() => handleSelectLook(i)}
                >
                  <img src={l.model640} alt={l.name} loading="eager" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`lp-hero__stage${sweepKey > 0 ? ' is-sweep' : ''}`}
          key={sweepKey}
          ref={heroStageRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <span className="lp-hero__stage-num">LOOK {lookNum} / 06</span>
          <div className="lp-hero__figure" ref={heroFigRef}>
            <span className="lp-hero__shadow" aria-hidden="true" />
            <img
              className={`lp-hero__img${swapping ? ' is-swapping' : ''}`}
              src={look.model1080}
              alt={look.name}
              width={1080}
              height={1920}
              draggable={false}
            />
          </div>
          <span className="lp-hero__sweep" aria-hidden="true" />

          <aside className="lp-float-card" aria-live="polite">
            <div className="lp-float-card__top">
              <span className="lp-kicker">LOOK {lookNum} · {look.products.length} PIECES</span>
              <span className="lp-kicker">SAVE 10%</span>
            </div>
            <h2 className="lp-float-card__title">{look.name}</h2>
            <p className="lp-float-card__desc">{look.description}</p>
            <div className="lp-float-card__foot">
              <span>Bundle <strong>$492.30</strong></span>
              <Link className="lp-float-card__link" to={`/runway?look=${activeLook + 1}`}>
                Open in Runway ↗
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. Kinetic Editorial Triptych */}
      <section className="lp-editorial" aria-labelledby="triptych-heading">
        <div className="lp-watermark" aria-hidden="true" ref={watermarkRef}>
          KLICKCLOTHING
        </div>
        <div className="lp-sec-head" data-reveal>
          <div>
            <span className="lp-kicker">CURATED RUNWAY EDITS</span>
            <h2 className="lp-sec-title" id="triptych-heading">
              Fresh fits for your next rotation.
            </h2>
          </div>
          <Link className="lp-sec-link" to="/runway">
            View all 6 looks on the 3D Runway ↗
          </Link>
        </div>

        <div className="lp-triptych">
          {[0, 1, 2].map((idx) => {
            const itemLook = KLICK_CATALOG.looks[idx];
            const num = String(idx + 1).padStart(2, '0');
            return (
              <Link
                key={itemLook.key}
                className="lp-look-card"
                to={`/runway?look=${idx + 1}`}
                data-reveal
              >
                <div className="lp-look-card__img">
                  <span className="lp-look-card__badge">Look {num}</span>
                  <img src={itemLook.model1080} alt={itemLook.name} loading="lazy" />
                </div>
                <div className="lp-look-card__body">
                  <h3 className="lp-look-card__title">{itemLook.name}</h3>
                  <p className="lp-look-card__desc">{itemLook.description}</p>
                  <span className="lp-look-card__cta">Shop Look {num} on Runway →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Our Products Interactive Grid */}
      <section className="lp-products" id="collection" aria-labelledby="products-heading">
        <div className="lp-sec-head" data-reveal>
          <div>
            <span className="lp-kicker">OUR PRODUCTS · MODULAR ESSENTIALS</span>
            <h2 className="lp-sec-title" id="products-heading">
              Shop the Collection.
            </h2>
          </div>
          <div className="lp-filters" role="group" aria-label="Filter collection">
            {[
              { id: 'all', label: 'All Pieces (8)' },
              { id: 'apparel', label: 'Apparel (5)' },
              { id: 'footwear', label: 'Footwear (3)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className="lp-filter"
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lp-prod-grid">
          {filteredItems.map((item) => {
            const lNum = findFirstLookForProduct(item.id);
            const isAdded = Boolean(addedIds[item.id]);
            return (
              <article className="lp-card" key={item.id}>
                <div className="lp-card__media">
                  {item.tag && (
                    <span className="lp-card__tag">
                      <span>{item.tag}</span>
                    </span>
                  )}
                  <img
                    src={item.image}
                    alt={item.name}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                  />
                </div>
                <div className="lp-card__meta">
                  <span className="lp-card__vendor">{item.type}</span>
                  <span className="lp-card__price">{USD.format(item.price)}</span>
                </div>
                <h3 className="lp-card__title">{item.name}</h3>
                <div className="lp-card__sizes" role="radiogroup" aria-label={`${item.legend} for ${item.name}`}>
                  {item.sizes.map((sz) => {
                    const v = item.variants.find((x) => x.o[0] === sz);
                    return (
                      <label className="lp-sz" key={v.id}>
                        <input
                          type="radio"
                          name={`lp-opt-${item.id}`}
                          value={v.id}
                          checked={selectedVariants[item.id] === v.id}
                          onChange={() =>
                            setSelectedVariants((prev) => ({ ...prev, [item.id]: v.id }))
                          }
                        />
                        <span>{sz}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="lp-card__actions">
                  <button
                    className={`lp-card__add${isAdded ? ' is-added' : ''}`}
                    type="button"
                    onClick={() => handleAddProduct(item)}
                  >
                    {isAdded ? 'Added ✓' : 'Add to bag'}
                  </button>
                  <Link
                    className="lp-card__runway"
                    to={`/runway?look=${lNum}`}
                    title={`See in Look 0${lNum}`}
                  >
                    Look 0{lNum} ↗
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Split Editorial Feature */}
      <section className="lp-split" aria-label="Runway and atelier highlights">
        <article className="lp-feature lp-feature--dark" data-reveal>
          <div className="lp-feature__content">
            <span className="lp-kicker">INTERACTIVE 3D RING</span>
            <h3>Try the Look.</h3>
            <p>
              Rotate six full-body silhouettes in depth, tap numbered pins on every piece, and save full outfit bundles at 10% off to your styling bag.
            </p>
          </div>
          <div>
            <Link className="lp-btn" to="/runway">
              <span>Launch 3D Runway</span>
              <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 7h24M19 1l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <img
            className="lp-feature__img"
            src="https://reel-ref-try-the-look.vercel.app/assets/original-look-6.webp"
            alt=""
            loading="lazy"
            aria-hidden="true"
          />
        </article>

        <article className="lp-feature lp-feature--light" data-reveal>
          <div className="lp-feature__content">
            <span className="lp-kicker">ATELIER &amp; MATERIALITY</span>
            <h3>Built for movement. Tailored in silence.</h3>
            <p>
              Inspect our 460 GSM organic fleece, proportional drop-shoulder blocks, and footwear lasts inside the interactive klickclothing studio dossier.
            </p>
          </div>
          <div>
            <Link className="lp-btn" to="/about">
              <span>Explore About Us</span>
              <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 7h24M19 1l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <img
            className="lp-feature__img"
            src="https://reel-ref-try-the-look.vercel.app/assets/original-look-4.webp"
            alt=""
            loading="lazy"
            aria-hidden="true"
          />
        </article>
      </section>

      <Footer />
    </div>
  );
}
