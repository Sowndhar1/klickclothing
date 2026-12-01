import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SITE_CONFIG } from '../data/siteDefaults';
import { INR } from '../data/catalog';

const DB_NAME = 'klickclothing_cms_v1';
const STORE_NAME = 'site';
const CONFIG_KEY = 'active_config_v11';
const LEGACY_LS_KEY = 'klikclothing-cms-fallback-v11';

function mergeWithDefaults(saved) {
  if (!saved || typeof saved !== 'object') return structuredClone(DEFAULT_SITE_CONFIG);
  return {
    brand: { ...DEFAULT_SITE_CONFIG.brand, ...(saved.brand || {}) },
    nav: { ...DEFAULT_SITE_CONFIG.nav, ...(saved.nav || {}) },
    runway: { ...DEFAULT_SITE_CONFIG.runway, ...(saved.runway || {}) },
    landing: {
      ...DEFAULT_SITE_CONFIG.landing,
      ...(saved.landing || {}),
      splitLeft: {
        ...DEFAULT_SITE_CONFIG.landing.splitLeft,
        ...(saved.landing?.splitLeft || {}),
      },
      splitRight: {
        ...DEFAULT_SITE_CONFIG.landing.splitRight,
        ...(saved.landing?.splitRight || {}),
      },
    },
    about: {
      ...DEFAULT_SITE_CONFIG.about,
      ...(saved.about || {}),
      findUs: {
        ...DEFAULT_SITE_CONFIG.about.findUs,
        ...(saved.about?.findUs || {}),
      },
    },
    catalog: {
      source: saved.catalog?.source || DEFAULT_SITE_CONFIG.catalog.source,
      looks: Array.isArray(saved.catalog?.looks) && saved.catalog.looks.length > 0
        ? saved.catalog.looks
        : structuredClone(DEFAULT_SITE_CONFIG.catalog.looks),
      items: Array.isArray(saved.catalog?.items) && saved.catalog.items.length > 0
        ? saved.catalog.items
        : structuredClone(DEFAULT_SITE_CONFIG.catalog.items),
    },
  };
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetConfig() {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(CONFIG_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      const raw = localStorage.getItem(LEGACY_LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}

async function idbSetConfig(cfg) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(cfg, CONFIG_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.setItem(LEGACY_LS_KEY, JSON.stringify(cfg));
    } catch {
      // Ignore quota errors if localStorage is tight
    }
  }
}

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [site, setSite] = useState(() => structuredClone(DEFAULT_SITE_CONFIG));
  const [isLoaded, setIsLoaded] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  useEffect(() => {
    let active = true;
    idbGetConfig().then((saved) => {
      if (!active) return;
      if (saved) setSite(mergeWithDefaults(saved));
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const updateSite = useCallback((updater) => {
    setSite((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
      const next = mergeWithDefaults(nextRaw);
      idbSetConfig(next).then(() => setLastSavedAt(Date.now()));
      return next;
    });
  }, []);

  const resetSection = useCallback(
    (sectionKey) => {
      updateSite((prev) => ({
        ...prev,
        [sectionKey]: structuredClone(DEFAULT_SITE_CONFIG[sectionKey]),
      }));
    },
    [updateSite]
  );

  const resetAll = useCallback(() => {
    const fresh = structuredClone(DEFAULT_SITE_CONFIG);
    setSite(fresh);
    idbSetConfig(fresh).then(() => setLastSavedAt(Date.now()));
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(site, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'klickclothing-site-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [site]);

  const importJson = useCallback(
    (rawText) => {
      const parsed = JSON.parse(rawText);
      const merged = mergeWithDefaults(parsed);
      setSite(merged);
      idbSetConfig(merged).then(() => setLastSavedAt(Date.now()));
      return merged;
    },
    []
  );

  const itemsById = useMemo(
    () => Object.fromEntries(site.catalog.items.map((it) => [it.id, it])),
    [site.catalog.items]
  );

  const getLookBundleTotals = useCallback(
    (look) => {
      const subtotal = (look?.products || []).reduce((sum, pid) => {
        const it = itemsById[pid];
        return sum + (it ? Number(it.price) || 0 : 0);
      }, 0);
      const pct = Math.max(0, Math.min(90, Number(site.runway.bundleDiscountPct) || 0));
      const discounted = subtotal * (1 - pct / 100);
      return {
        subtotal,
        discounted,
        discountPct: pct,
        subtotalFormatted: INR.format(subtotal),
        discountedFormatted: INR.format(discounted),
      };
    },
    [itemsById, site.runway.bundleDiscountPct]
  );

  const value = {
    site,
    isLoaded,
    lastSavedAt,
    itemsById,
    getLookBundleTotals,
    updateSite,
    resetSection,
    resetAll,
    exportJson,
    importJson,
  };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
