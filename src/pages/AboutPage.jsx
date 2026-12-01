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

const TRUST_CARDS = [
  {
    id: 'quality',
    title: '240 GSM COTTON',
    sub: 'Mineral acid-wash crafted in Tiruppur',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h12l4 6-10 13L2 9l4-6z" />
        <path d="M2 9h20" />
      </svg>
    ),
  },
  {
    id: 'custom',
    title: 'CUSTOM TEE STUDIO',
    sub: 'Live front & back art print builder',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    ),
  },
  {
    id: 'wholesale',
    title: 'WHOLESALE & JOB WORK',
    sub: '10 to 500+ pcs factory supply rates',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <path d="M3.3 7 12 12l8.7-5" />
        <path d="M12 22V12" />
      </svg>
    ),
  },
  {
    id: 'dispatch',
    title: 'PAN-INDIA DISPATCH',
    sub: 'Direct retail bag & courier delivery',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="1" y="3" width="15" height="13" rx="2" />
        <path d="M16 8h4l3 3v5h-7V8z" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
];

export default function AboutPage() {
  const { site } = useSite();
  const { add, showToast, openBag } = useBag();
  const ab = site.about;
  const brandName = site.brand.wordmark || 'Klikclothing';
  const catalogItems = site.catalog?.items || [];

  const [activeCircle, setActiveCircle] = useState('all');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [addedIds, setAddedIds] = useState({});
  const [qtyTier, setQtyTier] = useState(QTY_TIERS[2].id);
  const [gsmSpec, setGsmSpec] = useState(GSM_OPTIONS[2]);
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [workflowActive, setWorkflowActive] = useState(0);

  const progressBarRef = useRef(null);

  useEffect(() => { document.title = `${brandName} — About & Studio`; }, [brandName]);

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
      { threshold: 0.06, rootMargin: '0px 0px -16px 0px' }
    );

    els.forEach((el, idx) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        el.classList.add('is-in');
      } else {
        el.style.transitionDelay = `${Math.min((idx % 4) * 55, 165)}ms`;
        io.observe(el);
      }
    });

    const safety = setTimeout(() => els.forEach((el) => el.classList.add('is-in')), 700);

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

  const menProducts    = useMemo(() => catalogItems.filter((it) => it.category === 'men'),    [catalogItems]);
  const womenProducts  = useMemo(() => catalogItems.filter((it) => it.category === 'women'),  [catalogItems]);
  const kidsProducts   = useMemo(() => catalogItems.filter((it) => it.category === 'kids'),   [catalogItems]);
  const customProducts = useMemo(() => catalogItems.filter((it) => it.category === 'custom'), [catalogItems]);

  const featuredAll = useMemo(
    () => [
      ...menProducts.slice(0, 3),
      ...womenProducts.slice(0, 3),
      ...kidsProducts.slice(0, 2),
    ],
    [menProducts, womenProducts, kidsProducts]
  );

  const circles = useMemo(
    () => [
      {
        id: 'all',
        label: 'ALL',
        kicker: 'CURATED DROPS',
        title: 'All Offerings',
        mode: 'catalog',
        products: featuredAll,
        link: '/?cat=all#collection',
        linkText: `View All ${catalogItems.length} Pieces`,
      },
      {
        id: 'men',
        label: "MEN'S TEES",
        kicker: '240 GSM · ACID-WASH',
        title: "Men's T-Shirts",
        mode: 'catalog',
        image: menProducts[0]?.image || IMG_ASSETS.rustMarbleAcidWashTee,
        products: menProducts.slice(0, 8),
        link: '/?cat=men#collection',
        linkText: `Shop All Men's (${menProducts.length})`,
      },
      {
        id: 'women',
        label: "WOMEN'S",
        kicker: 'EVERYDAY DRAPE',
        title: "Women's Apparel",
        mode: 'catalog',
        image: womenProducts[0]?.image || IMG_ASSETS.womenCharcoalTee,
        products: womenProducts.slice(0, 8),
        link: '/?cat=women#collection',
        linkText: `Shop All Women's (${womenProducts.length})`,
      },
      {
        id: 'kids',
        label: 'KIDS',
        kicker: 'JUNIOR CAPSULE · AGES 4–14Y',
        title: 'Kids Collection',
        mode: 'catalog',
        image: kidsProducts[0]?.image || IMG_ASSETS.kidsTerracottaTee,
        products: kidsProducts,
        link: '/?cat=kids#collection',
        linkText: `Shop All Kids (${kidsProducts.length})`,
      },
      {
        id: 'custom',
        label: 'CUSTOM TEES',
        kicker: 'LIVE STUDIO · MADE TO SPEC',
        title: 'Custom Print Studio',
        mode: 'custom',
        image: IMG_ASSETS.customDesignAcidWashTee,
        products: customProducts,
        link: '/custom',
        linkText: 'Launch Custom T-Shirt Studio',
      },
      {
        id: 'wholesale',
        label: 'WHOLESALE & JOB WORK',
        kicker: 'TIRUPPUR MILL DIRECT · B2B',
        title: 'Wholesale & Job Work',
        mode: 'quote',
        image: IMG_ASSETS.indigoAcidWashTee,
        products: [],
        link: '#work-with-us',
        linkText: 'View Production Pipeline',
      },
    ],
    [featuredAll, catalogItems.length, menProducts, womenProducts, kidsProducts, customProducts]
  );

  const activeObj = circles.find((c) => c.id === activeCircle) || circles[0];

  const activeTier      = QTY_TIERS.find((t) => t.id === qtyTier) || QTY_TIERS[2];
  const discountedPrice = Math.round(699 * (1 - activeTier.discountPct / 100));

  const primaryPhone = site.brand.phones?.[0] || '+91 86674 88669';
  const waNumber = primaryPhone.replace(/\D/g, '');
  const buildWaHref = (topic) => {
    const msg = encodeURIComponent(
      `Hello ${brandName}! Enquiry about ${topic || 'Wholesale & Job Work'} — Qty: ${activeTier.label}, Fabric: ${gsmSpec}.${enquiryNotes.trim() ? ` Notes: ${enquiryNotes.trim()}` : ''}`
    );
    return `https://wa.me/${waNumber.startsWith('91') ? waNumber : `91${waNumber}`}?text=${msg}`;
  };

  const handleAdd = (product) => {
    const vid = selectedSizes[product.id] ?? product.variants?.[0]?.id;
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

  const handleSize = (prodId, variantId) => setSelectedSizes((prev) => ({ ...prev, [prodId]: Number(variantId) }));

  const findUs = ab.findUs || {};

  return (
    <div className="ab-page">
      <div className="ab-progress" aria-hidden="true">
        <div className="ab-progress__fill" ref={progressBarRef} />
      </div>

      {/* 1. Full-Bleed Slideshow Banner */}
      <SlideshowBanner />

      {/* 2. Simple & Neat "What We Offer" — Reference-style Trust Pills + Gold Circular Categories */}
      <section className="ab-offer-wrap" id="what-we-offer" aria-labelledby="ab-offer-title">
        {/* Top 4 Trust Feature Pills */}
        <div className="ab-trust-row">
          {TRUST_CARDS.map((card) => (
            <div key={card.id} className="ab-trust-card">
              <div className="ab-trust-card__icon">{card.icon}</div>
              <div className="ab-trust-card__text">
                <strong>{card.title}</strong>
                <span>{card.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Circular Category Switcher */}
        <div className="ab-explore-block">
          <div className="ab-explore-head">
            <span className="ab-explore-kicker">
              <i className="ab-explore-dot" aria-hidden="true" />
              WHAT WE OFFER
            </span>
            <span className="ab-explore-hint">Select Category</span>
          </div>

          <div className="ab-circle-row" role="tablist" aria-label="What we offer categories">
            {circles.map((cat) => {
              const isSel = activeCircle === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSel}
                  className={`ab-circle-btn${isSel ? ' is-active' : ''}`}
                  onClick={() => setActiveCircle(cat.id)}
                >
                  <span className="ab-circle-ring">
                    {cat.image ? (
                      <img src={cat.image} alt="" aria-hidden="true" loading="lazy" />
                    ) : (
                      <span className="ab-circle-all">ALL</span>
                    )}
                  </span>
                  <span className="ab-circle-label">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Centered Editorial Heading + Clean 4-Col Grid / Studio / Quote */}
        <div className="ab-stage-block" role="tabpanel" aria-label={activeObj.title}>
          <div className="ab-stage-head">
            <span className="ab-stage-kicker">{activeObj.kicker}</span>
            <h2 className="ab-stage-title" id="ab-offer-title">{activeObj.title}</h2>
            <span className="ab-stage-rule" aria-hidden="true" />
          </div>

          {activeObj.mode === 'catalog' && (
            <>
              <div className="ab-trend-grid">
                {activeObj.products.map((prod, idx) => {
                  const curVar = selectedSizes[prod.id] ?? prod.variants?.[0]?.id;
                  const added  = addedIds[prod.id];
                  const badgeText = prod.tag ? prod.tag : idx < 4 ? 'PINNED' : null;
                  return (
                    <article key={prod.id} className="ab-trend-card">
                      <div className="ab-trend-card__media">
                        {badgeText && (
                          <span className="ab-trend-card__pin">★ {badgeText}</span>
                        )}
                        <img src={prod.image} alt={prod.name} loading="lazy" />
                      </div>
                      <div className="ab-trend-card__body">
                        <h3>{prod.name}</h3>
                        <span className="ab-trend-card__price">{INR.format(prod.price)}</span>
                        <div className="ab-trend-card__controls">
                          <select
                            aria-label={`Size for ${prod.name}`}
                            value={curVar || ''}
                            onChange={(e) => handleSize(prod.id, e.target.value)}
                          >
                            {(prod.sizes || []).map((sz, si) => {
                              const v = prod.variants?.[si];
                              return v ? <option key={v.id} value={v.id}>{sz}</option> : null;
                            })}
                          </select>
                          <button
                            type="button"
                            className={`ab-trend-card__add${added ? ' is-added' : ''}`}
                            onClick={() => handleAdd(prod)}
                          >
                            {added ? `✓ (${added})` : '+ Add'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="ab-stage-foot">
                <Link className="ab-btn ab-btn--dark" to={activeObj.link}>
                  {activeObj.linkText} →
                </Link>
                <button type="button" className="ab-btn ab-btn--outline" onClick={openBag}>
                  Open Styling Bag
                </button>
              </div>
            </>
          )}

          {activeObj.mode === 'custom' && (
            <div className="ab-feature-box">
              <div className="ab-custom-panel">
                <div className="ab-custom-panel__img">
                  <img src={IMG_ASSETS.customDesignAcidWashTee} alt="Custom print T-shirt preview" />
                </div>
                <div className="ab-custom-panel__copy">
                  <span className="ab-eyebrow">INTERACTIVE CUSTOM STUDIO</span>
                  <h4>Upload your logo or artwork on 240 GSM &amp; Kids blanks</h4>
                  <p>Drag, resize, rotate, and switch tee colours live — order single prints or bulk batches.</p>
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
            </div>
          )}

          {activeObj.mode === 'quote' && (
            <div className="ab-feature-box">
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
                  <span className="ab-eyebrow" style={{ marginTop: 10 }}>2 · FABRIC WEIGHT</span>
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
                    <strong>{INR.format(discountedPrice)}</strong>
                    <span>/ pc ({activeTier.note})</span>
                  </div>
                  <p><b>{activeTier.label}</b> · <b>{gsmSpec}</b></p>
                  <a
                    className="ab-btn ab-btn--dark"
                    href={buildWaHref('Wholesale & Job Work')}
                    target="_blank"
                    rel="noreferrer"
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    Send via WhatsApp →
                  </a>
                  <div className="ab-quote-card__links">
                    <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`}>Call {primaryPhone}</a>
                    <a href="mailto:hello@klikclothing.in?subject=Wholesale%20Enquiry">Email</a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Compact House-Garden Studio Intro */}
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

      {/* 4. Compact Garden Bento: Who We Are + Values & Mission side-by-side */}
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

      {/* 5. Production Pipeline & Contact Desk */}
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
