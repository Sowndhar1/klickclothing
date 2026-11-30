import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import { useBag } from '../context/BagContext';
import { IMG_ASSETS, INR } from '../data/catalog';
import Footer from '../components/Footer';
import '../styles/about.css';

/* ─── Static constants ─────────────────────────────────────── */
const QTY_TIERS = [
  { id: '10-24',   label: '10–24 pcs',   note: 'Starter Drop',      discountPct: 8  },
  { id: '25-49',   label: '25–49 pcs',   note: 'Retail Pack',       discountPct: 14 },
  { id: '50-99',   label: '50–99 pcs',   note: 'Wholesale Tier',    discountPct: 20 },
  { id: '100-249', label: '100–249 pcs', note: 'Distributor Batch', discountPct: 26 },
  { id: '250+',    label: '250+ pcs',    note: 'Factory Contract',  discountPct: 32 },
];

const GSM_OPTIONS = [
  '180 GSM Bio-Wash',
  '220 GSM Single Jersey',
  '240 GSM Oversized',
  '280 GSM Heavy Fleece',
];

const WORKFLOW_STEPS = [
  { step: '01', title: 'Share Your Brief',   desc: 'Pick category, artwork, GSM and target quantities.' },
  { step: '02', title: 'Knit, Cut & Wash',   desc: 'Pattern cutting in Tiruppur with mineral acid-wash or enzyme bio-wash baths.' },
  { step: '03', title: 'Print Cure & QC',    desc: 'Screen, DTF, or puff cure checked for stitch tolerance and wash fastness.' },
  { step: '04', title: 'Packed & Dispatched',desc: 'Size-tagged poly packing and pan-India courier dispatch from Tiruppur.' },
];

const TICKER_ITEMS = [
  'TIRUPPUR KNITWEAR', '240 GSM MINERAL WASH', 'MEN · WOMEN · KIDS',
  'CUSTOM TEE STUDIO', 'WHOLESALE & JOB WORK', 'DIRECT RETAIL SHOP',
];

/* ─── Component ─────────────────────────────────────────────── */
export default function AboutPage() {
  const { site } = useSite();
  const { add, showToast, openBag } = useBag();
  const ab = site.about;
  const brandName = site.brand.wordmark || 'Klikclothing';
  const catalogItems = site.catalog?.items || [];

  const [activeOfferIdx, setActiveOfferIdx] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedKidsSizes, setSelectedKidsSizes] = useState({});
  const [addedIds, setAddedIds] = useState({});
  const [qtyTier, setQtyTier] = useState(QTY_TIERS[2].id);
  const [gsmSpec, setGsmSpec] = useState(GSM_OPTIONS[2]);
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [workflowActive, setWorkflowActive] = useState(0);

  const progressBarRef = useRef(null);

  useEffect(() => { document.title = `About Us — ${brandName}`; }, [brandName]);

  /* Scroll-progress bar + reveal animations */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = [...document.querySelectorAll('.ab-page [data-reveal]')];

    if (reduced) { els.forEach(el => el.classList.add('is-in')); return; }

    const io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );

    els.forEach((el, idx) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        el.classList.add('is-in');
      } else {
        el.style.transitionDelay = `${Math.min((idx % 4) * 70, 210)}ms`;
        io.observe(el);
      }
    });

    const safety = setTimeout(() => els.forEach(el => el.classList.add('is-in')), 800);

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const prog = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
        if (progressBarRef.current) progressBarRef.current.style.transform = `scaleX(${prog.toFixed(4)})`;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); clearTimeout(safety); window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  /* Filtered products */
  const menProducts    = useMemo(() => catalogItems.filter(it => it.category === 'men'),    [catalogItems]);
  const womenProducts  = useMemo(() => catalogItems.filter(it => it.category === 'women'),  [catalogItems]);
  const kidsProducts   = useMemo(() => catalogItems.filter(it => it.category === 'kids'),   [catalogItems]);
  const customProducts = useMemo(() => catalogItems.filter(it => it.category === 'custom'), [catalogItems]);

  /* Offer configs */
  const offerConfigs = useMemo(() => [
    {
      mode: 'catalog', categoryLabel: "Men's Acid-Wash Line",
      thumb: menProducts[0]?.image || IMG_ASSETS.rustMarbleAcidWashTee,
      products: menProducts.slice(0, 4),
      primaryLink: '/?cat=men#collection', primaryLabel: `Browse All Men's (${menProducts.length})`,
      secondaryLink: '/looks', secondaryLabel: 'Open Looks Studio',
      highlights: ['240 GSM Combed Cotton', 'Drop-Shoulder Fit', 'Single or Carton Packs'],
    },
    {
      mode: 'catalog', categoryLabel: "Women's Apparel Line",
      thumb: womenProducts[0]?.image || IMG_ASSETS.womenSageMmTee,
      products: womenProducts.slice(0, 4),
      primaryLink: '/?cat=women#collection', primaryLabel: `Browse All Women's (${womenProducts.length})`,
      secondaryLink: '/looks', secondaryLabel: 'Style in Looks',
      highlights: ['Acid-Wash & Co-Ord Cuts', 'XS to XL Ready Stock', 'Retail & Boutique Supply'],
    },
    {
      mode: 'catalog', categoryLabel: "Kids' Junior Streetwear",
      thumb: kidsProducts[0]?.image || IMG_ASSETS.kidsTerracottaTee,
      products: kidsProducts.slice(0, 4),
      primaryLink: '/?cat=kids#collection', primaryLabel: `Browse All Kids' (${kidsProducts.length})`,
      secondaryLink: '/looks?look=6', secondaryLabel: 'Preview Junior Look',
      highlights: ['Ages 4–14Y Combed Cotton', 'Soft Enzyme & Acid Wash', 'School & Retail Drops'],
    },
    {
      mode: 'custom', categoryLabel: 'Custom T-Shirt Print Studio',
      thumb: IMG_ASSETS.customDesignAcidWashTee,
      products: customProducts,
      primaryLink: '/custom', primaryLabel: 'Open Custom T-Shirt Studio',
      secondaryLink: '/?cat=custom#collection', secondaryLabel: 'View Custom Blanks',
      highlights: ['Live Upload Front & Back', 'Scale & Drag Artwork', 'No Minimum for Singles'],
    },
    {
      mode: 'quote', categoryLabel: 'Wholesale & Bulk Supply',
      thumb: IMG_ASSETS.indigoAcidWashTee,
      products: menProducts.slice(0, 2),
      primaryLink: '/?cat=all#collection', primaryLabel: 'View Full Stock Sheet',
      secondaryLink: '#work-with-us', secondaryLabel: 'Jump to Enquiry Desk',
      highlights: ['Factory-Direct Tiruppur Rates', 'Size Ratio Mix Allowed', 'Pan-India Dispatch'],
      defaultUnitPrice: 699,
    },
    {
      mode: 'quote', categoryLabel: 'Job Work & Direct Retail',
      thumb: IMG_ASSETS.kidsBoysAcidTee,
      products: [...menProducts.slice(0,1), ...womenProducts.slice(0,1), ...kidsProducts.slice(0,1)],
      primaryLink: '/#collection', primaryLabel: 'Shop All Ready Drops',
      secondaryLink: '/custom', secondaryLabel: 'Start Custom Brief',
      highlights: ['CMT & Full-Package Job Work', 'Men, Women & Kids Stock', 'Fast Turnaround Quotes'],
      defaultUnitPrice: 649,
    },
  ], [menProducts, womenProducts, kidsProducts, customProducts]);

  const offers = ab.offerings || [];
  const safeIdx = Math.min(activeOfferIdx, Math.max(0, offers.length - 1));
  const currentOffer  = offers[safeIdx] || offers[0];
  const currentCfg    = offerConfigs[safeIdx] || offerConfigs[0];

  const activeTier      = QTY_TIERS.find(t => t.id === qtyTier) || QTY_TIERS[2];
  const basePrice       = currentCfg?.defaultUnitPrice || 699;
  const discountedPrice = Math.round(basePrice * (1 - activeTier.discountPct / 100));

  const primaryPhone = site.brand.phones?.[0] || '+91 86674 88669';
  const waNumber = primaryPhone.replace(/\D/g, '');
  const waMsg = encodeURIComponent(
    `Hello ${brandName}! Enquiry about ${currentOffer?.title || 'Clothing'} — Qty: ${activeTier.label}, Fabric: ${gsmSpec}.${enquiryNotes.trim() ? ` Notes: ${enquiryNotes.trim()}` : ''}`
  );
  const waHref = `https://wa.me/${waNumber.startsWith('91') ? waNumber : `91${waNumber}`}?text=${waMsg}`;

  const handleAdd = (product, sizeStore = selectedSizes, setSizeStore = setSelectedSizes) => {
    const vid = sizeStore[product.id] ?? product.variants?.[0]?.id;
    const sIdx = Math.max(0, product.variants?.findIndex(v => v.id === vid) ?? 0);
    const sz = product.sizes?.[sIdx] || product.sizes?.[0] || 'M';
    if (!vid) { showToast('Select a size first.'); return; }
    try {
      add([{ id: Number(vid), quantity: 1 }]);
      setAddedIds(prev => ({ ...prev, [product.id]: sz }));
      showToast(`Added ${product.name} (${sz}) to Bag`);
      setTimeout(() => setAddedIds(prev => { const n = { ...prev }; delete n[product.id]; return n; }), 1700);
    } catch (err) { showToast(err?.message || 'Unable to add.'); }
  };

  const handleSize = (prodId, variantId, setter) => setter(prev => ({ ...prev, [prodId]: Number(variantId) }));

  const scrollToEnquiry = (e, topic) => {
    e?.preventDefault();
    if (topic) setEnquiryNotes(prev => prev || `Requirement: ${topic}`);
    document.getElementById('work-with-us')?.scrollIntoView({ behavior: 'smooth' });
  };

  const findUs = ab.findUs || {};

  /* ─────────────────────────────── JSX ───────────────────────── */
  return (
    <div className="ab-page">
      {/* Scroll progress bar */}
      <div className="ab-progress" aria-hidden="true">
        <div className="ab-progress__fill" ref={progressBarRef} />
      </div>

      {/* ══════════════════ HERO ══════════════════ */}
      <section className="ab-hero" aria-labelledby="ab-hero-title">
        <div className="ab-hero__inner">
          {/* Left: copy */}
          <div className="ab-hero__copy" data-reveal>
            <span className="ab-eyebrow">{ab.kicker}</span>
            <h1 className="ab-hero__title" id="ab-hero-title">{ab.title}</h1>
            <p className="ab-hero__lead">{ab.lead}</p>

            <div className="ab-hero__tags">
              {(ab.pills || []).map(pill => (
                <span key={pill} className="ab-tag">{pill}</span>
              ))}
            </div>

            <div className="ab-hero__btns">
              <Link className="ab-btn ab-btn--dark" to="/?cat=all#collection">
                Explore Collection
                <svg width="18" height="10" viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M1 6h22M18 1l5 5-5 5" />
                </svg>
              </Link>
              <Link className="ab-btn ab-btn--outline" to="/custom">Custom Studio</Link>
            </div>
          </div>

          {/* Right: editorial image stack */}
          <div className="ab-hero__visual" data-reveal>
            <div className="ab-hero__img-wrap">
              <img
                src={IMG_ASSETS.rustMarbleAcidWashTee}
                alt="Rust Marble Acid-Wash Tee — Men's Collection"
                className="ab-hero__img ab-hero__img--main"
              />
              <img
                src={IMG_ASSETS.womenSageMmTee}
                alt="Sage Tee — Women's Collection"
                className="ab-hero__img ab-hero__img--over"
              />
            </div>
            <div className="ab-hero__stat-row">
              <div className="ab-stat">
                <strong>240 GSM</strong><span>Oversized</span>
              </div>
              <div className="ab-stat">
                <strong>3 Lines</strong><span>Men · Women · Kids</span>
              </div>
              <div className="ab-stat">
                <strong>Tiruppur</strong><span>Mill Direct</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ MARQUEE TICKER ══════════════════ */}
      <div className="ab-ticker" aria-hidden="true">
        <div className="ab-ticker__track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((txt, i) => (
            <span key={i} className="ab-ticker__item">
              <span className="ab-ticker__dot" />
              {txt}
            </span>
          ))}
        </div>
      </div>

      {/* ══════════════════ WHO WE ARE ══════════════════ */}
      <section className="ab-section" aria-labelledby="ab-who-title">
        <div className="ab-section__inner ab-who">
          <div className="ab-who__copy" data-reveal>
            <span className="ab-eyebrow">{ab.whoKicker}</span>
            <h2 className="ab-section__title" id="ab-who-title">{ab.whoTitle}</h2>
            <p className="ab-who__body">{ab.whoCopy}</p>
          </div>

          <div className="ab-who__facts" data-reveal>
            {(ab.whoFacts || []).map((f, i) => (
              <div key={i} className="ab-fact-card">
                <span className="ab-fact-card__label">{f.label}</span>
                <strong className="ab-fact-card__val">{f.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ KIDS SPOTLIGHT ══════════════════ */}
      {kidsProducts.length > 0 && (
        <section className="ab-section ab-section--accent" id="kids-spotlight" aria-labelledby="ab-kids-title">
          <div className="ab-section__inner">
            <div className="ab-kids__head" data-reveal>
              <div>
                <span className="ab-eyebrow">JUNIOR CAPSULE · AGES 4 TO 14 YEARS</span>
                <h2 className="ab-section__title" id="ab-kids-title">Kids Acid-Wash & Play Drops</h2>
                <p className="ab-kids__sub">
                  Breathable pre-washed Tiruppur cotton built for movement — single retail, sibling gifting, and school or boutique bulk packs.
                </p>
              </div>
              <Link className="ab-btn ab-btn--dark" to="/?cat=kids#collection">
                All Kids ({kidsProducts.length}) →
              </Link>
            </div>

            <div className="ab-kids__grid">
              {kidsProducts.map(kid => {
                const curVar = selectedKidsSizes[kid.id] ?? kid.variants?.[0]?.id;
                const isAdded = addedIds[kid.id];
                return (
                  <article key={kid.id} className="ab-kid-card" data-reveal>
                    <div className="ab-kid-card__media">
                      {kid.tag && <span className="ab-kid-card__badge">{kid.tag}</span>}
                      <img src={kid.image} alt={kid.name} loading="lazy" />
                    </div>
                    <div className="ab-kid-card__body">
                      <h3>{kid.name}</h3>
                      <span className="ab-kid-card__price">{INR.format(kid.price)}</span>
                      <div className="ab-kid-card__sizes">
                        {(kid.sizes || []).slice(0, 4).map((sz, si) => {
                          const v = kid.variants?.[si];
                          if (!v) return null;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              className={`ab-size-chip${Number(curVar) === Number(v.id) ? ' is-active' : ''}`}
                              onClick={() => handleSize(kid.id, v.id, setSelectedKidsSizes)}
                            >{sz}</button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className={`ab-kid-card__add${isAdded ? ' is-added' : ''}`}
                        onClick={() => handleAdd(kid, selectedKidsSizes, setSelectedKidsSizes)}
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
      )}

      {/* ══════════════════ WHAT WE OFFER ══════════════════ */}
      <section className="ab-section" id="what-we-offer" aria-labelledby="ab-offer-title">
        <div className="ab-section__inner">
          <div className="ab-sec-head" data-reveal>
            <div>
              <span className="ab-eyebrow">02 · CAPABILITIES</span>
              <h2 className="ab-section__title" id="ab-offer-title">What We Offer</h2>
            </div>
            <p className="ab-sec-head__note">
              Select any stream to browse products, add to Bag, open the Custom Studio, or calculate bulk rates.
            </p>
          </div>

          {/* Tab strip */}
          <div className="ab-offer-tabs" role="tablist" aria-label="Klikclothing services">
            {offers.map((item, idx) => {
              const cfg = offerConfigs[idx] || offerConfigs[0];
              const sel = safeIdx === idx;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="tab"
                  aria-selected={sel}
                  className={`ab-offer-tab${sel ? ' is-active' : ''}`}
                  onClick={() => setActiveOfferIdx(idx)}
                  data-reveal
                >
                  <div className="ab-offer-tab__thumb">
                    <img src={cfg.thumb} alt="" aria-hidden="true" loading="lazy" />
                  </div>
                  <div className="ab-offer-tab__info">
                    <span className="ab-offer-tab__code">{item.code}</span>
                    <span className="ab-offer-tab__title">{item.title}</span>
                    <span className="ab-offer-tab__tag">{item.tag}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active panel */}
          {currentOffer && currentCfg && (
            <div className="ab-offer-panel" role="tabpanel" aria-label={`${currentOffer.title} workspace`} data-reveal>
              {/* Panel header */}
              <div className="ab-offer-panel__head">
                <div>
                  <span className="ab-eyebrow">{currentOffer.code} · {currentOffer.tag}</span>
                  <h3 className="ab-offer-panel__title">{currentOffer.title}</h3>
                  <p className="ab-offer-panel__desc">{currentOffer.desc}</p>
                  <ul className="ab-offer-panel__pts">
                    {currentCfg.highlights.map(pt => <li key={pt}>{pt}</li>)}
                  </ul>
                </div>
                <div className="ab-offer-panel__ctas">
                  <Link className="ab-btn ab-btn--dark" to={currentCfg.primaryLink}>
                    {currentCfg.primaryLabel} →
                  </Link>
                  {currentCfg.secondaryLink.startsWith('#') ? (
                    <a className="ab-btn ab-btn--outline" href={currentCfg.secondaryLink} onClick={e => scrollToEnquiry(e, currentOffer.title)}>
                      {currentCfg.secondaryLabel}
                    </a>
                  ) : (
                    <Link className="ab-btn ab-btn--outline" to={currentCfg.secondaryLink}>{currentCfg.secondaryLabel}</Link>
                  )}
                </div>
              </div>

              {/* Catalog mode: product shelf */}
              {currentCfg.mode === 'catalog' && (
                <div className="ab-shelf">
                  <div className="ab-shelf__bar">
                    <span className="ab-eyebrow">READY STOCK · INSTANT ADD TO BAG</span>
                    <button type="button" className="ab-shelf__open-bag" onClick={openBag}>Open Bag →</button>
                  </div>
                  <div className="ab-shelf__grid">
                    {currentCfg.products.map(prod => {
                      const curVar = selectedSizes[prod.id] ?? prod.variants?.[0]?.id;
                      const added  = addedIds[prod.id];
                      return (
                        <article key={prod.id} className="ab-prod-card">
                          <div className="ab-prod-card__media">
                            <img src={prod.image} alt={prod.name} loading="lazy" />
                          </div>
                          <div className="ab-prod-card__info">
                            <h4>{prod.name}</h4>
                            <span className="ab-prod-card__price">{INR.format(prod.price)}</span>
                            <div className="ab-prod-card__row">
                              <select
                                aria-label={`Size for ${prod.name}`}
                                value={curVar || ''}
                                onChange={e => handleSize(prod.id, e.target.value, setSelectedSizes)}
                              >
                                {(prod.sizes || []).map((sz, si) => {
                                  const v = prod.variants?.[si];
                                  return v ? <option key={v.id} value={v.id}>{sz}</option> : null;
                                })}
                              </select>
                              <button
                                type="button"
                                className={`ab-prod-card__add${added ? ' is-added' : ''}`}
                                onClick={() => handleAdd(prod)}
                              >
                                {added ? `✓ (${added})` : '+ Bag'}
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Custom mode */}
              {currentCfg.mode === 'custom' && (
                <div className="ab-custom-panel">
                  <div className="ab-custom-panel__img">
                    <img src={IMG_ASSETS.customDesignAcidWashTee} alt="Custom print T-shirt preview" />
                  </div>
                  <div className="ab-custom-panel__copy">
                    <span className="ab-eyebrow">INTERACTIVE CUSTOM TEE DESIGNER</span>
                    <h4>Upload logo or artwork on live 240 GSM & Kids blanks</h4>
                    <p>Drag, resize, rotate, switch garment colours in real time — then checkout single prints or dispatch bulk.</p>
                    <div className="ab-custom-panel__btns">
                      <Link className="ab-btn ab-btn--dark" to="/custom">Launch Custom Studio →</Link>
                      {customProducts[0] && (
                        <button type="button" className="ab-btn ab-btn--outline" onClick={() => handleAdd(customProducts[0])}>
                          Quick Add Blank ({INR.format(customProducts[0].price)})
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Quote mode */}
              {currentCfg.mode === 'quote' && (
                <div className="ab-quote-panel">
                  <div className="ab-quote-panel__left">
                    <span className="ab-eyebrow">1 · VOLUME TIER ESTIMATOR</span>
                    <div className="ab-tier-row">
                      {QTY_TIERS.map(tier => (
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
                    <span className="ab-eyebrow" style={{ marginTop: 20 }}>2 · FABRIC WEIGHT & FINISH</span>
                    <div className="ab-gsm-row">
                      {GSM_OPTIONS.map(g => (
                        <button
                          key={g}
                          type="button"
                          className={`ab-gsm-btn${gsmSpec === g ? ' is-active' : ''}`}
                          onClick={() => setGsmSpec(g)}
                        >{g}</button>
                      ))}
                    </div>
                    <label className="ab-notes-label">
                      <span>Order Notes</span>
                      <input
                        type="text"
                        value={enquiryNotes}
                        onChange={e => setEnquiryNotes(e.target.value)}
                        placeholder="e.g. 30 Kids acid tees + 40 Men 240 GSM chest print"
                      />
                    </label>
                  </div>
                  <div className="ab-quote-card">
                    <span className="ab-eyebrow">INDICATIVE FACTORY QUOTE</span>
                    <div className="ab-quote-card__price">
                      <strong>{INR.format(discountedPrice)}</strong>
                      <span>/ piece est. ({activeTier.note})</span>
                    </div>
                    <p><b>{activeTier.label}</b> · <b>{gsmSpec}</b></p>
                    <a className="ab-btn ab-btn--dark" href={waHref} target="_blank" rel="noreferrer" style={{ width: '100%', justifyContent: 'center' }}>
                      Send Quote via WhatsApp →
                    </a>
                    <div className="ab-quote-card__links">
                      <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`}>Call {primaryPhone}</a>
                      <a href={`mailto:hello@klikclothing.in?subject=${encodeURIComponent(currentOffer.title)}`}>Email Spec</a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════ VALUES / MISSION ══════════════════ */}
      <section className="ab-section ab-section--muted" aria-labelledby="ab-values-title">
        <div className="ab-section__inner ab-values">
          <div className="ab-values__purpose" data-reveal>
            <span className="ab-eyebrow">MISSION & VISION · TIRUPPUR</span>
            <h2 className="ab-section__title" id="ab-values-title">What Matters to Us</h2>
            <div className="ab-purpose-block">
              <span className="ab-purpose-label">Mission</span>
              <p>{ab.mission}</p>
            </div>
            <div className="ab-purpose-block">
              <span className="ab-purpose-label">Vision</span>
              <p>{ab.vision}</p>
            </div>
          </div>
          <div className="ab-values__list">
            {(ab.values || []).map((val, idx) => (
              <div key={val.code} className="ab-val-row" data-reveal>
                <span className="ab-val-row__num">{String(idx + 1).padStart(2, '0')}</span>
                <div className="ab-val-row__body">
                  <span className="ab-eyebrow">{val.code}</span>
                  <h3>{val.title}</h3>
                  <p>{val.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════ PRODUCTION PIPELINE ══════════════════ */}
      <section className="ab-section" id="work-with-us" aria-labelledby="ab-work-title">
        <div className="ab-section__inner">
          <div className="ab-sec-head" data-reveal>
            <div>
              <span className="ab-eyebrow">04 · PRODUCTION PIPELINE</span>
              <h2 className="ab-section__title" id="ab-work-title">How We Work</h2>
            </div>
            <p className="ab-sec-head__note">
              {ab.workflowCopy1 || 'Share your brief. We confirm availability, pricing and dispatch timeline.'}
            </p>
          </div>

          <div className="ab-pipeline" data-reveal>
            {WORKFLOW_STEPS.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                className={`ab-pipe-step${workflowActive === idx ? ' is-active' : ''}${idx < workflowActive ? ' is-done' : ''}`}
                onClick={() => setWorkflowActive(idx)}
              >
                <div className="ab-pipe-step__num">{st.step}</div>
                <div className="ab-pipe-step__body">
                  <strong>{st.title}</strong>
                  <p>{st.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="ab-cta-strip" data-reveal>
            <h3>Ready to start? Order ready stock, design a custom drop, or message our Tiruppur dispatch desk.</h3>
            <div className="ab-cta-strip__btns">
              <Link className="ab-btn ab-btn--dark" to="/?cat=all#collection">Shop Collection →</Link>
              <Link className="ab-btn ab-btn--outline" to="/custom">Custom T-Shirt Studio</Link>
              <a className="ab-btn ab-btn--outline" href={waHref} target="_blank" rel="noreferrer">WhatsApp Quote</a>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════ FIND US ══════════════════ */}
      <section className="ab-find" id="find-us" aria-labelledby="ab-find-title">
        <div className="ab-find__inner" data-reveal>
          <span className="ab-eyebrow">{findUs.kicker || 'FIND US IN TIRUPPUR'}</span>
          <h2 className="ab-section__title" id="ab-find-title">{findUs.title || 'Klikclothing'}</h2>
          <p className="ab-find__tags">{findUs.tags || ''}</p>
          <address className="ab-find__address">
            {(findUs.addressLines || site.brand.shortAddress?.split(',') || []).map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </address>
          <div className="ab-find__phones">
            {(site.brand.phones || []).map(p => (
              <a key={p} className="ab-btn ab-btn--outline" href={`tel:${p.replace(/\s+/g, '')}`}>{p}</a>
            ))}
          </div>
          {findUs.closingNote && <p className="ab-find__note">{findUs.closingNote}</p>}
        </div>
      </section>

      <Footer />
    </div>
  );
}
