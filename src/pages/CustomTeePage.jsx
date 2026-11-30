import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INR } from '../data/catalog';
import { useBag } from '../context/BagContext';
import { useSite } from '../context/SiteContext';
import { fileToDataUrl } from '../utils/imageUpload';
import Footer from '../components/Footer';
import '../styles/custom.css';

const TEE_COLORS = [
  { id: 'white', name: 'Studio White', hex: '#F7F6F3', rib: '#E6E3DD', stroke: '#CFCAC1', isLight: true },
  { id: 'charcoal', name: 'Mineral Charcoal', hex: '#232325', rib: '#1A1A1C', stroke: '#3B3B3F', isLight: false },
  { id: 'crimson', name: 'Crimson Terracotta', hex: '#C2342E', rib: '#A62822', stroke: '#D95A54', isLight: false },
  { id: 'olive', name: 'Washed Olive', hex: '#4B5544', rib: '#3C4536', stroke: '#66735D', isLight: false },
  { id: 'navy', name: 'Midnight Indigo', hex: '#1E2D52', rib: '#162240', stroke: '#324675', isLight: false },
  { id: 'sand', name: 'Warm Oat Sand', hex: '#DCD1BA', rib: '#C9BCA1', stroke: '#BEB093', isLight: true },
  { id: 'violet', name: 'Deep Plum Violet', hex: '#3D2954', rib: '#2E1E40', stroke: '#583F75', isLight: false },
];

const FABRICS = [
  { id: 'classic', label: '180 GSM Classic Knit', price: 699, acid: false },
  { id: 'oversized', label: '240 GSM Oversized Drop', price: 899, acid: false },
  { id: 'acid', label: '240 GSM Acid-Wash Heavy', price: 1049, acid: true },
];

const TEXT_FONTS = [
  { id: 'sans', label: 'Clean Street', css: 'Inter, Helvetica, Arial, sans-serif' },
  { id: 'serif', label: 'Editorial Serif', css: 'Georgia, Times New Roman, serif' },
  { id: 'mono', label: 'Archive Mono', css: '"Courier New", monospace' },
];

const TEXT_INKS = ['#FFFFFF', '#151413', '#C94A2F', '#F2C94C', '#9BB1FF'];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const PRESET_GRAPHICS = [
  {
    id: 'k-crest',
    label: 'K-Crest Mark',
    dataUrl:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" rx="28" fill="none"/><path d="M58 46h42l-16 62 72-62h46l-76 68 58 80h-48l-46-64-16 64H32L58 46z" fill="%23C94A2F"/><text x="120" y="220" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="700" font-size="18" letter-spacing="5" fill="%23C94A2F">TIRUPPUR · 240GSM</text></svg>`
      ),
  },
  {
    id: 'acid-badge',
    label: 'Minimal Stamp',
    dataUrl:
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120"><rect x="6" y="6" width="248" height="108" fill="none" stroke="%23FFFFFF" stroke-width="4"/><text x="130" y="58" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="30" letter-spacing="6" fill="%23FFFFFF">KLIK STUDIO</text><text x="130" y="88" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="500" font-size="12" letter-spacing="4" fill="%23FFFFFF">CUSTOM DROP · EST. TIRUPPUR</text></svg>`
      ),
  },
];

const DEFAULT_SIDE = () => ({
  image: null,
  imageName: '',
  text: '',
  textColor: '#FFFFFF',
  fontId: 'sans',
  x: 50, // % inside print zone
  y: 38, // % inside print zone
  scale: 52, // % of print zone width
  rotate: 0, // deg
  multiplyLightBg: false,
});

export default function CustomTeePage() {
  const { showToast, openBag, addCustomPiece } = useBag();
  const { site } = useSite();

  const [side, setSide] = useState('front');
  const [sides, setSides] = useState({
    front: DEFAULT_SIDE(),
    back: { ...DEFAULT_SIDE(), scale: 62, y: 42 },
  });
  const [teeColorId, setTeeColorId] = useState('charcoal');
  const [fabricId, setFabricId] = useState('acid');
  const [orderMode, setOrderMode] = useState('single'); // 'single' | 'bulk'
  const [singleSize, setSingleSize] = useState('L');
  const [singleQty, setSingleQty] = useState(1);
  const [bulkCounts, setBulkCounts] = useState({ XS: 0, S: 5, M: 10, L: 10, XL: 5, XXL: 0 });
  const [dragOver, setDragOver] = useState(false);
  const [isDraggingArtwork, setIsDraggingArtwork] = useState(false);

  const printZoneRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    document.title = `Custom T-Shirt Studio — ${site.brand.wordmark}`;
  }, [site.brand.wordmark]);

  const activeLayer = sides[side];
  const teeColor = TEE_COLORS.find((c) => c.id === teeColorId) || TEE_COLORS[0];
  const fabric = FABRICS.find((f) => f.id === fabricId) || FABRICS[1];

  const updateLayer = useCallback(
    (patch) => {
      setSides((prev) => ({
        ...prev,
        [side]: { ...prev[side], ...patch },
      }));
    },
    [side]
  );

  const hasFrontPrint = Boolean(sides.front.image || sides.front.text.trim());
  const hasBackPrint = Boolean(sides.back.image || sides.back.text.trim());
  const bothSidesPrint = hasFrontPrint && hasBackPrint;

  const totalQty = useMemo(() => {
    if (orderMode === 'single') return Math.max(1, Number(singleQty) || 1);
    return Math.max(
      1,
      Object.values(bulkCounts).reduce((sum, n) => sum + (Number(n) || 0), 0)
    );
  }, [bulkCounts, orderMode, singleQty]);

  const bulkDiscountPct = useMemo(() => {
    if (totalQty >= 100) return 25;
    if (totalQty >= 50) return 18;
    if (totalQty >= 10) return 10;
    return 0;
  }, [totalQty]);

  const unitPrice = useMemo(() => {
    const base = fabric.price + (bothSidesPrint ? 199 : 0);
    return Math.round(base * (1 - bulkDiscountPct / 100));
  }, [bothSidesPrint, bulkDiscountPct, fabric.price]);

  const estimatedTotal = unitPrice * totalQty;

  const handleArtworkFile = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, { maxDim: 1200, keepTransparency: true });
      updateLayer({ image: dataUrl, imageName: file.name });
      showToast(`${side === 'front' ? 'Front' : 'Back'} artwork uploaded`);
    } catch (err) {
      showToast(err.message || 'Please upload a valid PNG, JPG or WebP');
    }
  };

  // Drag artwork directly inside printable box
  const handleArtPointerDown = (e) => {
    if (!activeLayer.image && !activeLayer.text.trim()) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const zone = printZoneRef.current;
    if (!zone) return;
    const rect = zone.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = activeLayer.x;
    const origY = activeLayer.y;
    setIsDraggingArtwork(true);

    const onMove = (ev) => {
      const dxPct = ((ev.clientX - startX) / Math.max(1, rect.width)) * 100;
      const dyPct = ((ev.clientY - startY) / Math.max(1, rect.height)) * 100;
      let nextX = Math.max(8, Math.min(92, origX + dxPct));
      let nextY = Math.max(8, Math.min(92, origY + dyPct));
      if (Math.abs(nextX - 50) < 2.2) nextX = 50;
      if (Math.abs(nextY - 40) < 2.2) nextY = 40;
      updateLayer({ x: Math.round(nextX * 10) / 10, y: Math.round(nextY * 10) / 10 });
    };

    const onUp = () => {
      setIsDraggingArtwork(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const applyPlacementPreset = (preset) => {
    if (preset === 'pocket') {
      updateLayer({ x: 66, y: 26, scale: 26, rotate: 0 });
    } else if (preset === 'center') {
      updateLayer({ x: 50, y: 36, scale: 52, rotate: 0 });
    } else if (preset === 'oversized') {
      updateLayer({ x: 50, y: 46, scale: 82, rotate: 0 });
    }
  };

  const renderCompositePng = async (targetSide = side) => {
    const layer = sides[targetSide];
    const canvas = document.createElement('canvas');
    canvas.width = 920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw tee silhouette
    ctx.save();
    ctx.scale(2, 2);
    const shirtPath = new Path2D(
      targetSide === 'front'
        ? 'M148 54 C178 96, 282 96, 312 54 L364 76 L432 184 L362 222 L338 172 L338 486 C272 496, 188 496, 122 486 L122 172 L98 222 L28 184 L96 76 Z'
        : 'M148 54 C190 70, 270 70, 312 54 L364 76 L432 184 L362 222 L338 172 L338 486 C272 496, 188 496, 122 486 L122 172 L98 222 L28 184 L96 76 Z'
    );
    ctx.fillStyle = teeColor.hex;
    ctx.strokeStyle = teeColor.stroke;
    ctx.lineWidth = 2.5;
    ctx.fill(shirtPath);
    ctx.stroke(shirtPath);
    ctx.restore();

    // Printable box coordinates mapped to 920x1080 canvas: x=[267..653], y=[248..767]
    const zx = 920 * 0.29;
    const zy = 1080 * 0.23;
    const zw = 920 * 0.42;
    const zh = 1080 * 0.48;
    const cx = zx + (layer.x / 100) * zw;
    const cy = zy + (layer.y / 100) * zh;
    const drawW = (layer.scale / 100) * zw;

    ctx.save();
    ctx.beginPath();
    ctx.rect(zx, zy, zw, zh);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotate * Math.PI) / 180);

    if (layer.image) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = layer.image;
      await new Promise((res) => {
        img.onload = res;
        img.onerror = res;
      });
      if (img.naturalWidth > 0) {
        const aspect = img.naturalHeight / img.naturalWidth;
        const drawH = drawW * aspect;
        if (layer.multiplyLightBg) ctx.globalCompositeOperation = 'multiply';
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    if (layer.text.trim()) {
      const fontMeta = TEXT_FONTS.find((f) => f.id === layer.fontId) || TEXT_FONTS[0];
      const fontPx = Math.max(18, Math.round(drawW * 0.16));
      ctx.font = `700 ${fontPx}px ${fontMeta.css}`;
      ctx.fillStyle = layer.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ty = layer.image ? drawW * 0.38 : 0;
      ctx.fillText(layer.text.trim(), 0, ty);
    }

    ctx.restore();
    return canvas.toDataURL('image/png');
  };

  const handleDownloadPreview = async () => {
    const dataUrl = await renderCompositePng(side);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `klikclothing-custom-${side}-${teeColor.id}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast(`Downloaded ${side} T-shirt mockup PNG`);
  };

  const handleAddCustomToBag = async () => {
    const previewImg = await renderCompositePng(hasFrontPrint ? 'front' : side);
    const sizeLabel =
      orderMode === 'single'
        ? singleSize
        : Object.entries(bulkCounts)
            .filter(([, q]) => q > 0)
            .map(([s, q]) => `${s}×${q}`)
            .join(', ') || 'Mixed';

    if (typeof addCustomPiece === 'function') {
      addCustomPiece({
        name: `Custom ${fabric.label.split(' ')[2] || 'Studio'} Tee (${teeColor.name})`,
        sizeLabel,
        price: unitPrice,
        qty: totalQty,
        image: previewImg,
      });
      showToast(`Added Custom Tee (${sizeLabel}) to bag`);
      openBag();
    }
  };

  const buildOrderBriefText = () => {
    const sizeSummary =
      orderMode === 'single'
        ? `${singleSize} × ${totalQty} pcs`
        : Object.entries(bulkCounts)
            .filter(([, q]) => q > 0)
            .map(([s, q]) => `${s}: ${q}`)
            .join(', ');

    return [
      `${site.brand.wordmark || 'Klikclothing'} — CUSTOM T-SHIRT PRODUCTION BRIEF`,
      `Fabric & Fit: ${fabric.label}`,
      `Shirt Colour: ${teeColor.name}`,
      `Size Breakdown: ${sizeSummary} (Total ${totalQty} pcs)`,
      `Front Print: ${hasFrontPrint ? `${sides.front.image ? 'Custom Graphic' : 'No graphic'}${sides.front.text ? ` + Text "${sides.front.text}"` : ''} · Scale ${sides.front.scale}% · ${sides.front.rotate}°` : 'None'}`,
      `Back Print: ${hasBackPrint ? `${sides.back.image ? 'Custom Graphic' : 'No graphic'}${sides.back.text ? ` + Text "${sides.back.text}"` : ''} · Scale ${sides.back.scale}% · ${sides.back.rotate}°` : 'None'}`,
      `Estimated Unit Price: ${INR.format(unitPrice)}${bulkDiscountPct ? ` (${bulkDiscountPct}% bulk discount applied)` : ''}`,
      `Estimated Total: ${INR.format(estimatedTotal)}`,
    ].join('\n');
  };

  const handleWhatsAppCustom = () => {
    const phone = (site.brand.phones?.[0] || '+91 86674 88669').replace(/\D/g, '');
    const msg = buildOrderBriefText();
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const fontCss = (TEXT_FONTS.find((f) => f.id === activeLayer.fontId) || TEXT_FONTS[0]).css;

  return (
    <div className="ct-page">
      <div className="ct-head">
        <div>
          <span className="ct-kicker">TIRUPPUR CUSTOM STUDIO · MADE TO ORDER</span>
          <h1 className="ct-title">Customise Your T-Shirt.</h1>
        </div>
        <p className="ct-lead">
          Upload artwork or type custom typography onto Front &amp; Back, test fabrics including our signature Tiruppur acid-wash finish, drag directly on the garment, and download or order in INR.
        </p>
      </div>

      <div className="ct-workspace">
        {/* LEFT: LIVE INTERACTIVE PREVIEW */}
        <section className="ct-preview-col" aria-label="Live T-shirt preview">
          <div className="ct-preview-bar">
            <span className="ct-kicker">LIVE T-SHIRT PREVIEW · {side.toUpperCase()}</span>
            <div className="ct-side-tabs" role="tablist" aria-label="T-shirt side">
              <button
                type="button"
                role="tab"
                aria-selected={side === 'front'}
                className={`ct-side-btn${side === 'front' ? ' is-active' : ''}`}
                onClick={() => setSide('front')}
              >
                FRONT {hasFrontPrint ? '•' : ''}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={side === 'back'}
                className={`ct-side-btn${side === 'back' ? ' is-active' : ''}`}
                onClick={() => setSide('back')}
              >
                BACK {hasBackPrint ? '•' : ''}
              </button>
            </div>
          </div>

          <div
            className={`ct-stage${dragOver ? ' is-dragover' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleArtworkFile(e.dataTransfer.files?.[0]);
            }}
          >
            <div className="ct-mockup">
              {/* Sculpted Garment SVG */}
              <svg
                ref={svgRef}
                className="ct-tee-svg"
                viewBox="0 0 460 540"
                role="img"
                aria-label={`${teeColor.name} ${side} T-shirt mockup`}
              >
                <defs>
                  <filter id="ct-acid-noise" x="0%" y="0%" width="100%" height="100%">
                    <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="7" result="noise" />
                    <feColorMatrix
                      type="matrix"
                      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.24 0"
                    />
                  </filter>
                  <linearGradient id="ct-fold-shade" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(0,0,0,0.12)" />
                    <stop offset="16%" stopColor="rgba(255,255,255,0.08)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0)" />
                    <stop offset="84%" stopColor="rgba(255,255,255,0.06)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.14)" />
                  </linearGradient>
                  <clipPath id="ct-shirt-clip">
                    <path d="M148 54 C178 96, 282 96, 312 54 L364 76 L432 184 L362 222 L338 172 L338 486 C272 496, 188 496, 122 486 L122 172 L98 222 L28 184 L96 76 Z" />
                  </clipPath>
                </defs>

                {/* Shadow under garment */}
                <ellipse cx="230" cy="508" rx="126" ry="12" fill="rgba(20, 16, 12, 0.14)" />

                {/* Main Tee Body */}
                <path
                  d={
                    side === 'front'
                      ? 'M148 54 C178 96, 282 96, 312 54 L364 76 L432 184 L362 222 L338 172 L338 486 C272 496, 188 496, 122 486 L122 172 L98 222 L28 184 L96 76 Z'
                      : 'M148 54 C190 70, 270 70, 312 54 L364 76 L432 184 L362 222 L338 172 L338 486 C272 496, 188 496, 122 486 L122 172 L98 222 L28 184 L96 76 Z'
                  }
                  fill={teeColor.hex}
                  stroke={teeColor.stroke}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />

                {/* Collar Back Inner Dip + Neck Rib */}
                {side === 'front' ? (
                  <>
                    <path
                      d="M148 54 C180 70, 280 70, 312 54 C282 96, 178 96, 148 54 Z"
                      fill={teeColor.rib}
                      stroke={teeColor.stroke}
                      strokeWidth="1.5"
                    />
                    <path
                      d="M140 60 C176 112, 284 112, 320 60"
                      fill="none"
                      stroke={teeColor.stroke}
                      strokeWidth="1.6"
                      opacity="0.7"
                    />
                  </>
                ) : (
                  <path
                    d="M142 60 C186 84, 274 84, 318 60"
                    fill="none"
                    stroke={teeColor.stroke}
                    strokeWidth="2"
                    opacity="0.75"
                  />
                )}

                {/* Acid-wash mineral overlay when acid-wash finish is selected */}
                {fabric.acid && (
                  <rect
                    x="0"
                    y="0"
                    width="460"
                    height="540"
                    clipPath="url(#ct-shirt-clip)"
                    filter="url(#ct-acid-noise)"
                    opacity={teeColor.isLight ? 0.24 : 0.72}
                  />
                )}

                {/* Soft Garment Contour Shading */}
                <rect
                  x="0"
                  y="0"
                  width="460"
                  height="540"
                  clipPath="url(#ct-shirt-clip)"
                  fill="url(#ct-fold-shade)"
                  opacity="0.45"
                />

                {/* Drop Shoulder & Cuff Stitching Lines */}
                <path
                  d="M122 172 L134 102 M338 172 L326 102 M122 474 C188 484, 272 484, 338 474"
                  fill="none"
                  stroke={teeColor.stroke}
                  strokeDasharray="3 3"
                  strokeWidth="1.3"
                  opacity="0.65"
                />
              </svg>

              {/* Dotted Printable Safe Box */}
              <div
                ref={printZoneRef}
                className={`ct-print-zone${isDraggingArtwork ? ' is-active' : ''}${
                  teeColor.isLight ? ' is-dark-guide' : ' is-light-guide'
                }`}
              >
                {isDraggingArtwork && (
                  <>
                    <span className="ct-guide-x" aria-hidden="true" />
                    <span className="ct-guide-y" aria-hidden="true" />
                  </>
                )}

                {(activeLayer.image || activeLayer.text.trim()) ? (
                  <div
                    className="ct-art-box"
                    style={{
                      left: `${activeLayer.x}%`,
                      top: `${activeLayer.y}%`,
                      width: `${activeLayer.scale}%`,
                      transform: `translate(-50%, -50%) rotate(${activeLayer.rotate}deg)`,
                    }}
                    onPointerDown={handleArtPointerDown}
                  >
                    {activeLayer.image && (
                      <img
                        src={activeLayer.image}
                        alt={`${side} artwork`}
                        draggable={false}
                        style={{
                          mixBlendMode: activeLayer.multiplyLightBg ? 'multiply' : 'normal',
                        }}
                      />
                    )}
                    {activeLayer.text.trim() && (
                      <span
                        className="ct-art-text"
                        style={{
                          color: activeLayer.textColor,
                          fontFamily: fontCss,
                          fontSize: `clamp(11px, ${Math.max(12, Math.round(activeLayer.scale * 0.36))}px, 34px)`,
                        }}
                      >
                        {activeLayer.text}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="ct-print-empty">
                    <span>Drop artwork here</span>
                    <small>Drag positioned prints anywhere inside box</small>
                  </div>
                )}
              </div>
            </div>

            <div className="ct-stage__foot">
              <span>
                {activeLayer.image || activeLayer.text.trim()
                  ? `Drag artwork inside the box · ${activeLayer.scale}% width · ${activeLayer.rotate}°`
                  : 'Upload PNG/JPG or type custom text to preview'}
              </span>
              <div className="ct-presets">
                <button type="button" onClick={() => applyPlacementPreset('center')}>Center</button>
                <button type="button" onClick={() => applyPlacementPreset('pocket')}>Left Pocket</button>
                <button type="button" onClick={() => applyPlacementPreset('oversized')}>Oversized</button>
                {(activeLayer.image || activeLayer.text.trim()) && (
                  <button
                    type="button"
                    onClick={() => updateLayer({ image: null, imageName: '', text: '' })}
                  >
                    Clear {side}
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="ct-disclaimer">
            Preview is for placement guidance. Final screen/DTF colour, acid-wash grain, and positioning are confirmed with {site.brand.wordmark} before Tiruppur production.
          </p>
        </section>

        {/* RIGHT: STUDIO CONTROLS */}
        <section className="ct-controls" aria-label="Customise controls">
          <div className="ct-ctrl-head">
            <h2>Studio Controls</h2>
            <button type="button" className="ct-link-btn" onClick={handleDownloadPreview}>
              Download Mockup PNG ↓
            </button>
          </div>

          {/* 1. Upload Artwork or Preset */}
          <div className="ct-block">
            <label className="ct-label" htmlFor="ct-file-input">
              1. Upload artwork ({side})
            </label>
            <div className="ct-file-row">
              <label className="ct-file-pick">
                <span>{activeLayer.imageName || 'Choose PNG / JPG / WebP'}</span>
                <input
                  id="ct-file-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleArtworkFile(e.target.files?.[0])}
                />
              </label>
              {activeLayer.image && (
                <button
                  type="button"
                  className="ct-chip-btn"
                  aria-pressed={activeLayer.multiplyLightBg}
                  onClick={() => updateLayer({ multiplyLightBg: !activeLayer.multiplyLightBg })}
                  title="Blend white image background into shirt"
                >
                  {activeLayer.multiplyLightBg ? 'White BG Hidden ✓' : 'Hide White BG'}
                </button>
              )}
            </div>
            <div className="ct-sample-row">
              <span className="ct-muted">Quick studio marks:</span>
              {PRESET_GRAPHICS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="ct-chip-btn"
                  onClick={() => updateLayer({ image: g.dataUrl, imageName: g.label, multiplyLightBg: false })}
                >
                  + {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Custom Typography Overlay */}
          <div className="ct-block">
            <label className="ct-label" htmlFor="ct-text-input">
              2. Add custom text ({side})
            </label>
            <div className="ct-text-row">
              <input
                id="ct-text-input"
                type="text"
                className="ct-input"
                placeholder="Type chest or back text e.g. KLIK 01"
                value={activeLayer.text}
                maxLength={32}
                onChange={(e) => updateLayer({ text: e.target.value })}
              />
              <select
                className="ct-select ct-select--sm"
                aria-label="Text font style"
                value={activeLayer.fontId}
                onChange={(e) => updateLayer({ fontId: e.target.value })}
              >
                {TEXT_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="ct-ink-row">
              <span className="ct-muted">Text ink:</span>
              {TEXT_INKS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  className={`ct-ink-dot${activeLayer.textColor === hex ? ' is-selected' : ''}`}
                  style={{ background: hex }}
                  aria-label={`Ink ${hex}`}
                  onClick={() => updateLayer({ textColor: hex })}
                />
              ))}
            </div>
          </div>

          {/* 3. Choose Fabric & T-shirt Colour */}
          <div className="ct-block">
            <span className="ct-label">3. Choose fabric &amp; T-shirt colour — {teeColor.name}</span>
            <div className="ct-swatches" role="radiogroup" aria-label="T-shirt colour">
              {TEE_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={teeColorId === c.id}
                  aria-label={c.name}
                  title={c.name}
                  className={`ct-swatch${teeColorId === c.id ? ' is-active' : ''}`}
                  onClick={() => setTeeColorId(c.id)}
                >
                  <span style={{ background: c.hex }} />
                </button>
              ))}
            </div>
            <div className="ct-fabric-row">
              {FABRICS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`ct-fabric-pill${fabricId === f.id ? ' is-active' : ''}`}
                  onClick={() => setFabricId(f.id)}
                >
                  <span>{f.label}</span>
                  <strong>{INR.format(f.price)}</strong>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Size & Rotation Sliders */}
          <div className="ct-sliders">
            <div className="ct-block">
              <div className="ct-slider-head">
                <label className="ct-label" htmlFor="ct-scale">4. Adjust design size</label>
                <span className="ct-val">{activeLayer.scale}%</span>
              </div>
              <input
                id="ct-scale"
                type="range"
                min="15"
                max="92"
                value={activeLayer.scale}
                onChange={(e) => updateLayer({ scale: Number(e.target.value) })}
              />
            </div>

            <div className="ct-block">
              <div className="ct-slider-head">
                <label className="ct-label" htmlFor="ct-rotate">5. Rotate design</label>
                <span className="ct-val">{activeLayer.rotate}°</span>
              </div>
              <input
                id="ct-rotate"
                type="range"
                min="-180"
                max="180"
                value={activeLayer.rotate}
                onChange={(e) => updateLayer({ rotate: Number(e.target.value) })}
              />
            </div>
          </div>

          {/* 5. Size & Bulk Breakdown + Live Pricing */}
          <div className="ct-block ct-order-box">
            <div className="ct-order-mode">
              <span className="ct-label" style={{ margin: 0 }}>6. Size &amp; Quantity</span>
              <div className="ct-mode-switch">
                <button
                  type="button"
                  className={orderMode === 'single' ? 'is-active' : ''}
                  onClick={() => setOrderMode('single')}
                >
                  Single Size
                </button>
                <button
                  type="button"
                  className={orderMode === 'bulk' ? 'is-active' : ''}
                  onClick={() => setOrderMode('bulk')}
                >
                  Bulk Split
                </button>
              </div>
            </div>

            {orderMode === 'single' ? (
              <div className="ct-single-row">
                <label className="ct-field-col">
                  <span>T-shirt size</span>
                  <select
                    className="ct-select"
                    value={singleSize}
                    onChange={(e) => setSingleSize(e.target.value)}
                  >
                    {SIZES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label className="ct-field-col">
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="1"
                    max="5000"
                    className="ct-input"
                    value={singleQty}
                    onChange={(e) => setSingleQty(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
              </div>
            ) : (
              <div className="ct-bulk-grid">
                {SIZES.map((s) => (
                  <label key={s} className="ct-bulk-cell">
                    <span>{s}</span>
                    <input
                      type="number"
                      min="0"
                      max="2000"
                      value={bulkCounts[s]}
                      onChange={(e) =>
                        setBulkCounts((prev) => ({
                          ...prev,
                          [s]: Math.max(0, Number(e.target.value) || 0),
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            )}

            <div className="ct-summary">
              <div>
                <span className="ct-kicker">
                  {totalQty} {totalQty === 1 ? 'PIECE' : 'PIECES'} · {INR.format(unitPrice)} / PC
                  {bothSidesPrint ? ' (FRONT + BACK)' : ''}
                </span>
                {bulkDiscountPct > 0 && (
                  <span className="ct-discount-badge">{bulkDiscountPct}% Bulk Savings Active</span>
                )}
              </div>
              <strong className="ct-total">{INR.format(estimatedTotal)}</strong>
            </div>

            <div className="ct-cta-row">
              <button type="button" className="ct-cta ct-cta--primary" onClick={handleAddCustomToBag}>
                Save Custom Tee to Bag →
              </button>
              <button type="button" className="ct-cta ct-cta--accent" onClick={handleWhatsAppCustom}>
                Order / Quote on WhatsApp ↗
              </button>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
