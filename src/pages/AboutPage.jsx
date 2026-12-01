import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../context/RouterContext';
import { useSite } from '../context/SiteContext';
import { useBag } from '../context/BagContext';
import { IMG_ASSETS, INR } from '../data/catalog';
import SlideshowBanner from '../components/SlideshowBanner';
import Footer from '../components/Footer';
import '../styles/about.css';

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
  { step: '01', title: 'Share Brief',  desc: 'Send product ref, artwork, GSM & sizes.' },
  { step: '02', title: 'Knit & Wash',  desc: 'Cut & enzyme/acid washed in Tiruppur.' },
  { step: '03', title: 'Print & QC',   desc: 'Screen/DTF print cured & stitch checked.' },
  { step: '04', title: 'Dispatched',   desc: 'Size-tagged & shipped pan-India.' },
];

export default function AboutPage() {
  const { site } = useSite();
  const { add, showToast, openBag } = useBag();
  const ab = site.about;
  const brandName = site.brand.wordmark || 'Klikclothing';
  const catalogItems = site.catalog?.items || [];

  const [activeNoteIdx, setActiveNoteIdx] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [selectedKidsSizes, setSelectedKidsSizes] = useState({});
  const [addedIds, setAddedIds] = useState({});
  const [qtyTier, setQtyTier] = useState(QTY_TIERS[2].id);
  const [gsmSpec, setGsmSpec] = useState(GSM_OPTIONS[2]);
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [workflowActive, setWorkflowActive] = useState(0);

  const progressBarRef = useRef(null);
  const noteRefs = useRef([]);
  const anchorRefs = useRef([]);

  useEffect(() => { document.title = `${brandName} — About & Studio`; }, [brandName]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = [...document.querySelectorAll('.ab-page [data-reveal]')];

    if (reduced) {
      els.forEach((el) => el.classList.add('is-in'));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-in');
              io.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.06, rootMargin: '0px 0px -16px 0px' }
      );

      els.forEach((el, idx) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
          el.classList.add('is-in');
        } else {
          el.style.transitionDelay = `${Math.min((idx % 4) * 60, 180)}ms`;
          io.observe(el);
        }
      });

      var safety = setTimeout(() => els.forEach((el) => el.classList.add('is-in')), 700);
      var observerRef = io;
    }

    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const prog = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${prog.toFixed(4)})`;
      }

      if (reduced) return;

      // Scroll-driven "wall sticky-note peel" physics across What We Offer sheets
      const notes = noteRefs.current;
      let currentPinned = 0;

      for (let i = 0; i < notes.length; i++) {
        const el = notes[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 190) currentPinned = i;

        const nextEl = notes[i + 1];
        let peel = 0;
        if (nextEl) {
          const nextRect = nextEl.getBoundingClientRect();
          const overlapRange = Math.max(180, rect.height * 0.72);
          const distFromBottom = (rect.top + rect.height) - nextRect.top;
          peel = Math.min(1, Math.max(0, distFromBottom / overlapRange));
        }
        el.style.setProperty('--peel', peel.toFixed(3));
      }

      setActiveNoteIdx((prev) => (prev === currentPinned ? prev : currentPinned));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (observerRef) observerRef.disconnect();
      if (safety) clearTimeout(safety);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const menProducts    = useMemo(() => catalogItems.filter((it) => it.category === 'men'),    [catalogItems]);
  const womenProducts  = useMemo(() => catalogItems.filter((it) => it.category === 'women'),  [catalogItems]);
  const kidsProducts   = useMemo(() => catalogItems.filter((it) => it.category === 'kids'),   [catalogItems]);
  const customProducts = useMemo(() => catalogItems.filter((it) => it.category === 'custom'), [catalogItems]);

  const offerConfigs = useMemo(() => [
    {
      mode: 'catalog', categoryLabel: "Men's Acid-Wash",
      tone: 'indigo',
      thumb: menProducts[0]?.image || IMG_ASSETS.rustMarbleAcidWashTee,
      products: menProducts.slice(0, 4),
      primaryLink: '/?cat=men#collection', primaryLabel: `All Men's (${menProducts.length})`,
      secondaryLink: '/looks', secondaryLabel: 'Looks 3D',
      highlights: ['240 GSM Cotton', 'Drop-Shoulder', 'Retail & Carton'],
    },
    {
      mode: 'catalog', categoryLabel: "Women's Apparel",
      tone: 'paper',
      thumb: womenProducts[0]?.image || IMG_ASSETS.womenCharcoalTee,
      products: womenProducts.slice(0, 4),
      primaryLink: '/?cat=women#collection', primaryLabel: `All Women's (${womenProducts.length})`,
      secondaryLink: '/looks', secondaryLabel: 'Style in 3D',
      highlights: ['Acid-Wash & Co-Ord', 'XS to XL Ready', 'Boutique Supply'],
    },
    {
      mode: 'catalog', categoryLabel: "Kids' Streetwear",
      tone: 'tint',
      thumb: kidsProducts[0]?.image || IMG_ASSETS.kidsTerracottaTee,
      products: kidsProducts.slice(0, 4),
      primaryLink: '/?cat=kids#collection', primaryLabel: `All Kids' (${kidsProducts.length})`,
      secondaryLink: '/looks?look=6', secondaryLabel: 'Junior Look',
      highlights: ['Ages 4–14Y', 'Soft Enzyme Wash', 'School & Retail'],
    },
    {
      mode: 'custom', categoryLabel: 'Custom Tee Studio',
      tone: 'indigo',
      thumb: IMG_ASSETS.customDesignAcidWashTee,
      products: customProducts,
      primaryLink: '/custom', primaryLabel: 'Open Custom Studio',
      secondaryLink: '/?cat=custom#collection', secondaryLabel: 'Custom Blanks',
      highlights: ['Front & Back Upload', 'Resize & Rotate Live', 'No Minimums'],
    },
    {
      mode: 'quote', categoryLabel: 'Wholesale Packs',
      tone: 'paper',
      thumb: IMG_ASSETS.indigoAcidWashTee,
      products: menProducts.slice(0, 2),
      primaryLink: '/?cat=all#collection', primaryLabel: 'Full Stock Sheet',
      secondaryLink: '#work-with-us', secondaryLabel: 'Enquiry Desk',
      highlights: ['Factory Rates', 'Mixed Sizes', 'Pan-India Shipping'],
      defaultUnitPrice: 699,
    },
    {
      mode: 'quote', categoryLabel: 'Job Work & Retail',
      tone: 'tint',
      thumb: IMG_ASSETS.kidsBoysAcidTee,
      products: [...menProducts.slice(0, 1), ...womenProducts.slice(0, 1), ...kidsProducts.slice(0, 1)],
      primaryLink: '/#collection', primaryLabel: 'Shop Ready Drops',
      secondaryLink: '/custom', secondaryLabel: 'Start Custom Brief',
      highlights: ['CMT & Full Package', 'Men, Women & Kids', 'Fast Turnaround'],
      defaultUnitPrice: 649,
    },
  ], [menProducts, womenProducts, kidsProducts, customProducts]);

  const offers = ab.offerings || [];
  const activeTier      = QTY_TIERS.find((t) => t.id === qtyTier) || QTY_TIERS[2];
  const basePrice       = 699;
  const discountedPrice = Math.round(basePrice * (1 - activeTier.discountPct / 100));

  const primaryPhone = site.brand.phones?.[0] || '+91 86674 88669';
  const waNumber = primaryPhone.replace(/\D/g, '');
  const buildWaHref = (title) => {
    const msg = encodeURIComponent(
      `Hello ${brandName}! Enquiry about ${title || 'Clothing'} — Qty: ${activeTier.label}, Fabric: ${gsmSpec}.${enquiryNotes.trim() ? ` Notes: ${enquiryNotes.trim()}` : ''}`
    );
    return `https://wa.me/${waNumber.startsWith('91') ? waNumber : `91${waNumber}`}?text=${msg}`;
  };

  const handleAdd = (product, sizeStore = selectedSizes, setSizeStore = setSelectedSizes) => {
    const vid = sizeStore[product.id] ?? product.variants?.[0]?.id;
    const sIdx = Math.max(0, product.variants?.findIndex((v) => v.id === vid) ?? 0);
    const sz = product.sizes?.[sIdx] || product.sizes?.[0] || 'M';
    if (!vid) { showToast('Select a size first.'); return; }
    try {
      add([{ id: Number(vid), quantity: 1 }]);
      setAddedIds((prev) => ({ ...prev, [product.id]: sz }));
      showToast(`Added ${product.name} (${sz}) to Bag`);
      setTimeout(() => setAddedIds((prev) => { const n = { ...prev }; delete n[product.id]; return n; }), 1700);
    } catch (err) { showToast(err?.message || 'Unable to add.'); }
  };

  const handleSize = (prodId, variantId, setter) => setter((prev) => ({ ...prev, [prodId]: Number(variantId) }));

  const scrollToEnquiry = (e, topic) => {
    e?.preventDefault();
    if (topic) setEnquiryNotes((prev) => prev || `Requirement: ${topic}`);
    document.getElementById('work-with-us')?.scrollIntoView({ behavior: 'smooth' });
  };

  const jumpToNote = (idx) => {
    const anchor = anchorRefs.current[idx];
    if (!anchor) return;
    const targetY = anchor.getBoundingClientRect().top + window.scrollY - 82;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const findUs = ab.findUs || {};

  return (
    <div className="ab-page">
      <div className="ab-progress" aria-hidden="true">
        <div className="ab-progress__fill" ref={progressBarRef} />
      </div>

      {/* 1. Slideshow Banner right at entry */}
      <SlideshowBanner />

      {/* 2. SIGNATURE OFFERINGS — Scroll-Peel Wall Sticky-Note Deck */}
      <section className="ab-wall-section" id="what-we-offer" aria-labelledby="ab-offer-title">
        <div className="ab-wall-layout">
          {/* Left Sticky Studio Index Rail */}
          <aside className="ab-wall-rail">
            <div className="ab-wall-rail__card">
              <span className="ab-eyebrow ab-eyebrow--gold">01 · SIGNATURE DECK</span>
              <h2 className="ab-section__title" id="ab-offer-title">What We Offer</h2>
              <p className="ab-wall-rail__sub">
                Scroll to peel each pinned studio note off the wall — or tap below to jump directly.
              </p>

              <div className="ab-wall-rail__meter">
                <span>ACTIVE NOTE</span>
                <strong>{String(activeNoteIdx + 1).padStart(2, '0')} / {String(offers.length).padStart(2, '0')}</strong>
              </div>

              <nav className="ab-wall-index" aria-label="Jump to offering note">
                {offers.map((item, idx) => (
                  <button
                    key={item.code}
                    type="button"
                    className={`ab-wall-index__btn${activeNoteIdx === idx ? ' is-active' : ''}`}
                    onClick={() => jumpToNote(idx)}
                  >
                    <span className="ab-wall-index__num">{item.code}</span>
                    <span className="ab-wall-index__name">{item.title}</span>
                    <span className="ab-wall-index__arrow">↗</span>
                  </button>
                ))}
              </nav>

              <div className="ab-wall-rail__foot">
                <button type="button" className="ab-shelf__open-bag" onClick={openBag}>
                  Open Styling Bag →
                </button>
              </div>
            </div>
          </aside>

          {/* Right Pinned Wall Notes Stack */}
          <div className="ab-wall-stack">
            {offers.map((item, idx) => {
              const cfg = offerConfigs[idx] || offerConfigs[0];
              const tiltSign = idx % 2 === 0 ? 1 : -1;
              const isLast = idx === offers.length - 1;
              const unitEst = Math.round((cfg.defaultUnitPrice || 699) * (1 - activeTier.discountPct / 100));

              return (
                <div key={item.code} className="ab-note-slot">
                  {/* Non-sticky anchor for exact smooth-scroll jumping */}
                  <div
                    className="ab-note-anchor"
                    ref={(el) => { anchorRefs.current[idx] = el; }}
                    aria-hidden="true"
                  />

                  <article
                    ref={(el) => { noteRefs.current[idx] = el; }}
                    className={`ab-note ab-note--${cfg.tone}`}
                    style={{
                      '--note-idx': idx,
                      '--tilt': tiltSign,
                      zIndex: idx + 1,
                    }}
                  >
                    <div className="ab-note__surface">
                      {/* Studio adhesive clip / pinned tape strip */}
                      <span className="ab-note__tape" aria-hidden="true" />

                      {/* Top Tear-Off Perforation Header */}
                      <div className="ab-note__tearbar">
                        <span className="ab-note__serial">
                          NOTE {item.code} · {item.tag}
                        </span>
                        <button
                          type="button"
                          className="ab-note__peel-btn"
                          onClick={() => (isLast ? jumpToNote(0) : jumpToNote(idx + 1))}
                        >
                          {isLast ? '↑ Back to Note 01' : 'Peel Next Note ↓'}
                        </button>
                      </div>

                      {/* Core Note Title & CTA Row */}
                      <div className="ab-note__head">
                        <div className="ab-note__head-left">
                          <div className="ab-note__thumb">
                            <img src={cfg.thumb} alt="" aria-hidden="true" loading="lazy" />
                          </div>
                          <div>
                            <h3 className="ab-note__title">{item.title}</h3>
                            <p className="ab-note__desc">{item.desc}</p>
                          </div>
                        </div>
                        <div className="ab-note__ctas">
                          <Link className="ab-btn ab-btn--dark" to={cfg.primaryLink}>
                            {cfg.primaryLabel} →
                          </Link>
                          {cfg.secondaryLink.startsWith('#') ? (
                            <a
                              className="ab-btn ab-btn--outline"
                              href={cfg.secondaryLink}
                              onClick={(e) => scrollToEnquiry(e, item.title)}
                            >
                              {cfg.secondaryLabel}
                            </a>
                          ) : (
                            <Link className="ab-btn ab-btn--outline" to={cfg.secondaryLink}>
                              {cfg.secondaryLabel}
                            </Link>
                          )}
                        </div>
                      </div>

                      {/* Note Content by Mode */}
                      {cfg.mode === 'catalog' && (
                        <div className="ab-note__shelf">
                          {cfg.products.map((prod) => {
                            const curVar = selectedSizes[prod.id] ?? prod.variants?.[0]?.id;
                            const added = addedIds[prod.id];
                            return (
                              <div key={prod.id} className="ab-prod-card">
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
                                      onChange={(e) => handleSize(prod.id, e.target.value, setSelectedSizes)}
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
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {cfg.mode === 'custom' && (
                        <div className="ab-custom-panel">
                          <div className="ab-custom-panel__img">
                            <img src={IMG_ASSETS.customDesignAcidWashTee} alt="Custom print T-shirt preview" />
                          </div>
                          <div className="ab-custom-panel__copy">
                            <span className="ab-eyebrow">INTERACTIVE CUSTOM STUDIO</span>
                            <h4>Upload logo or artwork on 240 GSM &amp; Kids blanks</h4>
                            <p>Drag, resize, rotate, and switch tee colours live — single pieces or bulk runs.</p>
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

                      {cfg.mode === 'quote' && (
                        <div className="ab-quote-panel">
                          <div className="ab-quote-panel__left">
                            <span className="ab-eyebrow">1 · VOLUME TIER</span>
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
                            <span className="ab-eyebrow" style={{ marginTop: 8 }}>2 · FABRIC WEIGHT</span>
                            <div className="ab-gsm-row">
                              {GSM_OPTIONS.map((g) => (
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
                                onChange={(e) => setEnquiryNotes(e.target.value)}
                                placeholder="e.g. 30 Kids acid tees + 40 Men 240 GSM chest print"
                              />
                            </label>
                          </div>
                          <div className="ab-quote-card">
                            <span className="ab-eyebrow">FACTORY ESTIMATE</span>
                            <div className="ab-quote-card__price">
                              <strong>{INR.format(unitEst || discountedPrice)}</strong>
                              <span>/ pc ({activeTier.note})</span>
                            </div>
                            <p><b>{activeTier.label}</b> · <b>{gsmSpec}</b></p>
                            <a
                              className="ab-btn ab-btn--dark"
                              href={buildWaHref(item.title)}
                              target="_blank"
                              rel="noreferrer"
                              style={{ width: '100%', justifyContent: 'center' }}
                            >
                              Send via WhatsApp →
                            </a>
                            <div className="ab-quote-card__links">
                              <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`}>Call {primaryPhone}</a>
                              <a href={`mailto:hello@klikclothing.in?subject=${encodeURIComponent(item.title)}`}>Email</a>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Footer tag row inside pinned card */}
                      <div className="ab-note__foot">
                        <ul className="ab-note__pts">
                          {cfg.highlights.map((pt) => <li key={pt}>{pt}</li>)}
                        </ul>
                        <span className="ab-note__fold" aria-hidden="true" />
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Kids Capsule Spotlight */}
      {kidsProducts.length > 0 && (
        <section className="ab-section ab-section--accent" id="kids-spotlight" aria-labelledby="ab-kids-title">
          <div className="ab-section__inner">
            <div className="ab-compact-head" data-reveal>
              <div>
                <span className="ab-eyebrow">02 · JUNIOR CAPSULE · AGES 4–14Y</span>
                <h2 className="ab-section__title" id="ab-kids-title">Kids Acid-Wash &amp; Play Drops</h2>
              </div>
              <Link className="ab-btn ab-btn--dark" to="/?cat=kids#collection">
                All Kids ({kidsProducts.length}) →
              </Link>
            </div>

            <div className="ab-kids__grid">
              {kidsProducts.map((kid) => {
                const curVar = selectedKidsSizes[kid.id] ?? kid.variants?.[0]?.id;
                const isAdded = addedIds[kid.id];
                return (
                  <article key={kid.id} className="ab-kid-card">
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
                            >
                              {sz}
                            </button>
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

      {/* 4. Compact House-Garden Studio Strip */}
      <section className="ab-intro-bar" aria-labelledby="ab-hero-title">
        <div className="ab-intro-bar__inner" data-reveal>
          <div className="ab-intro-bar__left">
            <span className="ab-eyebrow">{ab.kicker}</span>
            <h1 className="ab-intro-bar__title" id="ab-hero-title">{ab.title}</h1>
            <p className="ab-intro-bar__lead">{ab.lead}</p>
          </div>
          <div className="ab-intro-bar__right">
            <div className="ab-tags">
              {(ab.pills || []).map((pill) => (
                <span key={pill} className="ab-tag">{pill}</span>
              ))}
            </div>
            <div className="ab-intro-bar__btns">
              <Link className="ab-btn ab-btn--dark" to="/?cat=all#collection">
                Shop Collection →
              </Link>
              <Link className="ab-btn ab-btn--outline" to="/custom">
                Custom Studio
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Compact Garden Bento: Who We Are + Values & Mission side-by-side */}
      <section className="ab-section ab-section--muted" aria-labelledby="ab-who-title">
        <div className="ab-section__inner ab-garden-grid">
          <div className="ab-garden-col" data-reveal>
            <span className="ab-eyebrow">{ab.whoKicker}</span>
            <h2 className="ab-section__title" id="ab-who-title">{ab.whoTitle}</h2>
            <p className="ab-garden-copy">{ab.whoCopy}</p>

            <div className="ab-facts-grid">
              {(ab.whoFacts || []).map((f, i) => (
                <div key={i} className="ab-fact-card">
                  <span className="ab-fact-card__label">{f.label}</span>
                  <strong className="ab-fact-card__val">{f.value}</strong>
                </div>
              ))}
            </div>

            <div className="ab-purpose-pair">
              <div className="ab-purpose-block">
                <span className="ab-purpose-label">Mission</span>
                <p>{ab.mission}</p>
              </div>
              <div className="ab-purpose-block">
                <span className="ab-purpose-label">Vision</span>
                <p>{ab.vision}</p>
              </div>
            </div>
          </div>

          <div className="ab-garden-col" data-reveal>
            <span className="ab-eyebrow">03 · WHY KLIKCLOTHING</span>
            <h2 className="ab-section__title">What Matters to Us</h2>
            <div className="ab-values__list">
              {(ab.values || []).map((val, idx) => (
                <div key={val.code} className="ab-val-row">
                  <span className="ab-val-row__num">{String(idx + 1).padStart(2, '0')}</span>
                  <div className="ab-val-row__body">
                    <h3>{val.title}</h3>
                    <p>{val.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Production Pipeline & Contact Desk */}
      <section className="ab-section" id="work-with-us" aria-labelledby="ab-work-title">
        <div className="ab-section__inner">
          <div className="ab-compact-head" data-reveal>
            <div>
              <span className="ab-eyebrow">04 · WORKFLOW</span>
              <h2 className="ab-section__title" id="ab-work-title">How We Work</h2>
            </div>
            <p className="ab-head-note">
              {ab.workflowCopy1}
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

          <div className="ab-find-card" id="find-us" data-reveal>
            <div className="ab-find-card__info">
              <span className="ab-eyebrow">{findUs.kicker || 'TIRUPPUR DESK'}</span>
              <h3>{findUs.title || 'Klikclothing'} — {site.brand.shortAddress}</h3>
              <p>{findUs.closingNote}</p>
              <div className="ab-find-card__phones">
                {(site.brand.phones || []).map((p) => (
                  <a key={p} className="ab-phone-link" href={`tel:${p.replace(/\s+/g, '')}`}>{p}</a>
                ))}
              </div>
            </div>
            <div className="ab-find-card__btns">
              <Link className="ab-btn ab-btn--dark" to="/?cat=all#collection">Shop Collection →</Link>
              <Link className="ab-btn ab-btn--outline" to="/custom">Custom Studio</Link>
              <a className="ab-btn ab-btn--outline" href={buildWaHref('Wholesale & Retail Enquiry')} target="_blank" rel="noreferrer">WhatsApp Quote</a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
