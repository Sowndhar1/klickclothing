import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import { useBag } from '../context/BagContext';
import { IMG_ASSETS, INR } from '../data/catalog';
import Footer from '../components/Footer';
import '../styles/about.css';

const SHOWCASE_SLIDES = [
  {
    key: 'men',
    kicker: 'MEN · 240 GSM OVERSIZED',
    title: 'Rust Marble Acid-Wash Tee',
    note: 'Heavyweight combed Tiruppur cotton with mineral dye finish.',
    image: IMG_ASSETS.rustMarbleAcidWashTee,
    to: '/?cat=men#collection',
  },
  {
    key: 'women',
    kicker: 'WOMEN · EVERYDAY DRAPE',
    title: 'Sage MM XXIV Wash Tee',
    note: 'Soft sage vintage wash built for retail single orders & boutique wholesale.',
    image: IMG_ASSETS.womenSageMmTee,
    to: '/?cat=women#collection',
  },
  {
    key: 'kids',
    kicker: 'KIDS · AGES 4–14 YEARS',
    title: 'Junior Terracotta Wash Dusk Tee',
    note: 'Breathable pre-washed junior streetwear built tough for daily play.',
    image: IMG_ASSETS.kidsTerracottaTee,
    to: '/?cat=kids#collection',
  },
  {
    key: 'custom',
    kicker: 'CUSTOM · LIVE TEE STUDIO',
    title: 'Your Logo, Artwork & Bulk Drop',
    note: 'Upload art on front or back in 3D/2D studio preview for 1 to 500+ units.',
    image: IMG_ASSETS.customDesignAcidWashTee,
    to: '/custom',
  },
];

const QTY_TIERS = [
  { id: '10-24', label: '10–24 pcs', note: 'Starter Drop', discountPct: 8 },
  { id: '25-49', label: '25–49 pcs', note: 'Retail Pack', discountPct: 14 },
  { id: '50-99', label: '50–99 pcs', note: 'Wholesale Tier', discountPct: 20 },
  { id: '100-249', label: '100–249 pcs', note: 'Distributor Batch', discountPct: 26 },
  { id: '250+', label: '250+ pcs', note: 'Factory Contract', discountPct: 32 },
];

const GSM_OPTIONS = ['180 GSM Bio-Wash', '220 GSM Single Jersey', '240 GSM Oversized', '280 GSM Heavy Fleece'];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Share Your Brief',
    desc: 'Pick category (Men, Women, Kids or Custom), artwork file, GSM and target quantities.',
  },
  {
    step: '02',
    title: 'Knit, Cut & Wash',
    desc: 'Pattern cutting in Tiruppur followed by mineral acid-wash or enzyme bio-wash baths.',
  },
  {
    step: '03',
    title: 'Print Cure & QC',
    desc: 'High-opacity screen, DTF, or puff cure checked for stitch tolerance and wash fastness.',
  },
  {
    step: '04',
    title: 'Packed & Dispatched',
    desc: 'Size-tagged poly packing and pan-India courier or transport dispatch from Tiruppur.',
  },
];

const TICKER_ITEMS = [
  'TIRUPPUR KNITWEAR',
  '240 GSM MINERAL WASH',
  'MEN · WOMEN · KIDS',
  'CUSTOM TEE STUDIO',
  'WHOLESALE & JOB WORK',
  'DIRECT RETAIL SHOP',
];

const STORY_TABS = [
  {
    id: 'origin',
    label: 'Tiruppur Roots',
    heading: 'Knit, dyed, and finished under one textile roof.',
    copy: 'Every Klikclothing garment begins on Tiruppur circular knitting machines — giving both single retail shoppers and bulk resellers direct access to mill-fresh fabric and consistent stitch specs.',
  },
  {
    id: 'fabrics',
    label: 'Wash & GSM',
    heading: '180 to 280 GSM calibrated for Indian weather & heavy drape.',
    copy: 'From breathable 180 GSM junior kids tees to structured 240 GSM drop-shoulder adult blocks, our potassium spray and enzyme washes lock in vintage character without shrinking.',
  },
  {
    id: 'supply',
    label: 'Single to 500+',
    heading: 'Zero friction whether ordering 1 piece or 500 bulk packs.',
    copy: 'Individuals shop straight from ready inventory in Bag, creators launch bespoke prints in the T-Shirt Studio, and businesses lock factory pricing through direct WhatsApp quotes.',
  },
];

export default function AboutPage() {
  const { site } = useSite();
  const { add, showToast, openBag } = useBag();
  const ab = site.about;
  const brandName = site.brand.wordmark || 'Klikclothing';
  const catalogItems = site.catalog?.items || [];

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);
  const [activeStoryTab, setActiveStoryTab] = useState('origin');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedKidsSizes, setSelectedKidsSizes] = useState({});
  const [addedIds, setAddedIds] = useState({});
  const [qtyTier, setQtyTier] = useState(QTY_TIERS[2].id);
  const [gsmSpec, setGsmSpec] = useState(GSM_OPTIONS[2]);
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [storyStep, setStoryStep] = useState(0);
  const [workflowActive, setWorkflowActive] = useState(0);

  const pageRef = useRef(null);
  const ribbonRef = useRef(null);
  const heroArchRef = useRef(null);
  const factColBRef = useRef(null);
  const progressBarRef = useRef(null);

  useEffect(() => {
    document.title = `About Us — ${brandName}`;
  }, [brandName]);

  // Intersection reveal + continuous lightweight rAF scroll choreography
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = [...document.querySelectorAll('.ab-page [data-reveal]')];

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
      { threshold: 0.06, rootMargin: '0px 0px -30px 0px' }
    );

    els.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-in');
      } else {
        el.style.transitionDelay = `${Math.min((idx % 5) * 65, 260)}ms`;
        io.observe(el);
      }
    });

    const safety = setTimeout(() => {
      els.forEach((el) => el.classList.add('is-in'));
    }, 650);

    let rafId = 0;
    const updateScrollMotion = () => {
      rafId = 0;
      const scrollY = window.scrollY || 0;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, scrollY / docHeight));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (ribbonRef.current) {
        const shift = -(scrollY * 0.14) % 480;
        ribbonRef.current.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
      }
      if (heroArchRef.current && window.innerWidth >= 900) {
        const archLift = Math.min(28, scrollY * 0.055);
        heroArchRef.current.style.transform = `translate3d(0, ${archLift.toFixed(1)}px, 0)`;
      }
      if (factColBRef.current && window.innerWidth >= 900) {
        const rect = factColBRef.current.getBoundingClientRect();
        const centerOffset = (rect.top - window.innerHeight * 0.5) * 0.045;
        const clamped = Math.max(-18, Math.min(18, centerOffset));
        factColBRef.current.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollMotion);
      }
    };

    updateScrollMotion();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      io.disconnect();
      clearTimeout(safety);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Gentle auto-rotation across Men / Women / Kids / Custom showcase in hero arch
  useEffect(() => {
    const id = setInterval(() => {
      setActiveSlide((s) => (s + 1) % SHOWCASE_SLIDES.length);
    }, 5200);
    return () => clearInterval(id);
  }, []);

  const currentSlide = SHOWCASE_SLIDES[activeSlide] || SHOWCASE_SLIDES[0];

  const menProducts = useMemo(
    () => catalogItems.filter((it) => it.category === 'men'),
    [catalogItems]
  );
  const womenProducts = useMemo(
    () => catalogItems.filter((it) => it.category === 'women'),
    [catalogItems]
  );
  const kidsProducts = useMemo(
    () => catalogItems.filter((it) => it.category === 'kids'),
    [catalogItems]
  );
  const customProducts = useMemo(
    () => catalogItems.filter((it) => it.category === 'custom'),
    [catalogItems]
  );

  // Dynamic functional service definitions mapped cleanly by offering index
  const offerConfigs = useMemo(() => {
    const firstMen = menProducts[0];
    const firstWomen = womenProducts[0];
    const firstKids = kidsProducts[0];
    return [
      {
        mode: 'catalog',
        categoryLabel: 'Men’s Acid-Wash Line',
        thumb: firstMen?.image || IMG_ASSETS.rustMarbleAcidWashTee,
        products: menProducts.slice(0, 4),
        primaryLink: '/?cat=men#collection',
        primaryLabel: `Browse All Men’s (${menProducts.length})`,
        secondaryLink: '/looks',
        secondaryLabel: 'Open Looks Studio',
        highlights: ['240 GSM Combed Cotton', 'Drop-Shoulder Fit', 'Single or Carton Packs'],
      },
      {
        mode: 'catalog',
        categoryLabel: 'Women’s Apparel Line',
        thumb: firstWomen?.image || IMG_ASSETS.womenSageMmTee,
        products: womenProducts.slice(0, 4),
        primaryLink: '/?cat=women#collection',
        primaryLabel: `Browse All Women’s (${womenProducts.length})`,
        secondaryLink: '/looks',
        secondaryLabel: 'Style in Looks',
        highlights: ['Acid-Wash & Co-Ord Cuts', 'XS to XL Ready Stock', 'Retail & Boutique Supply'],
      },
      {
        mode: 'catalog',
        categoryLabel: 'Kids’ Junior Streetwear',
        thumb: firstKids?.image || IMG_ASSETS.kidsTerracottaTee,
        products: kidsProducts.slice(0, 4),
        primaryLink: '/?cat=kids#collection',
        primaryLabel: `Browse All Kids’ (${kidsProducts.length})`,
        secondaryLink: '/looks?look=6',
        secondaryLabel: 'Preview Junior Look',
        highlights: ['Ages 4–14Y Combed Cotton', 'Soft Enzyme & Acid Wash', 'School & Retail Drops'],
      },
      {
        mode: 'custom',
        categoryLabel: 'Custom T-Shirt Print Studio',
        thumb: IMG_ASSETS.customDesignAcidWashTee,
        products: customProducts,
        primaryLink: '/custom',
        primaryLabel: 'Open Custom T-Shirt Studio',
        secondaryLink: '/?cat=custom#collection',
        secondaryLabel: 'View Custom Blanks',
        highlights: ['Live Upload Front & Back', 'Scale & Drag Artwork', 'No Minimum for Singles'],
      },
      {
        mode: 'quote',
        categoryLabel: 'Wholesale & Bulk Supply',
        thumb: IMG_ASSETS.indigoAcidWashTee,
        products: menProducts.slice(0, 2),
        primaryLink: '/?cat=all#collection',
        primaryLabel: 'View Full Stock Sheet',
        secondaryLink: '#work-with-us',
        secondaryLabel: 'Jump to Enquiry Desk',
        highlights: ['Factory-Direct Tiruppur Rates', 'Size Ratio Mix Allowed', 'Pan-India Dispatch'],
        defaultUnitPrice: 699,
      },
      {
        mode: 'quote',
        categoryLabel: 'Job Work & Direct Retail',
        thumb: IMG_ASSETS.kidsBoysAcidTee,
        products: [...menProducts.slice(0, 1), ...womenProducts.slice(0, 1), ...kidsProducts.slice(0, 1)],
        primaryLink: '/#collection',
        primaryLabel: 'Shop All Ready Drops',
        secondaryLink: '/custom',
        secondaryLabel: 'Start Custom Brief',
        highlights: ['CMT & Full-Package Job Work', 'Men, Women & Kids Stock', 'Fast Turnaround Quotes'],
        defaultUnitPrice: 649,
      },
    ];
  }, [menProducts, womenProducts, kidsProducts, customProducts]);

  const offers = ab.offerings || [];
  const safeOfferIdx = Math.min(activeOfferIdx, Math.max(0, offers.length - 1));
  const currentOffer = offers[safeOfferIdx] || offers[0];
  const currentOfferConfig = offerConfigs[safeOfferIdx] || offerConfigs[0];

  const activeTier = QTY_TIERS.find((t) => t.id === qtyTier) || QTY_TIERS[2];
  const baseUnitPrice = currentOfferConfig?.defaultUnitPrice || 699;
  const discountedUnitPrice = Math.round(baseUnitPrice * (1 - activeTier.discountPct / 100));

  const primaryPhone = site.brand.phones?.[0] || '+91 86674 88669';
  const waNumber = primaryPhone.replace(/\D/g, '');
  const waMessage = encodeURIComponent(
    `Hello ${brandName}! I would like to enquire about ${currentOffer?.title || 'Clothing & Bulk Supply'} — Quantity: ${activeTier.label}, Fabric: ${gsmSpec}.${enquiryNotes.trim() ? ` Notes: ${enquiryNotes.trim()}` : ''}`
  );
  const waHref = `https://wa.me/${waNumber.startsWith('91') ? waNumber : `91${waNumber}`}?text=${waMessage}`;

  const handleQuickAddOfferProduct = (product, sizeStore = selectedSizes, setSizeStore = setSelectedSizes) => {
    const chosenVariantId = sizeStore[product.id] ?? product.variants?.[0]?.id;
    const chosenSizeIdx = Math.max(
      0,
      product.variants?.findIndex((v) => v.id === chosenVariantId) ?? 0
    );
    const chosenSize = product.sizes?.[chosenSizeIdx] || product.sizes?.[0] || 'M';
    if (!chosenVariantId) {
      showToast('Select an available size first.');
      return;
    }
    try {
      add([{ id: Number(chosenVariantId), quantity: 1 }]);
      setAddedIds((prev) => ({ ...prev, [product.id]: chosenSize }));
      showToast(`Added ${product.name} (${chosenSize}) to Bag`);
      setTimeout(() => {
        setAddedIds((prev) => {
          const next = { ...prev };
          delete next[product.id];
          return next;
        });
      }, 1700);
    } catch (err) {
      showToast(err?.message || 'Unable to add item to bag.');
    }
  };

  const handleSelectSize = (prodId, variantId, setter) => {
    setter((prev) => ({ ...prev, [prodId]: Number(variantId) }));
  };

  const scrollToEnquiry = (e, prefillTopic) => {
    e?.preventDefault();
    if (prefillTopic) {
      setEnquiryNotes((prev) => (prev ? prev : `Requirement: ${prefillTopic}`));
    }
    document.getElementById('work-with-us')?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeStory = STORY_TABS.find((t) => t.id === activeStoryTab) || STORY_TABS[0];

  return (
    <div className="ab-page" ref={pageRef}>
      {/* Hairline scroll indicator across top viewport */}
      <div className="ab-scroll-track" aria-hidden="true">
        <div className="ab-scroll-track__fill" ref={progressBarRef} />
      </div>

      {/* 1. Asymmetric Sculptural Editorial Hero */}
      <section className="ab-hero" aria-labelledby="ab-title">
        <div className="ab-hero__inner">
          <div className="ab-hero__copy" data-reveal>
            <div className="ab-eyebrow-pill">
              <span className="ab-dot" aria-hidden="true" />
              <span>{ab.kicker}</span>
            </div>
            <h1 className="ab-title" id="ab-title">
              {ab.title}
            </h1>
            <p className="ab-lead">{ab.lead}</p>

            <div className="ab-hero__actions">
              <Link className="ab-btn ab-btn--primary" to="/?cat=all#collection">
                <span>Explore Collection</span>
                <svg width="20" height="12" viewBox="0 0 26 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 7h24M19 1l6 6-6 6" />
                </svg>
              </Link>
              <Link className="ab-btn ab-btn--soft" to="/custom">
                Custom T-Shirt Studio
              </Link>
              <a
                className="ab-btn ab-btn--link"
                href="#kids-spotlight"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('kids-spotlight')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Kids Drop ↓
              </a>
            </div>

            <div className="ab-pill-cloud" aria-label="Core capabilities">
              {(ab.pills || []).map((pill) => (
                <span key={pill} className="ab-pill-chip">
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* Roman Arch Showcase Stage (zero sharp rectangle!) */}
          <div className="ab-hero__visual" data-reveal>
            <div className="ab-arch-stage" ref={heroArchRef}>
              <div className="ab-arch-stage__ring" aria-hidden="true" />
              <Link to={currentSlide.to} className="ab-arch-stage__media" aria-label={`View ${currentSlide.title}`}>
                <img key={currentSlide.key} src={currentSlide.image} alt={currentSlide.title} />
              </Link>
              <div className="ab-arch-stage__badge">
                <span className="ab-kicker">{currentSlide.kicker}</span>
                <strong>{currentSlide.title}</strong>
                <span>{currentSlide.note}</span>
              </div>
            </div>

            <div className="ab-slide-pills" role="tablist" aria-label="Select studio showcase">
              {SHOWCASE_SLIDES.map((s, idx) => (
                <button
                  key={s.key}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeSlide}
                  className={`ab-slide-pill${idx === activeSlide ? ' is-active' : ''}`}
                  onClick={() => setActiveSlide(idx)}
                >
                  {s.key.charAt(0).toUpperCase() + s.key.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1B. Kinetic Marquee + Scroll-Synced Statement Band */}
      <div className="ab-kinetic-band" aria-hidden="true">
        <div className="ab-marquee">
          <div className="ab-marquee__track">
            {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((txt, idx) => (
              <span key={idx} className="ab-marquee__item">
                <span className="ab-marquee__dot" />
                {txt}
              </span>
            ))}
          </div>
        </div>
        <div className="ab-scroll-ribbon">
          <div className="ab-scroll-ribbon__track" ref={ribbonRef}>
            <span>MEN · WOMEN · KIDS · CUSTOM STUDIO · TIRUPPUR MILL DIRECT · MEN · WOMEN · KIDS · CUSTOM STUDIO · TIRUPPUR MILL DIRECT · </span>
          </div>
        </div>
      </div>

      {/* 2. Who We Are — Organic Pebble & Pill Mosaic (NOT flat 2x2 rectangles) */}
      <section className="ab-section" aria-labelledby="who-title">
        <div className="ab-story-layout">
          <div className="ab-story-editorial" data-reveal>
            <span className="ab-kicker">{ab.whoKicker}</span>
            <h2 className="ab-heading" id="who-title">
              {ab.whoTitle}
            </h2>
            <p className="ab-body-lead">{ab.whoCopy}</p>

            {/* Interactive Story Switcher Pills */}
            <div className="ab-story-switcher">
              <div className="ab-story-tabs" role="tablist" aria-label="Tiruppur studio highlights">
                {STORY_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeStoryTab === tab.id}
                    className={`ab-story-tab${activeStoryTab === tab.id ? ' is-active' : ''}`}
                    onClick={() => setActiveStoryTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="ab-story-pane" key={activeStory.id}>
                <h3>{activeStory.heading}</h3>
                <p>{activeStory.copy}</p>
              </div>
            </div>
          </div>

          <div className="ab-organic-mosaic">
            <div className="ab-mosaic-col">
              <div className="ab-pebble ab-pebble--pill" data-reveal>
                <span className="ab-pebble__label">{ab.whoFacts?.[0]?.label || 'Base'}</span>
                <strong className="ab-pebble__val">{ab.whoFacts?.[0]?.value || 'Tiruppur, Tamil Nadu'}</strong>
              </div>
              <div className="ab-pebble ab-pebble--arch" data-reveal>
                <span className="ab-pebble__label">{ab.whoFacts?.[2]?.label || 'Customisation'}</span>
                <strong className="ab-pebble__val">{ab.whoFacts?.[2]?.value || 'Artwork, Logos & Job Work'}</strong>
              </div>
            </div>
            <div className="ab-mosaic-col ab-mosaic-col--offset" ref={factColBRef}>
              <div className="ab-pebble ab-pebble--leaf" data-reveal>
                <span className="ab-pebble__label">{ab.whoFacts?.[1]?.label || 'Buyers'}</span>
                <strong className="ab-pebble__val">{ab.whoFacts?.[1]?.value || 'Retail, Resellers & B2B'}</strong>
              </div>
              <div className="ab-pebble ab-pebble--accent" data-reveal>
                <span className="ab-pebble__label">{ab.whoFacts?.[3]?.label || 'Direct Line'}</span>
                <strong className="ab-pebble__val">{ab.whoFacts?.[3]?.value || primaryPhone}</strong>
                <span className="ab-pebble__sub">Factory & Retail Desk</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Kids Collection Spotlight Band */}
      <section className="ab-kids-band" id="kids-spotlight" aria-labelledby="kids-spotlight-title">
        <div className="ab-kids-shell">
          <div className="ab-kids-header" data-reveal>
            <div>
              <span className="ab-kicker">JUNIOR CAPSULE · AGES 4 TO 14 YEARS</span>
              <h2 className="ab-heading" id="kids-spotlight-title">
                Kids Acid-Wash &amp; Play Drops
              </h2>
              <p className="ab-body-sub">
                Soft enzyme-treated Tiruppur cotton built for movement — available for single retail purchases, sibling gifting, and school or boutique bulk packs.
              </p>
            </div>
            <Link className="ab-btn ab-btn--primary" to="/?cat=kids#collection">
              Explore All Kids ({kidsProducts.length}) →
            </Link>
          </div>

          <div className="ab-kids-rail">
            {kidsProducts.map((kid, idx) => {
              const currentVar = selectedKidsSizes[kid.id] ?? kid.variants?.[0]?.id;
              const isAdded = addedIds[kid.id];
              return (
                <article
                  key={kid.id}
                  className={`ab-kid-oval${idx % 2 === 1 ? ' is-staggered' : ''}`}
                  data-reveal
                >
                  <div className="ab-kid-oval__media">
                    {kid.tag && <span className="ab-kid-oval__tag">{kid.tag}</span>}
                    <img src={kid.image} alt={kid.name} loading="lazy" />
                  </div>
                  <div className="ab-kid-oval__body">
                    <div className="ab-kid-oval__top">
                      <h3>{kid.name}</h3>
                      <span>{INR.format(kid.price)}</span>
                    </div>
                    <div className="ab-kid-oval__sizes" role="group" aria-label={`Age size for ${kid.name}`}>
                      {(kid.sizes || []).slice(0, 4).map((sz, sIdx) => {
                        const v = kid.variants?.[sIdx];
                        if (!v) return null;
                        const active = Number(currentVar) === Number(v.id);
                        return (
                          <button
                            key={v.id}
                            type="button"
                            className={`ab-age-chip${active ? ' is-active' : ''}`}
                            aria-pressed={active}
                            onClick={() => handleSelectSize(kid.id, v.id, setSelectedKidsSizes)}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className={`ab-kid-oval__add${isAdded ? ' is-added' : ''}`}
                      onClick={() => handleQuickAddOfferProduct(kid, selectedKidsSizes, setSelectedKidsSizes)}
                    >
                      {isAdded ? `✓ Added (${isAdded})` : '+ Add to Bag'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Functional What We Offer — Sculpted Pill Cards + Interactive Workbench */}
      <section className="ab-section" id="what-we-offer" aria-labelledby="offer-title">
        <div className="ab-sec-head" data-reveal>
          <div>
            <span className="ab-kicker">02 · INTERACTIVE CAPABILITIES</span>
            <h2 className="ab-heading" id="offer-title">
              What We Offer
            </h2>
          </div>
          <p className="ab-sec-note">
            Select any stream below to browse ready Men, Women &amp; Kids pieces, add to Bag, open the Custom T-Shirt Studio, or calculate bulk Tiruppur rates.
          </p>
        </div>

        {/* Organic Rounded Selector Strip */}
        <div className="ab-offer-capsules" role="tablist" aria-label="Klikclothing services">
          {offers.map((item, idx) => {
            const cfg = offerConfigs[idx] || offerConfigs[0];
            const isSelected = safeOfferIdx === idx;
            return (
              <button
                key={item.code}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`ab-offer-pill${isSelected ? ' is-active' : ''}`}
                onClick={() => setActiveOfferIdx(idx)}
                data-reveal
              >
                <div className="ab-offer-pill__avatar">
                  <img src={cfg.thumb} alt="" aria-hidden="true" loading="lazy" />
                </div>
                <div className="ab-offer-pill__copy">
                  <div className="ab-offer-pill__meta">
                    <span>{item.code}</span>
                    <em>{item.tag}</em>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Service Workbench */}
        {currentOffer && currentOfferConfig && (
          <div className="ab-workbench" role="tabpanel" aria-label={`${currentOffer.title} workspace`} data-reveal>
            <div className="ab-workbench__head">
              <div className="ab-workbench__summary">
                <div className="ab-workbench__badges">
                  <span className="ab-kicker">{currentOffer.code} · {currentOffer.tag}</span>
                  <span className="ab-workbench__chip">{currentOfferConfig.categoryLabel}</span>
                </div>
                <h3 className="ab-workbench__title">{currentOffer.title}</h3>
                <p className="ab-workbench__desc">{currentOffer.desc}</p>
                <ul className="ab-workbench__points">
                  {currentOfferConfig.highlights.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="ab-workbench__ctas">
                <Link className="ab-btn ab-btn--primary" to={currentOfferConfig.primaryLink}>
                  {currentOfferConfig.primaryLabel} →
                </Link>
                {currentOfferConfig.secondaryLink.startsWith('#') ? (
                  <a
                    className="ab-btn ab-btn--soft"
                    href={currentOfferConfig.secondaryLink}
                    onClick={(e) => scrollToEnquiry(e, currentOffer.title)}
                  >
                    {currentOfferConfig.secondaryLabel}
                  </a>
                ) : (
                  <Link className="ab-btn ab-btn--soft" to={currentOfferConfig.secondaryLink}>
                    {currentOfferConfig.secondaryLabel}
                  </Link>
                )}
              </div>
            </div>

            {currentOfferConfig.mode === 'catalog' && (
              <div className="ab-wb-shelf">
                <div className="ab-wb-shelf__top">
                  <span className="ab-kicker">READY STOCK · INSTANT ADD TO BAG</span>
                  <button type="button" className="ab-wb-bag-btn" onClick={openBag}>
                    Open Bag →
                  </button>
                </div>
                <div className="ab-wb-grid">
                  {currentOfferConfig.products.map((prod) => {
                    const currentVar = selectedSizes[prod.id] ?? prod.variants?.[0]?.id;
                    const addedSize = addedIds[prod.id];
                    return (
                      <article key={prod.id} className="ab-wb-item">
                        <div className="ab-wb-item__media">
                          <img src={prod.image} alt={prod.name} loading="lazy" />
                        </div>
                        <div className="ab-wb-item__info">
                          <h4>{prod.name}</h4>
                          <span className="ab-wb-item__price">{INR.format(prod.price)}</span>
                          <div className="ab-wb-item__controls">
                            <select
                              aria-label={`Select size for ${prod.name}`}
                              value={currentVar || ''}
                              onChange={(e) => handleSelectSize(prod.id, e.target.value, setSelectedSizes)}
                            >
                              {(prod.sizes || []).map((sz, sIdx) => {
                                const v = prod.variants?.[sIdx];
                                return v ? (
                                  <option key={v.id} value={v.id}>
                                    {sz}
                                  </option>
                                ) : null;
                              })}
                            </select>
                            <button
                              type="button"
                              className={`ab-wb-item__add${addedSize ? ' is-added' : ''}`}
                              onClick={() => handleQuickAddOfferProduct(prod)}
                            >
                              {addedSize ? `✓ (${addedSize})` : '+ Bag'}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {currentOfferConfig.mode === 'custom' && (
              <div className="ab-wb-custom">
                <div className="ab-wb-custom__preview">
                  <div className="ab-wb-custom__arch">
                    <img src={IMG_ASSETS.customDesignAcidWashTee} alt="Custom print T-shirt preview" />
                  </div>
                  <div>
                    <span className="ab-kicker">INTERACTIVE CUSTOM TEE DESIGNER</span>
                    <h4>Upload logo or artwork on Live 240 GSM &amp; Kids blanks</h4>
                    <p>
                      Drag, resize, rotate, and switch garment colours in real time — then checkout single prints directly or dispatch your print brief in bulk.
                    </p>
                    <div className="ab-wb-custom__btns">
                      <Link className="ab-btn ab-btn--primary" to="/custom">
                        Launch Custom Studio →
                      </Link>
                      {customProducts[0] && (
                        <button
                          type="button"
                          className="ab-btn ab-btn--soft"
                          onClick={() => handleQuickAddOfferProduct(customProducts[0])}
                        >
                          Quick Add Custom Blank ({INR.format(customProducts[0].price)})
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentOfferConfig.mode === 'quote' && (
              <div className="ab-wb-quote">
                <div className="ab-wb-quote__grid">
                  <div>
                    <span className="ab-kicker">1 · VOLUME TIER ESTIMATOR</span>
                    <div className="ab-tier-row">
                      {QTY_TIERS.map((tier) => (
                        <button
                          key={tier.id}
                          type="button"
                          className={`ab-tier-btn${qtyTier === tier.id ? ' is-active' : ''}`}
                          onClick={() => setQtyTier(tier.id)}
                        >
                          <strong>{tier.label}</strong>
                          <span>-{tier.discountPct}%</span>
                        </button>
                      ))}
                    </div>

                    <span className="ab-kicker" style={{ marginTop: 18 }}>2 · FABRIC WEIGHT &amp; FINISH</span>
                    <div className="ab-gsm-row">
                      {GSM_OPTIONS.map((g) => (
                        <button
                          key={g}
                          type="button"
                          className={`ab-gsm-pill${gsmSpec === g ? ' is-active' : ''}`}
                          onClick={() => setGsmSpec(g)}
                        >
                          {g}
                        </button>
                      ))}
                    </div>

                    <label className="ab-wb-notes">
                      <span>Order Notes (Men / Women / Kids Mix, Print Colours)</span>
                      <input
                        type="text"
                        value={enquiryNotes}
                        onChange={(e) => setEnquiryNotes(e.target.value)}
                        placeholder="e.g. 30 Kids acid tees + 40 Men 240 GSM chest print"
                      />
                    </label>
                  </div>

                  <div className="ab-wb-quote__card">
                    <span className="ab-kicker">INDICATIVE FACTORY QUOTE</span>
                    <div className="ab-wb-quote__price">
                      <strong>{INR.format(discountedUnitPrice)}</strong>
                      <span>/ piece est. ({activeTier.note})</span>
                    </div>
                    <p>
                      Configured: <b>{activeTier.label}</b> · <b>{gsmSpec}</b>
                    </p>
                    <a
                      className="ab-btn ab-btn--primary"
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      Send Quote via WhatsApp →
                    </a>
                    <div className="ab-wb-quote__mini">
                      <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`}>Call {primaryPhone}</a>
                      <a href={`mailto:hello@klikclothing.in?subject=${encodeURIComponent(currentOffer.title)}`}>
                        Email Spec
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. What Matters to Us — Asymmetric Overlapping Pillar Accordion & Purpose Card */}
      <section className="ab-section ab-section--tint" aria-labelledby="values-title">
        <div className="ab-values-layout">
          <div className="ab-values-purpose" data-reveal>
            <div className="ab-purpose-card">
              <span className="ab-kicker">MISSION &amp; VISION · TIRUPPUR</span>
              <h2 className="ab-heading" id="values-title">
                What Matters to Us
              </h2>

              <div className="ab-purpose-block">
                <span className="ab-purpose-badge">01 · Mission</span>
                <p>{ab.mission}</p>
              </div>
              <div className="ab-purpose-block">
                <span className="ab-purpose-badge">02 · Vision</span>
                <p>{ab.vision}</p>
              </div>
            </div>
          </div>

          <div className="ab-values-stack">
            {(ab.values || []).map((val, idx) => {
              const isOpen = storyStep === idx;
              return (
                <button
                  key={val.code}
                  type="button"
                  className={`ab-val-pill${isOpen ? ' is-open' : ''}${idx % 2 === 1 ? ' is-indented' : ''}`}
                  onClick={() => setStoryStep(idx)}
                  aria-expanded={isOpen}
                  data-reveal
                >
                  <div className="ab-val-pill__num">{String(idx + 1).padStart(2, '0')}</div>
                  <div className="ab-val-pill__body">
                    <span className="ab-kicker">{val.code}</span>
                    <h3>{val.title}</h3>
                    <p>{val.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Curved Pipeline Progress + Direct Wholesale Desk */}
      <section className="ab-workflow" id="work-with-us" aria-labelledby="work-title">
        <div className="ab-workflow__shell">
          <div className="ab-sec-head" data-reveal>
            <div>
              <span className="ab-kicker">04 · PRODUCTION PIPELINE</span>
              <h2 className="ab-heading" id="work-title">
                {ab.workTitle}
              </h2>
            </div>
            <p className="ab-sec-note">{ab.workSub}</p>
          </div>

          {/* 4-Step Connected Pipeline Track */}
          <div className="ab-pipeline" data-reveal>
            <div className="ab-pipeline__bar" aria-hidden="true">
              <div
                className="ab-pipeline__fill"
                style={{ width: `${((workflowActive + 1) / WORKFLOW_STEPS.length) * 100}%` }}
              />
            </div>
            <div className="ab-pipeline__nodes">
              {WORKFLOW_STEPS.map((st, idx) => (
                <button
                  key={st.step}
                  type="button"
                  className={`ab-pipe-node${workflowActive === idx ? ' is-active' : ''}${idx <= workflowActive ? ' is-passed' : ''}`}
                  onClick={() => setWorkflowActive(idx)}
                >
                  <span className="ab-pipe-node__circle">{st.step}</span>
                  <strong>{st.title}</strong>
                  <p>{st.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="ab-action-capsule" data-reveal>
            <div>
              <span className="ab-kicker">READY TO START?</span>
              <h3>Order ready retail stock, design a custom drop, or message Tiruppur dispatch.</h3>
            </div>
            <div className="ab-action-capsule__btns">
              <Link className="ab-btn ab-btn--primary" to="/?cat=all#collection">
                Shop Collection →
              </Link>
              <Link className="ab-btn ab-btn--soft" to="/custom">
                Custom T-Shirt Studio
              </Link>
              <a className="ab-btn ab-btn--soft" href={waHref} target="_blank" rel="noreferrer">
                WhatsApp Quote
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Find Us — Curved Atelier Strip */}
      <section className="ab-find-wrap" id="find-us" aria-labelledby="find-title">
        <div className="ab-find-capsule" data-reveal>
          <div className="ab-find__intro">
            <span className="ab-kicker">{ab.findKicker}</span>
            <h2 className="ab-heading" id="find-title">
              {ab.findTitle}
            </h2>
            <p className="ab-find__hours">{ab.findHours}</p>
            <div className="ab-find__phones">
              {(ab.findPhones || []).map((p) => (
                <a key={p} className="ab-phone-pill" href={`tel:${p.replace(/\s+/g, '')}`}>
                  {p}
                </a>
              ))}
            </div>
          </div>
          <div className="ab-find__list">
            {(ab.findLocations || []).map((loc, i) => (
              <div key={loc.name} className="ab-loc-bubble">
                <div className="ab-loc__num">{String(i + 1).padStart(2, '0')}</div>
                <div className="ab-loc__body">
                  <h3>{loc.name}</h3>
                  <p>{loc.address}</p>
                  <span>{loc.hours}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
