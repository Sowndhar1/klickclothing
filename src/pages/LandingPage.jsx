import { useEffect, useMemo, useRef, useState } from 'react';
import { INR } from '../data/catalog';
import { useBag } from '../context/BagContext';
import { useSite } from '../context/SiteContext';
import { Link, useRouter } from '../context/RouterContext';
import SlideshowBanner from '../components/SlideshowBanner';
import Footer from '../components/Footer';
import '../styles/landing.css';

export default function LandingPage() {
  const { add, showToast } = useBag();
  const { site, getLookBundleTotals } = useSite();
  const { search } = useRouter();
  const looks = site.catalog.looks;
  const items = site.catalog.items;
  const lp = site.landing;

  const [activeLook, setActiveLook] = useState(0);
  const [swapping, setSwapping] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const [filter, setFilter] = useState(() => {
    const cat = new URLSearchParams(search).get('cat');
    return cat ? cat.toLowerCase() : 'all';
  });

  useEffect(() => {
    const cat = new URLSearchParams(search).get('cat');
    if (cat) setFilter(cat.toLowerCase());
  }, [search]);
  const [selectedVariants, setSelectedVariants] = useState(() =>
    Object.fromEntries(items.map((item) => [item.id, item.variants?.[0]?.id]))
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
    document.title = `${site.brand.wordmark} — Gear Up Every Season`;
    return () => clearTimeout(swapTimerRef.current);
  }, [site.brand.wordmark]);

  // Sync selectedVariants when catalog items change in Admin
  useEffect(() => {
    setSelectedVariants((prev) => {
      const next = { ...prev };
      for (const item of items) {
        if (!item.variants?.some((v) => v.id === next[item.id])) {
          next[item.id] = item.variants?.[0]?.id;
        }
      }
      return next;
    });
  }, [items]);

  // Clamp activeLook if Admin removes looks
  useEffect(() => {
    if (activeLook >= looks.length) {
      setActiveLook(0);
    }
  }, [activeLook, looks.length]);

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

  const categories = useMemo(() => {
    const cats = [...new Set(items.map((i) => i.category).filter(Boolean))];
    return [
      { id: 'all', label: `All Pieces (${items.length})` },
      ...cats.map((c) => ({
        id: c,
        label: `${c.charAt(0).toUpperCase() + c.slice(1)} (${items.filter((i) => i.category === c).length})`,
      })),
    ];
  }, [items]);

  const filteredItems = useMemo(
    () => items.filter((item) => filter === 'all' || item.category === filter),
    [filter, items]
  );

  const findFirstLookForProduct = (prodId) => {
    const idx = looks.findIndex((l) => l.products.includes(prodId));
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

  const safeIdx = Math.min(activeLook, Math.max(0, looks.length - 1));
  const look = looks[safeIdx] || looks[0];
  const lookNum = String(safeIdx + 1).padStart(2, '0');
  const totalLooksStr = String(looks.length).padStart(2, '0');
  const bundleTotals = getLookBundleTotals(look);

  return (
    <div className="lp-page">
      {/* 1. Editorial Hero */}
      <section className="lp-hero" aria-label="Featured seasonal edit">
        <div className="lp-hero__copy">
          <div className="lp-hero__top" data-reveal>
            <span className="lp-kicker">{lp.heroKicker}</span>
            <h1 className="lp-hero__title">
              {lp.heroTitleLine1}
              <br />
              {lp.heroTitleLine2}
            </h1>
            <p className="lp-hero__sub">{lp.heroSub}</p>
            <div className="lp-hero__actions">
              <Link className="lp-btn" to={`/looks?look=${safeIdx + 1}`}>
                <span>{lp.heroPrimaryCta}</span>
                <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </Link>
              <Link className="lp-btn lp-btn--ghost" to="/#collection">
                {lp.heroSecondaryCta}
              </Link>
            </div>
          </div>

          <div className="lp-switcher" data-reveal>
            <div className="lp-switcher__head">
              <span className="lp-kicker">Preview Lookbook Silhouettes</span>
              <span className="lp-switcher__meta">
                Active: <strong>{lookNum} · {look?.name}</strong>
              </span>
            </div>
            <div className="lp-switcher__row" role="group" aria-label="Select featured look">
              {looks.map((l, i) => (
                <button
                  key={l.key}
                  type="button"
                  className="lp-avatar"
                  aria-pressed={i === safeIdx}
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
          ref={heroStageRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
        >
          <span className="lp-hero__stage-num">
            LOOK {lookNum} / {totalLooksStr}
          </span>
          <div className="lp-hero__figure" ref={heroFigRef}>
            <span className="lp-hero__shadow" aria-hidden="true" />
            {look && (
              <img
                className={`lp-hero__img${swapping ? ' is-swapping' : ''}`}
                src={look.model1080}
                alt={look.name}
                width={1080}
                height={1920}
                draggable={false}
              />
            )}
          </div>
          <span className="lp-hero__sweep" key={sweepKey} aria-hidden="true" />

          {look && (
            <aside className="lp-float-card" aria-live="polite">
              <div className="lp-float-card__top">
                <span className="lp-kicker">
                  LOOK {lookNum} · {look.products.length} PIECES
                </span>
                <span className="lp-kicker">SAVE {bundleTotals.discountPct}%</span>
              </div>
              <h2 className="lp-float-card__title">{look.name}</h2>
              <p className="lp-float-card__desc">{look.description}</p>
              <div className="lp-float-card__foot">
                <span>
                  Bundle <strong>{bundleTotals.discountedFormatted}</strong>
                </span>
                <Link className="lp-float-card__link" to={`/looks?look=${safeIdx + 1}`}>
                  Open Look {String(safeIdx + 1).padStart(2, '0')} ↗
                </Link>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* 2. Kinetic Editorial Triptych */}
      <section className="lp-editorial" aria-labelledby="triptych-heading">
        <div className="lp-watermark" aria-hidden="true" ref={watermarkRef}>
          {lp.watermark}
        </div>
        <div className="lp-sec-head" data-reveal>
          <div>
            <span className="lp-kicker">{lp.triptychKicker}</span>
            <h2 className="lp-sec-title" id="triptych-heading">
              {lp.triptychTitle}
            </h2>
          </div>
          <Link className="lp-sec-link" to="/looks">
            View all {looks.length} looks in 3D ↗
          </Link>
        </div>

        <div className="lp-triptych">
          {[0, 1, 2].map((idx) => {
            const itemLook = looks[idx];
            if (!itemLook) return null;
            const num = String(idx + 1).padStart(2, '0');
            return (
              <Link
                key={itemLook.key}
                className="lp-look-card"
                to={`/looks?look=${idx + 1}`}
                data-reveal
              >
                <div className="lp-look-card__img">
                  <span className="lp-look-card__badge">Look {num}</span>
                  <img src={itemLook.model1080} alt={itemLook.name} loading="lazy" />
                </div>
                <div className="lp-look-card__body">
                  <h3 className="lp-look-card__title">{itemLook.name}</h3>
                  <p className="lp-look-card__desc">{itemLook.description}</p>
                  <span className="lp-look-card__cta">Try Look {num} →</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 2B. Highlight Slideshow Banner */}
      <SlideshowBanner compact />

      {/* 3. Our Products Interactive Grid */}
      <section className="lp-products" id="collection" aria-labelledby="products-heading">
        <div className="lp-sec-head" data-reveal>
          <div>
            <span className="lp-kicker">{lp.productsKicker}</span>
            <h2 className="lp-sec-title" id="products-heading">
              {lp.productsTitle}
            </h2>
          </div>
          <div className="lp-filters" role="group" aria-label="Filter collection">
            {categories.map((tab) => (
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
                    width={item.width || 400}
                    height={item.height || 500}
                    loading="lazy"
                  />
                </div>
                <div className="lp-card__meta">
                  <span className="lp-card__vendor">{item.type}</span>
                  <span className="lp-card__price">{INR.format(item.price)}</span>
                </div>
                <h3 className="lp-card__title">{item.name}</h3>
                <div className="lp-card__sizes" role="radiogroup" aria-label={`${item.legend} for ${item.name}`}>
                  {item.sizes.map((sz) => {
                    const v = item.variants.find((x) => x.o[0] === sz);
                    if (!v) return null;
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
                    to={item.category === 'custom' ? '/custom' : `/looks?look=${lNum}`}
                    title={item.category === 'custom' ? 'Open Custom T-Shirt Studio' : `See in Look ${String(lNum).padStart(2, '0')}`}
                  >
                    {item.category === 'custom' ? 'Customise →' : `Look ${String(lNum).padStart(2, '0')} ↗`}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Split Editorial Feature */}
      <section className="lp-split" aria-label="Lookbook and studio highlights">
        <article className="lp-feature lp-feature--warm" data-reveal>
          <div className="lp-feature__content">
            <span className="lp-kicker">{lp.splitLeft.kicker}</span>
            <h3>{lp.splitLeft.title}</h3>
            <p>{lp.splitLeft.desc}</p>
          </div>
          <div>
            <Link className="lp-btn" to="/looks">
              <span>{lp.splitLeft.cta}</span>
              <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 7h24M19 1l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <img
            className="lp-feature__img"
            src={lp.splitLeft.image}
            alt=""
            loading="lazy"
            aria-hidden="true"
          />
        </article>

        <article className="lp-feature lp-feature--light" data-reveal>
          <div className="lp-feature__content">
            <span className="lp-kicker">{lp.splitRight.kicker}</span>
            <h3>{lp.splitRight.title}</h3>
            <p>{lp.splitRight.desc}</p>
          </div>
          <div>
            <Link className="lp-btn" to="/about">
              <span>{lp.splitRight.cta}</span>
              <svg width="22" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M1 7h24M19 1l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <img
            className="lp-feature__img"
            src={lp.splitRight.image}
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
