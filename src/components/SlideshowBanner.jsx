import { useCallback, useEffect, useState } from 'react';
import { Link, useRouter } from '../context/RouterContext';
import { IMG_ASSETS } from '../data/catalog';
import '../styles/slideshow.css';

const DEFAULT_SLIDES = [
  {
    id: 'men',
    tabNum: '01',
    tabShort: 'Men',
    eyebrow: 'MEN · 240 GSM ACID-WASH',
    title: 'Mineral-Dyed Oversized Tees',
    subtitle: 'Heavyweight combed Tiruppur cotton with vintage enzyme finishes. From ₹699.',
    primaryTo: '/?cat=men#collection',
    primaryLabel: "Shop Men's Drops",
    secondaryTo: '/looks?look=1',
    secondaryLabel: 'View in 3D',
    mainImg: IMG_ASSETS.rustMarbleAcidWashTee,
    accentImg: IMG_ASSETS.indigoAcidWashTee,
    badge: '240 GSM · Ready Stock',
  },
  {
    id: 'kids',
    tabNum: '02',
    tabShort: 'Kids',
    eyebrow: 'KIDS CAPSULE · AGES 4–14Y',
    title: 'Junior Streetwear & Play Drops',
    subtitle: 'Breathable pre-washed cotton for daily wear, gifting & school packs. From ₹599.',
    primaryTo: '/?cat=kids#collection',
    primaryLabel: 'Explore Kids Collection',
    secondaryTo: '/looks?look=6',
    secondaryLabel: 'Junior Look',
    mainImg: IMG_ASSETS.kidsTerracottaTee,
    accentImg: IMG_ASSETS.kidsCoolDudeTee,
    badge: '6 Junior Styles',
  },
  {
    id: 'women',
    tabNum: '03',
    tabShort: 'Women',
    eyebrow: 'WOMEN · EVERYDAY DRAPE',
    title: 'Soft Wash & Co-Ord Silhouettes',
    subtitle: 'Relaxed fits in XS–XL ready for single retail orders and boutiques.',
    primaryTo: '/?cat=women#collection',
    primaryLabel: "Shop Women's Line",
    secondaryTo: '/looks?look=3',
    secondaryLabel: 'Style in 3D',
    mainImg: IMG_ASSETS.womenCharcoalTee,
    accentImg: IMG_ASSETS.womenCocoaCoordTee,
    badge: 'XS – XL · Dispatch Ready',
  },
  {
    id: 'custom',
    tabNum: '04',
    tabShort: 'Custom',
    eyebrow: 'LIVE T-SHIRT STUDIO',
    title: 'Print Your Logo or Art Live',
    subtitle: 'Upload front or back artwork, resize & preview in real time for 1 to 500+ tees.',
    primaryTo: '/custom',
    primaryLabel: 'Launch Custom Studio',
    secondaryTo: '#what-we-offer',
    secondaryLabel: 'Explore Bulk Tiers',
    mainImg: IMG_ASSETS.customDesignAcidWashTee,
    accentImg: IMG_ASSETS.charcoalAcidWashTee,
    badge: 'No Minimum Order',
  },
  {
    id: 'bulk',
    tabNum: '05',
    tabShort: 'Bulk',
    eyebrow: 'TIRUPPUR MILL DIRECT · B2B',
    title: 'Wholesale Packs & Garment Job Work',
    subtitle: 'Factory pricing on 10–250+ pcs across 180–280 GSM cotton & pan-India courier.',
    primaryTo: '#what-we-offer',
    primaryLabel: 'Calculate Bulk Quote',
    secondaryTo: '#find-us',
    secondaryLabel: 'Tiruppur Desk',
    mainImg: IMG_ASSETS.relaxAcidWashTee,
    accentImg: IMG_ASSETS.fahhAcidWashTee,
    badge: 'Save up to 32%',
  },
];

export default function SlideshowBanner({ compact = false, intervalMs = 4800 }) {
  const { navigate } = useRouter();
  const slides = DEFAULT_SLIDES;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goNext = useCallback(() => {
    setActive((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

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
    >
      <div className="ss-frame">
        {/* Track */}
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
                    <div className="ss-slide__top-meta">
                      <span className="ss-eyebrow">{slide.eyebrow}</span>
                      <span className="ss-pill-badge">{slide.badge}</span>
                    </div>
                    <h2 className="ss-title">{slide.title}</h2>
                    <p className="ss-subtitle">{slide.subtitle}</p>
                    <div className="ss-actions">
                      {renderCta(slide.primaryTo, `${slide.primaryLabel} →`, 'ss-btn ss-btn--primary')}
                      {renderCta(slide.secondaryTo, slide.secondaryLabel, 'ss-btn ss-btn--ghost')}
                    </div>
                  </div>

                  <div className="ss-slide__stage">
                    <div className="ss-stage-card">
                      <img
                        src={slide.mainImg}
                        alt={slide.title}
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

        {/* Left / Right arrows */}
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

        {/* Bottom bar: numbered slide tabs + dot progress */}
        <div className="ss-controls" role="tablist" aria-label="Choose slide">
          {slides.map((slide, idx) => {
            const isActive = idx === active;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`ss-tab${isActive ? ' is-active' : ''}`}
                onClick={() => setActive(idx)}
              >
                <span><em className="ss-tab__num">{slide.tabNum}</em> {slide.tabShort}</span>
                {isActive && (
                  <i
                    key={`${active}-${paused}`}
                    className={`ss-tab__bar${paused ? ' is-paused' : ''}`}
                    style={{ animationDuration: `${intervalMs}ms` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
