import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../context/RouterContext';
import { IMG_ASSETS } from '../data/catalog';
import '../styles/slideshow.css';

const DEFAULT_SLIDES = [
  {
    id: 'men',
    eyebrow: 'WHOLESALE & RETAIL · 240 GSM',
    titleTop: 'Structured Fit.',
    titleGold: 'Mineral Acid-Wash Tees.',
    subtitle: 'Heavyweight combed Tiruppur cotton with vintage mineral finishes. From ₹699.',
    primaryTo: '/?cat=men#collection',
    primaryLabel: "Shop Men's Drops",
    secondaryTo: '/looks?look=1',
    secondaryLabel: 'View All Collection',
    mainImg: IMG_ASSETS.rustMarbleAcidWashTee,
    accentImg: IMG_ASSETS.indigoAcidWashTee,
  },
  {
    id: 'kids',
    eyebrow: 'KIDS CAPSULE · AGES 4–14Y',
    titleTop: 'Junior Streetwear.',
    titleGold: 'Acid-Wash & Play Drops.',
    subtitle: 'Breathable pre-washed cotton for daily wear, gifting & school packs. From ₹599.',
    primaryTo: '/?cat=kids#collection',
    primaryLabel: 'Explore Kids Collection',
    secondaryTo: '/looks?look=6',
    secondaryLabel: 'Junior Lookbook',
    mainImg: IMG_ASSETS.kidsTerracottaTee,
    accentImg: IMG_ASSETS.kidsCoolDudeTee,
  },
  {
    id: 'women',
    eyebrow: 'WOMEN · EVERYDAY DRAPE',
    titleTop: 'Effortless Silhouettes.',
    titleGold: 'Soft Wash & Co-Ords.',
    subtitle: 'Relaxed fits in XS–XL ready for single retail orders and boutique packs.',
    primaryTo: '/?cat=women#collection',
    primaryLabel: "Shop Women's Line",
    secondaryTo: '/looks?look=3',
    secondaryLabel: 'Style in 3D',
    mainImg: IMG_ASSETS.womenCharcoalTee,
    accentImg: IMG_ASSETS.womenCocoaCoordTee,
  },
  {
    id: 'custom',
    eyebrow: 'LIVE T-SHIRT STUDIO',
    titleTop: 'Your Brand, Live.',
    titleGold: 'Upload Art & Print Studio.',
    subtitle: 'Preview artwork on front & back in real time — from 1 piece to 500+ bulk drops.',
    primaryTo: '/custom',
    primaryLabel: 'Launch Custom Studio',
    secondaryTo: '#what-we-offer',
    secondaryLabel: 'Explore Bulk Tiers',
    mainImg: IMG_ASSETS.customDesignAcidWashTee,
    accentImg: IMG_ASSETS.charcoalAcidWashTee,
  },
  {
    id: 'bulk',
    eyebrow: 'TIRUPPUR MILL DIRECT · B2B',
    titleTop: 'Direct Factory Rates.',
    titleGold: 'Wholesale & Job Work.',
    subtitle: 'Tier pricing on 10–250+ pcs across 180–280 GSM cotton with pan-India dispatch.',
    primaryTo: '#what-we-offer',
    primaryLabel: 'Calculate Bulk Quote',
    secondaryTo: '#find-us',
    secondaryLabel: 'Tiruppur Desk',
    mainImg: IMG_ASSETS.relaxAcidWashTee,
    accentImg: IMG_ASSETS.fahhAcidWashTee,
  },
];

export default function SlideshowBanner({ compact = false, intervalMs = 5000 }) {
  const { navigate } = useRouter();
  const slides = DEFAULT_SLIDES;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const goNext = useCallback(() => {
    setActive((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    setPaused(false);
    if (startX === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? startX;
    const delta = endX - startX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  useEffect(() => {
    if (paused) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const id = setInterval(goNext, intervalMs);
    return () => clearInterval(id);
  }, [paused, goNext, intervalMs]);

  const handleAnchorOrLink = (to) => {
    if (!to.startsWith('#')) return null;
    return (e) => {
      e.preventDefault();
      const targetId = to.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate(`/about${to}`);
      }
    };
  };

  const renderCta = (to, label, className) => {
    if (to.startsWith('#')) {
      return (
        <a href={to} className={className} onClick={handleAnchorOrLink(to)}>
          {label}
        </a>
      );
    }
    return (
      <Link to={to} className={className}>
        {label}
      </Link>
    );
  };

  return (
    <section
      className={`ss-banner${compact ? ' ss-banner--compact' : ''}`}
      aria-roledescription="carousel"
      aria-label="Klikclothing highlights slideshow"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="ss-frame">
        <div
          className="ss-track"
          style={{ transform: `translate3d(-${active * 100}%, 0, 0)` }}
        >
          {slides.map((slide, idx) => {
            const isCurrent = idx === active;
            return (
              <div
                key={slide.id}
                className={`ss-slide${isCurrent ? ' is-current' : ''}`}
                aria-hidden={!isCurrent}
              >
                <div className="ss-slide__inner">
                  <div className="ss-slide__copy">
                    <span className="ss-eyebrow">{slide.eyebrow}</span>
                    <h2 className="ss-title">
                      <span className="ss-title__main">{slide.titleTop}</span>
                      <span className="ss-title__gold">{slide.titleGold}</span>
                    </h2>
                    <p className="ss-subtitle">{slide.subtitle}</p>
                    <div className="ss-actions">
                      {renderCta(slide.primaryTo, slide.primaryLabel, 'ss-btn ss-btn--primary')}
                      {renderCta(slide.secondaryTo, slide.secondaryLabel, 'ss-btn ss-btn--ghost')}
                    </div>
                  </div>

                  <div className="ss-slide__stage">
                    <div className="ss-stage-card">
                      <img
                        src={slide.mainImg}
                        alt={`${slide.titleTop} ${slide.titleGold}`}
                        className="ss-stage-card__main"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                      />
                      <img
                        src={slide.accentImg}
                        alt=""
                        aria-hidden="true"
                        className="ss-stage-card__side"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="ss-arrow ss-arrow--prev"
          onClick={goPrev}
          aria-label="Previous slide"
        >
          ‹
        </button>
        <button
          type="button"
          className="ss-arrow ss-arrow--next"
          onClick={goNext}
          aria-label="Next slide"
        >
          ›
        </button>

        {/* Minimal bottom pill & dots indicator (like reference banner) */}
        <div className="ss-dots" role="tablist" aria-label="Choose slide">
          {slides.map((slide, idx) => {
            const isActive = idx === active;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${idx + 1}: ${slide.titleTop}`}
                className={`ss-dot${isActive ? ' is-active' : ''}`}
                onClick={() => setActive(idx)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
