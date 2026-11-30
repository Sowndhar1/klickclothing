import { useEffect, useMemo, useState } from 'react';
import { useSite } from '../context/SiteContext';
import { useBag } from '../context/BagContext';
import { Link } from '../context/RouterContext';
import { buildVariantsForSizes, fileToDataUrl } from '../utils/imageUpload';
import Footer from '../components/Footer';
import '../styles/admin.css';

const TABS = [
  { id: 'costumes', label: '01 Costumes & Products' },
  { id: 'runway', label: '02 Style Looks' },
  { id: 'brand', label: '03 Brand & Nav' },
  { id: 'landing', label: '04 Landing Page' },
  { id: 'about', label: '05 About Us' },
];

export default function AdminPage() {
  const {
    site,
    lastSavedAt,
    itemsById,
    updateSite,
    resetSection,
    resetAll,
    exportJson,
    importJson,
  } = useSite();
  const { showToast } = useBag();

  const [tab, setTab] = useState('costumes');
  const [selectedProdId, setSelectedProdId] = useState(() => site.catalog.items[0]?.id || '');
  const [selectedLookIdx, setSelectedLookIdx] = useState(0);
  const [activePinIdx, setActivePinIdx] = useState(0);
  const [sizeInput, setSizeInput] = useState('');
  const [dragZone, setDragZone] = useState(null);
  const [draggingPin, setDraggingPin] = useState(false);

  useEffect(() => {
    document.title = `Admin Studio — ${site.brand.wordmark}`;
  }, [site.brand.wordmark]);

  const activeProduct = useMemo(
    () => site.catalog.items.find((it) => it.id === selectedProdId) || site.catalog.items[0],
    [selectedProdId, site.catalog.items]
  );

  useEffect(() => {
    if (activeProduct) {
      setSizeInput((activeProduct.sizes || []).join(', '));
    }
  }, [activeProduct?.id]);

  const safeLookIdx = Math.min(selectedLookIdx, Math.max(0, site.catalog.looks.length - 1));
  const activeLook = site.catalog.looks[safeLookIdx] || site.catalog.looks[0];

  /* -------------------- COSTUMES CRUD -------------------- */
  const updateProduct = (prodId, patch) => {
    updateSite((prev) => ({
      ...prev,
      catalog: {
        ...prev.catalog,
        items: prev.catalog.items.map((it) => (it.id === prodId ? { ...it, ...patch } : it)),
      },
    }));
  };

  const processProductFile = async (file, prodId) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, { maxDim: 900, quality: 0.9 });
      updateProduct(prodId, { image: dataUrl });
      showToast('Costume image uploaded');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUploadProductImg = (e, prodId) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    processProductFile(file, prodId);
  };

  const handleDuplicateCostume = (prod) => {
    const id = `costume-${Date.now().toString(36)}`;
    const copy = {
      ...structuredClone(prod),
      id,
      name: `${prod.name} (Copy)`,
      variants: buildVariantsForSizes(prod.sizes),
      url: `https://klickclothing.com/products/${id}`,
    };
    updateSite((prev) => ({
      ...prev,
      catalog: { ...prev.catalog, items: [...prev.catalog.items, copy] },
    }));
    setSelectedProdId(id);
    showToast('Costume duplicated');
  };

  const handleAddCostume = () => {
    const num = site.catalog.items.length + 1;
    const id = `costume-${Date.now().toString(36)}`;
    const defaultImg = site.catalog.items[0]?.image || '';
    const sizes = ['S', 'M', 'L', 'XL'];
    const newItem = {
      id,
      name: `New Costume Piece ${num}`,
      category: 'apparel',
      tag: 'New',
      type: site.brand.wordmark || 'Klikclothing',
      legend: 'Size',
      price: 899,
      image: defaultImg,
      width: 400,
      height: 500,
      sheetH: 200,
      sizes,
      variants: buildVariantsForSizes(sizes),
      url: 'https://klickclothing.com/products/' + id,
    };
    updateSite((prev) => ({
      ...prev,
      catalog: {
        ...prev.catalog,
        items: [...prev.catalog.items, newItem],
      },
    }));
    setSelectedProdId(id);
    showToast('New costume added');
  };

  const handleDeleteCostume = (prodId) => {
    if (site.catalog.items.length <= 1) {
      showToast('Keep at least 1 product in the catalog');
      return;
    }
    const remaining = site.catalog.items.filter((it) => it.id !== prodId);
    const fallbackId = remaining[0].id;
    updateSite((prev) => ({
      ...prev,
      catalog: {
        ...prev.catalog,
        items: remaining,
        looks: prev.catalog.looks.map((lk) => ({
          ...lk,
          products: lk.products.map((pid) => (pid === prodId ? fallbackId : pid)),
        })),
      },
    }));
    setSelectedProdId(fallbackId);
    showToast('Costume removed');
  };

  const applySizes = (prod, rawText) => {
    setSizeInput(rawText);
    const sizes = rawText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (sizes.length === 0) return;
    updateProduct(prod.id, {
      sizes,
      variants: buildVariantsForSizes(sizes, prod.variants),
    });
  };

  /* -------------------- RUNWAY LOOKS CRUD -------------------- */
  const updateLook = (lookIdx, patch) => {
    updateSite((prev) => ({
      ...prev,
      catalog: {
        ...prev.catalog,
        looks: prev.catalog.looks.map((lk, idx) => (idx === lookIdx ? { ...lk, ...patch } : lk)),
      },
    }));
  };

  const processLookFile = async (file, lookIdx) => {
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, { maxDim: 1440, quality: 0.9 });
      updateLook(lookIdx, { model640: dataUrl, model1080: dataUrl });
      showToast('Runway look image uploaded');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUploadLookImg = (e, lookIdx) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    processLookFile(file, lookIdx);
  };

  const handleDuplicateLook = (look) => {
    const copy = {
      ...structuredClone(look),
      key: `look_${Date.now().toString(36)}`,
      name: `${look.name} (Copy)`,
    };
    const nextIdx = site.catalog.looks.length;
    updateSite((prev) => ({
      ...prev,
      catalog: { ...prev.catalog, looks: [...prev.catalog.looks, copy] },
    }));
    setSelectedLookIdx(nextIdx);
    showToast('Runway look duplicated');
  };

  const handleAddLook = () => {
    const firstProd = site.catalog.items[0]?.id;
    const secondProd = site.catalog.items[1]?.id || firstProd;
    const thirdProd = site.catalog.items[2]?.id || firstProd;
    const newLook = {
      key: `look_${Date.now().toString(36)}`,
      name: `New Look ${site.catalog.looks.length + 1}`,
      description: 'Custom seasonal silhouette uploaded via Admin Studio.',
      model640: site.catalog.looks[0]?.model640 || '',
      model1080: site.catalog.looks[0]?.model1080 || '',
      products: [firstProd, secondProd, thirdProd].filter(Boolean),
      tags: ['New', null, null],
      pins: [
        { name: itemsById[firstProd]?.name || 'Piece 1', x: 50, y: 28 },
        { name: itemsById[secondProd]?.name || 'Piece 2', x: 48, y: 58 },
        { name: itemsById[thirdProd]?.name || 'Piece 3', x: 45, y: 88 },
      ],
    };
    const nextIdx = site.catalog.looks.length;
    updateSite((prev) => ({
      ...prev,
      catalog: {
        ...prev.catalog,
        looks: [...prev.catalog.looks, newLook],
      },
    }));
    setSelectedLookIdx(nextIdx);
    showToast('New runway look added');
  };

  const handleDeleteLook = (lookIdx) => {
    if (site.catalog.looks.length <= 2) {
      showToast('Keep at least 2 looks for the 3D Runway ring');
      return;
    }
    updateSite((prev) => ({
      ...prev,
      catalog: {
        ...prev.catalog,
        looks: prev.catalog.looks.filter((_, idx) => idx !== lookIdx),
      },
    }));
    setSelectedLookIdx(Math.max(0, lookIdx - 1));
    showToast('Runway look deleted');
  };

  const handleMoveLook = (lookIdx, dir) => {
    const target = lookIdx + dir;
    if (target < 0 || target >= site.catalog.looks.length) return;
    updateSite((prev) => {
      const nextLooks = [...prev.catalog.looks];
      const [moved] = nextLooks.splice(lookIdx, 1);
      nextLooks.splice(target, 0, moved);
      return {
        ...prev,
        catalog: { ...prev.catalog, looks: nextLooks },
      };
    });
    setSelectedLookIdx(target);
  };

  const setPinFromPointer = (e, forcedPinIdx = activePinIdx) => {
    if (!activeLook) return;
    const pins = [...(activeLook.pins || [])];
    if (pins.length === 0) return;
    const pinIdx = Math.min(forcedPinIdx, pins.length - 1);
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100)));
    const y = Math.round(Math.max(5, Math.min(95, ((e.clientY - rect.top) / rect.height) * 100)));
    pins[pinIdx] = { ...pins[pinIdx], x, y };
    updateLook(safeLookIdx, { pins });
  };

  /* -------------------- LOGO & FEATURE UPLOADS -------------------- */
  const handleUploadLogo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, { maxDim: 640, quality: 0.94 });
      updateSite((prev) => ({
        ...prev,
        brand: { ...prev.brand, logo: dataUrl },
      }));
      showToast('Site logo updated');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleUploadLandingFeatureImg = async (e, sideKey) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, { maxDim: 1200, quality: 0.9 });
      updateSite((prev) => ({
        ...prev,
        landing: {
          ...prev.landing,
          [sideKey]: { ...prev.landing[sideKey], image: dataUrl },
        },
      }));
      showToast('Feature image updated');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importJson(String(reader.result));
        showToast('Backup restored across site');
      } catch {
        showToast('Invalid backup JSON file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="ad-page">
      {/* Top Studio Header */}
      <div className="ad-top">
        <div>
          <span className="ad-kicker">SITE CONTROL · UNIVERSAL ADMIN STUDIO</span>
          <h1 className="ad-title">Manage Everything Live.</h1>
          <p className="ad-sub">
            Upload costumes &amp; lookbook model images, adjust numbered pins, edit copy, logo, prices, and About Us details. Changes persist automatically in your browser and update every page live.
          </p>
        </div>

        <div className="ad-top__actions">
          <span className="ad-status">
            {lastSavedAt
              ? `Saved · ${new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
              : `${site.catalog.looks.length} Looks · ${site.catalog.items.length} Costumes`}
          </span>
          <Link className="ad-btn ad-btn--ghost" to="/looks">
            Preview Looks ↗
          </Link>
          <button type="button" className="ad-btn ad-btn--ghost" onClick={exportJson}>
            Export Backup
          </button>
          <label className="ad-file-btn">
            Import Backup
            <input type="file" accept="application/json" onChange={handleImportBackup} />
          </label>
          <button
            type="button"
            className="ad-btn ad-btn--danger"
            onClick={() => {
              if (window.confirm('Reset all pages, images, and products back to factory defaults?')) {
                resetAll();
                showToast('Site restored to defaults');
              }
            }}
          >
            Reset All
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="ad-tabs" role="tablist" aria-label="Admin sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            className="ad-tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="ad-body">
        {/* TAB 1: COSTUMES & PRODUCTS */}
        {tab === 'costumes' && (
          <>
            <div className="ad-sec-head">
              <div>
                <span className="ad-kicker">COLLECTION CATALOG · {site.catalog.items.length} ITEMS</span>
                <h2 className="ad-sec-title">Edit Costumes &amp; Upload Pieces</h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ad-btn ad-btn--ghost"
                  onClick={() => {
                    resetSection('catalog');
                    showToast('Catalog reset to defaults');
                  }}
                >
                  Reset Catalog
                </button>
                <button type="button" className="ad-btn" onClick={handleAddCostume}>
                  + Add New Costume
                </button>
              </div>
            </div>

            <div className="ad-workspace">
              <div className="ad-list" role="listbox" aria-label="Select costume to edit">
                {site.catalog.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`ad-list-item${activeProduct?.id === item.id ? ' is-active' : ''}`}
                    onClick={() => setSelectedProdId(item.id)}
                  >
                    <div className="ad-list-thumb">
                      <img src={item.image} alt="" />
                    </div>
                    <div className="ad-list-meta">
                      <span className="ad-kicker">{item.category}</span>
                      <span className="ad-list-name">{item.name}</span>
                    </div>
                    <span className="ad-kicker">₹{Number(item.price).toLocaleString('en-IN')}</span>
                  </button>
                ))}
              </div>

              {activeProduct && (
                <div className="ad-editor">
                  <div className="ad-editor__head">
                    <div>
                      <span className="ad-kicker">ID: {activeProduct.id}</span>
                      <h3>{activeProduct.name}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="ad-btn ad-btn--ghost"
                        onClick={() => handleDuplicateCostume(activeProduct)}
                      >
                        Duplicate Costume
                      </button>
                      <button
                        type="button"
                        className="ad-btn ad-btn--danger"
                        onClick={() => handleDeleteCostume(activeProduct.id)}
                      >
                        Delete Costume
                      </button>
                    </div>
                  </div>

                  {/* Costume Image Uploader (Click or Drag & Drop) */}
                  <div
                    className={`ad-upload-box${dragZone === 'prod' ? ' is-dragover' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragZone('prod');
                    }}
                    onDragLeave={() => setDragZone(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragZone(null);
                      processProductFile(e.dataTransfer.files?.[0], activeProduct.id);
                    }}
                  >
                    <div className="ad-upload-preview">
                      <img src={activeProduct.image} alt={activeProduct.name} />
                    </div>
                    <div className="ad-upload-controls">
                      <span className="ad-kicker">DRAG &amp; DROP IMAGE HERE OR BROWSE (PNG / WEBP / JPG)</span>
                      <div className="ad-upload-row">
                        <label className="ad-file-btn">
                          Upload Costume Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadProductImg(e, activeProduct.id)}
                          />
                        </label>
                      </div>
                      <div className="ad-field">
                        <label htmlFor="prod-img-url">Or Image URL</label>
                        <input
                          id="prod-img-url"
                          className="ad-input"
                          value={activeProduct.image}
                          onChange={(e) => updateProduct(activeProduct.id, { image: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="ad-grid-2">
                    <div className="ad-field">
                      <label htmlFor="prod-name">Costume Name</label>
                      <input
                        id="prod-name"
                        className="ad-input"
                        value={activeProduct.name}
                        onChange={(e) => updateProduct(activeProduct.id, { name: e.target.value })}
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="prod-price">Price (INR ₹)</label>
                      <input
                        id="prod-price"
                        type="number"
                        min="0"
                        step="0.01"
                        className="ad-input"
                        value={activeProduct.price}
                        onChange={(e) =>
                          updateProduct(activeProduct.id, { price: Number(e.target.value) || 0 })
                        }
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="prod-cat">Category</label>
                      <input
                        id="prod-cat"
                        className="ad-input"
                        value={activeProduct.category}
                        onChange={(e) =>
                          updateProduct(activeProduct.id, {
                            category: e.target.value.toLowerCase().trim() || 'apparel',
                          })
                        }
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="prod-tag">Badge Tag (e.g. New or blank)</label>
                      <input
                        id="prod-tag"
                        className="ad-input"
                        value={activeProduct.tag || ''}
                        onChange={(e) =>
                          updateProduct(activeProduct.id, { tag: e.target.value.trim() || null })
                        }
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="prod-type">Vendor Label</label>
                      <input
                        id="prod-type"
                        className="ad-input"
                        value={activeProduct.type}
                        onChange={(e) => updateProduct(activeProduct.id, { type: e.target.value })}
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="prod-legend">Size Picker Legend</label>
                      <input
                        id="prod-legend"
                        className="ad-input"
                        value={activeProduct.legend}
                        onChange={(e) => updateProduct(activeProduct.id, { legend: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="ad-grid-2">
                    <div className="ad-field">
                      <label htmlFor="prod-sizes">Sizes (comma separated)</label>
                      <input
                        id="prod-sizes"
                        className="ad-input"
                        value={sizeInput}
                        onChange={(e) => applySizes(activeProduct, e.target.value)}
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="prod-url">Product Link URL</label>
                      <input
                        id="prod-url"
                        className="ad-input"
                        value={activeProduct.url}
                        onChange={(e) => updateProduct(activeProduct.id, { url: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 2: STYLE LOOKS */}
        {tab === 'runway' && (
          <>
            <div className="ad-sec-head">
              <div>
                <span className="ad-kicker">3D LOOKBOOK &amp; LIGHTBOX · {site.catalog.looks.length} LOOKS</span>
                <h2 className="ad-sec-title">Style Looks, Images &amp; Pins</h2>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ad-btn ad-btn--ghost"
                  onClick={() => {
                    resetSection('runway');
                    showToast('Looks settings reset');
                  }}
                >
                  Reset Looks Settings
                </button>
                <button type="button" className="ad-btn" onClick={handleAddLook}>
                  + Add Look
                </button>
              </div>
            </div>

            {/* Global Lookbook Controls */}
            <div className="ad-card-block">
              <div className="ad-grid-2">
                <div className="ad-field">
                  <label htmlFor="rw-title">Looks Page Heading</label>
                  <input
                    id="rw-title"
                    className="ad-input"
                    value={site.runway.title}
                    onChange={(e) =>
                      updateSite((p) => ({ ...p, runway: { ...p.runway, title: e.target.value } }))
                    }
                  />
                </div>
                <div className="ad-grid-2">
                  <div className="ad-field">
                    <label htmlFor="rw-speed">Autoplay Speed (ms)</label>
                    <input
                      id="rw-speed"
                      type="number"
                      min="1500"
                      step="500"
                      className="ad-input"
                      value={site.runway.autoplaySpeedMs}
                      onChange={(e) =>
                        updateSite((p) => ({
                          ...p,
                          runway: { ...p.runway, autoplaySpeedMs: Number(e.target.value) || 5000 },
                        }))
                      }
                    />
                  </div>
                  <div className="ad-field">
                    <label htmlFor="rw-disc">Bundle Discount (%)</label>
                    <input
                      id="rw-disc"
                      type="number"
                      min="0"
                      max="80"
                      className="ad-input"
                      value={site.runway.bundleDiscountPct}
                      onChange={(e) =>
                        updateSite((p) => ({
                          ...p,
                          runway: { ...p.runway, bundleDiscountPct: Number(e.target.value) || 0 },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
              <div className="ad-field">
                <label htmlFor="rw-sub">Looks Subtitle</label>
                <input
                  id="rw-sub"
                  className="ad-input"
                  value={site.runway.subtitle}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, runway: { ...p.runway, subtitle: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div className="ad-workspace">
              <div className="ad-list">
                {site.catalog.looks.map((lk, idx) => (
                  <button
                    key={lk.key}
                    type="button"
                    className={`ad-list-item${idx === safeLookIdx ? ' is-active' : ''}`}
                    onClick={() => {
                      setSelectedLookIdx(idx);
                      setActivePinIdx(0);
                    }}
                  >
                    <div className="ad-list-thumb">
                      <img src={lk.model640} alt="" />
                    </div>
                    <div className="ad-list-meta">
                      <span className="ad-kicker">LOOK {String(idx + 1).padStart(2, '0')}</span>
                      <span className="ad-list-name">{lk.name}</span>
                    </div>
                    <span className="ad-kicker">{lk.products.length} pcs</span>
                  </button>
                ))}
              </div>

              {activeLook && (
                <div className="ad-editor">
                  <div className="ad-editor__head">
                    <div>
                      <span className="ad-kicker">LOOK {String(safeLookIdx + 1).padStart(2, '0')}</span>
                      <h3>{activeLook.name}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="ad-btn ad-btn--ghost"
                        disabled={safeLookIdx === 0}
                        onClick={() => handleMoveLook(safeLookIdx, -1)}
                      >
                        ↑ Move Up
                      </button>
                      <button
                        type="button"
                        className="ad-btn ad-btn--ghost"
                        disabled={safeLookIdx === site.catalog.looks.length - 1}
                        onClick={() => handleMoveLook(safeLookIdx, 1)}
                      >
                        ↓ Move Down
                      </button>
                      <button
                        type="button"
                        className="ad-btn ad-btn--ghost"
                        onClick={() => handleDuplicateLook(activeLook)}
                      >
                        Duplicate
                      </button>
                      <button
                        type="button"
                        className="ad-btn ad-btn--danger"
                        onClick={() => handleDeleteLook(safeLookIdx)}
                      >
                        Delete Look
                      </button>
                    </div>
                  </div>

                  {/* Model Upload (Click or Drag & Drop) */}
                  <div
                    className={`ad-upload-box${dragZone === 'look' ? ' is-dragover' : ''}`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragZone('look');
                    }}
                    onDragLeave={() => setDragZone(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragZone(null);
                      processLookFile(e.dataTransfer.files?.[0], safeLookIdx);
                    }}
                  >
                    <div className="ad-upload-preview">
                      <img src={activeLook.model640} alt={activeLook.name} />
                    </div>
                    <div className="ad-upload-controls">
                      <span className="ad-kicker">DRAG &amp; DROP FULL-BODY RUNWAY IMAGE OR BROWSE</span>
                      <div className="ad-upload-row">
                        <label className="ad-file-btn">
                          Upload Model Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadLookImg(e, safeLookIdx)}
                          />
                        </label>
                      </div>
                      <div className="ad-grid-2">
                        <div className="ad-field">
                          <label htmlFor="lk-640">Stage Image (640w / Data URL)</label>
                          <input
                            id="lk-640"
                            className="ad-input"
                            value={activeLook.model640}
                            onChange={(e) => updateLook(safeLookIdx, { model640: e.target.value })}
                          />
                        </div>
                        <div className="ad-field">
                          <label htmlFor="lk-1080">HD Image (1080w / Data URL)</label>
                          <input
                            id="lk-1080"
                            className="ad-input"
                            value={activeLook.model1080}
                            onChange={(e) => updateLook(safeLookIdx, { model1080: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="ad-grid-2">
                    <div className="ad-field">
                      <label htmlFor="lk-name">Look Title</label>
                      <input
                        id="lk-name"
                        className="ad-input"
                        value={activeLook.name}
                        onChange={(e) => updateLook(safeLookIdx, { name: e.target.value })}
                      />
                    </div>
                    <div className="ad-field">
                      <label htmlFor="lk-desc">Look Description</label>
                      <input
                        id="lk-desc"
                        className="ad-input"
                        value={activeLook.description}
                        onChange={(e) => updateLook(safeLookIdx, { description: e.target.value })}
                      />
                    </div>
                  </div>

                  {/* Pieces Linked to Look */}
                  <div className="ad-subcard">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="ad-kicker">LINKED COSTUMES ({activeLook.products.length})</span>
                      <button
                        type="button"
                        className="ad-btn ad-btn--ghost"
                        onClick={() => {
                          const nextProd = site.catalog.items[0]?.id;
                          if (!nextProd) return;
                          updateLook(safeLookIdx, {
                            products: [...activeLook.products, nextProd],
                            tags: [...(activeLook.tags || []), null],
                          });
                        }}
                      >
                        + Add Piece Slot
                      </button>
                    </div>
                    {activeLook.products.map((pid, ci) => (
                      <div className="ad-grid-3" key={ci} style={{ alignItems: 'end' }}>
                        <div className="ad-field">
                          <label>Piece 0{ci + 1}</label>
                          <select
                            className="ad-select"
                            value={pid}
                            onChange={(e) => {
                              const nextProds = [...activeLook.products];
                              nextProds[ci] = e.target.value;
                              updateLook(safeLookIdx, { products: nextProds });
                            }}
                          >
                            {site.catalog.items.map((it) => (
                              <option key={it.id} value={it.id}>
                                {it.name} (₹{Number(it.price).toLocaleString('en-IN')})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="ad-field">
                          <label>Piece Tag (e.g. New)</label>
                          <input
                            className="ad-input"
                            value={activeLook.tags?.[ci] || ''}
                            onChange={(e) => {
                              const nextTags = [...(activeLook.tags || [])];
                              nextTags[ci] = e.target.value.trim() || null;
                              updateLook(safeLookIdx, { tags: nextTags });
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          className="ad-btn ad-btn--danger"
                          disabled={activeLook.products.length <= 1}
                          onClick={() => {
                            const nextProds = activeLook.products.filter((_, i) => i !== ci);
                            const nextTags = (activeLook.tags || []).filter((_, i) => i !== ci);
                            updateLook(safeLookIdx, { products: nextProds, tags: nextTags });
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Pin Studio */}
                  <div className="ad-pin-studio">
                    <div>
                      <span className="ad-kicker" style={{ marginBottom: 8 }}>
                        DRAG OR CLICK MODEL TO POSITION PIN {activePinIdx + 1}
                      </span>
                      <div
                        className="ad-pin-canvas"
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          setDraggingPin(true);
                          setPinFromPointer(e);
                        }}
                        onPointerMove={(e) => {
                          if (draggingPin) setPinFromPointer(e);
                        }}
                        onPointerUp={(e) => {
                          if (draggingPin) {
                            setDraggingPin(false);
                            try { e.currentTarget.releasePointerCapture(e.pointerId); } catch {}
                          }
                        }}
                        onPointerCancel={() => setDraggingPin(false)}
                      >
                        <img src={activeLook.model640} alt={activeLook.name} />
                        {(activeLook.pins || []).map((pin, pIdx) => (
                          <button
                            key={pIdx}
                            type="button"
                            className={`ad-pin-dot${activePinIdx === pIdx ? ' is-active' : ''}`}
                            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setActivePinIdx(pIdx);
                              setDraggingPin(true);
                            }}
                          >
                            {pIdx + 1}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="ad-pin-list">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="ad-kicker">NUMBERED PINS · SELECT &amp; CLICK IMAGE</span>
                        <button
                          type="button"
                          className="ad-btn ad-btn--ghost"
                          onClick={() => {
                            const pins = [...(activeLook.pins || [])];
                            pins.push({ name: 'New Piece Pin', x: 50, y: 50 });
                            updateLook(safeLookIdx, { pins });
                            setActivePinIdx(pins.length - 1);
                          }}
                        >
                          + Add Pin
                        </button>
                      </div>

                      {(activeLook.pins || []).map((pin, pIdx) => (
                        <div
                          key={pIdx}
                          className={`ad-pin-row${activePinIdx === pIdx ? ' is-active' : ''}`}
                          onClick={() => setActivePinIdx(pIdx)}
                        >
                          <span className="ad-kicker">#{pIdx + 1}</span>
                          <input
                            className="ad-input"
                            value={pin.name}
                            aria-label={`Pin ${pIdx + 1} label`}
                            onChange={(e) => {
                              const pins = [...activeLook.pins];
                              pins[pIdx] = { ...pins[pIdx], name: e.target.value };
                              updateLook(safeLookIdx, { pins });
                            }}
                          />
                          <input
                            type="number"
                            min="0"
                            max="100"
                            className="ad-input"
                            value={pin.x}
                            aria-label={`Pin ${pIdx + 1} X`}
                            onChange={(e) => {
                              const pins = [...activeLook.pins];
                              pins[pIdx] = { ...pins[pIdx], x: Number(e.target.value) || 0 };
                              updateLook(safeLookIdx, { pins });
                            }}
                          />
                          <input
                            type="number"
                            min="0"
                            max="100"
                            className="ad-input"
                            value={pin.y}
                            aria-label={`Pin ${pIdx + 1} Y`}
                            onChange={(e) => {
                              const pins = [...activeLook.pins];
                              pins[pIdx] = { ...pins[pIdx], y: Number(e.target.value) || 0 };
                              updateLook(safeLookIdx, { pins });
                            }}
                          />
                          <button
                            type="button"
                            className="ad-btn ad-btn--danger"
                            disabled={activeLook.pins.length <= 1}
                            onClick={(e) => {
                              e.stopPropagation();
                              const pins = activeLook.pins.filter((_, i) => i !== pIdx);
                              updateLook(safeLookIdx, { pins });
                              setActivePinIdx(0);
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* TAB 3: BRAND & NAV */}
        {tab === 'brand' && (
          <div className="ad-card-block">
            <div className="ad-sec-head">
              <div>
                <span className="ad-kicker">IDENTITY · HEADER &amp; FOOTER</span>
                <h2 className="ad-sec-title">Brand Logo, Navigation &amp; Footer</h2>
              </div>
              <button
                type="button"
                className="ad-btn ad-btn--ghost"
                onClick={() => {
                  resetSection('brand');
                  resetSection('nav');
                  showToast('Brand & Navigation reset');
                }}
              >
                Reset Brand &amp; Nav
              </button>
            </div>

            <div className="ad-upload-box">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="ad-upload-preview ad-upload-preview--logo">
                  <img src={site.brand.logo} alt="Logo light preview" />
                </div>
                <div className="ad-upload-preview ad-upload-preview--logo ad-upload-preview--dark">
                  <img src={site.brand.logo} alt="Logo dark preview" />
                </div>
              </div>
              <div className="ad-upload-controls">
                <span className="ad-kicker">ACTIVE SITE LOGO (LIGHT &amp; DARK SWATCHES)</span>
                <div className="ad-upload-row">
                  <label className="ad-file-btn">
                    Upload New Logo
                    <input type="file" accept="image/*" onChange={handleUploadLogo} />
                  </label>
                </div>
                <div className="ad-field">
                  <label htmlFor="br-word">Brand Wordmark</label>
                  <input
                    id="br-word"
                    className="ad-input"
                    value={site.brand.wordmark}
                    onChange={(e) =>
                      updateSite((p) => ({ ...p, brand: { ...p.brand, wordmark: e.target.value } }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="ad-grid-3">
              {['homeLabel', 'runwayLabel', 'collectionLabel', 'aboutLabel', 'adminLabel'].map((k) => (
                <div className="ad-field" key={k}>
                  <label>{k.replace('Label', '')} Nav Label</label>
                  <input
                    className="ad-input"
                    value={site.nav[k]}
                    onChange={(e) =>
                      updateSite((p) => ({ ...p, nav: { ...p.nav, [k]: e.target.value } }))
                    }
                  />
                </div>
              ))}
              <div className="ad-field">
                <label>Footer Short Address</label>
                <input
                  className="ad-input"
                  value={site.brand.shortAddress}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      brand: { ...p.brand, shortAddress: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>Footer Brand Description</label>
                <textarea
                  className="ad-textarea"
                  value={site.brand.footerCopy}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, brand: { ...p.brand, footerCopy: e.target.value } }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Phone Numbers (comma separated)</label>
                <input
                  className="ad-input"
                  value={(site.brand.phones || []).join(', ')}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      brand: {
                        ...p.brand,
                        phones: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                />
              </div>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>Footer Copyright</label>
                <input
                  className="ad-input"
                  value={site.brand.copyright}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, brand: { ...p.brand, copyright: e.target.value } }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Footer Bottom Note</label>
                <input
                  className="ad-input"
                  value={site.brand.footerNote}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, brand: { ...p.brand, footerNote: e.target.value } }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LANDING PAGE */}
        {tab === 'landing' && (
          <div className="ad-card-block">
            <div className="ad-sec-head">
              <div>
                <span className="ad-kicker">STOREFRONT HOME · LANDING PAGE</span>
                <h2 className="ad-sec-title">Edit Landing Hero, Sections &amp; Imagery</h2>
              </div>
              <button
                type="button"
                className="ad-btn ad-btn--ghost"
                onClick={() => {
                  resetSection('landing');
                  showToast('Landing page reset');
                }}
              >
                Reset Landing Page
              </button>
            </div>

            <div className="ad-grid-3">
              <div className="ad-field">
                <label>Hero Eyebrow</label>
                <input
                  className="ad-input"
                  value={site.landing.heroKicker}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, heroKicker: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Hero Headline Line 1</label>
                <input
                  className="ad-input"
                  value={site.landing.heroTitleLine1}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, heroTitleLine1: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Hero Headline Line 2</label>
                <input
                  className="ad-input"
                  value={site.landing.heroTitleLine2}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, heroTitleLine2: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div className="ad-field">
              <label>Hero Subtitle</label>
              <textarea
                className="ad-textarea"
                value={site.landing.heroSub}
                onChange={(e) =>
                  updateSite((p) => ({
                    ...p,
                    landing: { ...p.landing, heroSub: e.target.value },
                  }))
                }
              />
            </div>

            <div className="ad-grid-3">
              <div className="ad-field">
                <label>Primary CTA Button</label>
                <input
                  className="ad-input"
                  value={site.landing.heroPrimaryCta}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, heroPrimaryCta: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Secondary CTA Button</label>
                <input
                  className="ad-input"
                  value={site.landing.heroSecondaryCta}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, heroSecondaryCta: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Background Kinetic Watermark</label>
                <input
                  className="ad-input"
                  value={site.landing.watermark}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, watermark: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>Triptych Section Title</label>
                <input
                  className="ad-input"
                  value={site.landing.triptychTitle}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, triptychTitle: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Products Section Title</label>
                <input
                  className="ad-input"
                  value={site.landing.productsTitle}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      landing: { ...p.landing, productsTitle: e.target.value },
                    }))
                  }
                />
              </div>
            </div>

            {/* Split Cards */}
            <div className="ad-grid-2">
              {['splitLeft', 'splitRight'].map((sideKey) => {
                const card = site.landing[sideKey];
                return (
                  <div className="ad-subcard" key={sideKey}>
                    <span className="ad-kicker">
                      {sideKey === 'splitLeft' ? 'SPLIT FEATURE LEFT (DARK)' : 'SPLIT FEATURE RIGHT (LIGHT)'}
                    </span>
                    <div className="ad-upload-box" style={{ background: '#fff' }}>
                      <div className="ad-upload-preview">
                        <img src={card.image} alt="" />
                      </div>
                      <div className="ad-upload-controls">
                        <label className="ad-file-btn">
                          Upload Image
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadLandingFeatureImg(e, sideKey)}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="ad-field">
                      <label>Title</label>
                      <input
                        className="ad-input"
                        value={card.title}
                        onChange={(e) =>
                          updateSite((p) => ({
                            ...p,
                            landing: {
                              ...p.landing,
                              [sideKey]: { ...p.landing[sideKey], title: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="ad-field">
                      <label>Description</label>
                      <textarea
                        className="ad-textarea"
                        value={card.desc}
                        onChange={(e) =>
                          updateSite((p) => ({
                            ...p,
                            landing: {
                              ...p.landing,
                              [sideKey]: { ...p.landing[sideKey], desc: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="ad-field">
                      <label>CTA Label</label>
                      <input
                        className="ad-input"
                        value={card.cta}
                        onChange={(e) =>
                          updateSite((p) => ({
                            ...p,
                            landing: {
                              ...p.landing,
                              [sideKey]: { ...p.landing[sideKey], cta: e.target.value },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: ABOUT US */}
        {tab === 'about' && (
          <div className="ad-card-block">
            <div className="ad-sec-head">
              <div>
                <span className="ad-kicker">ABOUT KLIKCLOTHING · TIRUPPUR</span>
                <h2 className="ad-sec-title">Edit About Us Copy, Capabilities &amp; Location</h2>
              </div>
              <button
                type="button"
                className="ad-btn ad-btn--ghost"
                onClick={() => {
                  resetSection('about');
                  showToast('About Us page reset');
                }}
              >
                Reset About Us
              </button>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>Hero Eyebrow</label>
                <input
                  className="ad-input"
                  value={site.about.kicker}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, about: { ...p.about, kicker: e.target.value } }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Hero Title</label>
                <input
                  className="ad-input"
                  value={site.about.title}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, about: { ...p.about, title: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>Hero Lead Copy</label>
                <textarea
                  className="ad-textarea"
                  value={site.about.lead}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, about: { ...p.about, lead: e.target.value } }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Who We Are Copy</label>
                <textarea
                  className="ad-textarea"
                  value={site.about.whoCopy}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, about: { ...p.about, whoCopy: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>Our Mission</label>
                <textarea
                  className="ad-textarea"
                  value={site.about.mission}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, about: { ...p.about, mission: e.target.value } }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Our Vision</label>
                <textarea
                  className="ad-textarea"
                  value={site.about.vision}
                  onChange={(e) =>
                    updateSite((p) => ({ ...p, about: { ...p.about, vision: e.target.value } }))
                  }
                />
              </div>
            </div>

            {/* Offerings editor */}
            <div className="ad-subcard">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ad-kicker">WHAT WE OFFER ({site.about.offerings.length})</span>
                <button
                  type="button"
                  className="ad-btn ad-btn--ghost"
                  onClick={() =>
                    updateSite((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        offerings: [
                          ...p.about.offerings,
                          {
                            code: String(p.about.offerings.length + 1).padStart(2, '0'),
                            tag: 'SERVICE',
                            title: 'New Capability',
                            desc: 'Describe the offering details here.',
                          },
                        ],
                      },
                    }))
                  }
                >
                  + Add Offering
                </button>
              </div>
              <div className="ad-grid-2">
                {site.about.offerings.map((of, i) => (
                  <div key={i} className="ad-subcard" style={{ background: '#fff' }}>
                    <div className="ad-grid-2">
                      <input
                        className="ad-input"
                        value={of.title}
                        onChange={(e) => {
                          const next = [...site.about.offerings];
                          next[i] = { ...next[i], title: e.target.value };
                          updateSite((p) => ({ ...p, about: { ...p.about, offerings: next } }));
                        }}
                      />
                      <input
                        className="ad-input"
                        value={of.tag}
                        onChange={(e) => {
                          const next = [...site.about.offerings];
                          next[i] = { ...next[i], tag: e.target.value };
                          updateSite((p) => ({ ...p, about: { ...p.about, offerings: next } }));
                        }}
                      />
                    </div>
                    <textarea
                      className="ad-textarea"
                      value={of.desc}
                      onChange={(e) => {
                        const next = [...site.about.offerings];
                        next[i] = { ...next[i], desc: e.target.value };
                        updateSite((p) => ({ ...p, about: { ...p.about, offerings: next } }));
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="ad-grid-2">
              <div className="ad-field">
                <label>How to Work With Us Copy</label>
                <textarea
                  className="ad-textarea"
                  value={site.about.workflowCopy1}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      about: { ...p.about, workflowCopy1: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="ad-field">
                <label>Tiruppur Address (one line per row)</label>
                <textarea
                  className="ad-textarea"
                  value={(site.about.findUs.addressLines || []).join('\n')}
                  onChange={(e) =>
                    updateSite((p) => ({
                      ...p,
                      about: {
                        ...p.about,
                        findUs: {
                          ...p.about.findUs,
                          addressLines: e.target.value.split('\n'),
                        },
                      },
                    }))
                  }
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
