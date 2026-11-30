import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INR } from '../data/catalog';
import { useSite } from './SiteContext';

const BAG_KEY = 'klickclothing-styling-bag-v1';
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function validateCatalog(raw) {
  if (!raw || !Array.isArray(raw.items) || !Array.isArray(raw.looks)) {
    throw new Error('The product list could not load.');
  }
  const variantMap = new Map();
  for (const item of raw.items) {
    if (
      typeof item.id !== 'string' || !item.id ||
      typeof item.name !== 'string' || !item.name ||
      typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0 ||
      !Array.isArray(item.variants)
    ) {
      throw new Error('The product list is unavailable.');
    }
    for (const v of item.variants) {
      if (
        !Number.isSafeInteger(v.id) ||
        typeof v.a !== 'boolean' ||
        !Array.isArray(v.o) || !v.o.every((x) => typeof x === 'string')
      ) {
        throw new Error('The product list is unavailable.');
      }
      variantMap.set(v.id, { item, variant: v });
    }
  }
  return variantMap;
}

function loadEntries() {
  try {
    const raw = localStorage.getItem(BAG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const out = [];
    for (const entry of parsed) {
      if (
        entry &&
        Number.isSafeInteger(entry.id) &&
        Number.isSafeInteger(entry.quantity) &&
        entry.quantity >= 1 &&
        entry.quantity <= 20
      ) {
        out.push({ id: entry.id, quantity: entry.quantity });
      } else if (
        entry &&
        typeof entry.id === 'string' &&
        entry.id.startsWith('custom-') &&
        entry.custom &&
        typeof entry.custom.name === 'string' &&
        typeof entry.custom.price === 'number' &&
        Number.isFinite(entry.quantity) &&
        entry.quantity >= 1
      ) {
        out.push({
          id: entry.id,
          quantity: clamp(Math.round(entry.quantity), 1, 5000),
          custom: entry.custom,
        });
      }
      if (out.length >= 50) break;
    }
    return out;
  } catch {
    return [];
  }
}

function saveEntries(entries) {
  try {
    localStorage.setItem(BAG_KEY, JSON.stringify(entries.slice(0, 50)));
  } catch {
    // Ignore storage errors
  }
}

const BagContext = createContext(null);

export function BagProvider({ children }) {
  const { site } = useSite();
  const variantMap = useMemo(() => validateCatalog(site.catalog), [site.catalog]);
  const [entries, setEntries] = useState(loadEntries);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', visible: false });
  const toastTimer = useRef(null);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === BAG_KEY) setEntries(loadEntries());
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast({ message, visible: true });
    toastTimer.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2500);
  }, []);

  const add = useCallback(
    (items) => {
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error('Please choose an available size.');
      }
      for (const req of items) {
        const found = variantMap.get(Number(req.id));
        if (!found || !found.variant.a) {
          throw new Error('Please choose an available size.');
        }
      }

      setEntries((prev) => {
        const next = prev.map((e) => ({ ...e }));
        for (const req of items) {
          const id = Number(req.id);
          const qty = clamp(Number(req.quantity) || 1, 1, 20);
          const existing = next.find((e) => e.id === id);
          if (existing) {
            existing.quantity = Math.min(20, existing.quantity + qty);
          } else if (next.length < 50) {
            next.push({ id, quantity: qty });
          }
        }
        saveEntries(next);
        return next;
      });

      showToast(items.length === 1 ? 'Piece saved to your styling bag' : 'Look saved to your styling bag');
    },
    [variantMap, showToast]
  );

  const addCustomPiece = useCallback(
    ({ name, sizeLabel, price, qty, image }) => {
      const id = `custom-${Date.now().toString(36)}`;
      const safeQty = clamp(Number(qty) || 1, 1, 5000);
      setEntries((prev) => {
        const next = [
          ...prev,
          {
            id,
            quantity: safeQty,
            custom: {
              name: String(name || 'Custom Studio Tee'),
              sizeLabel: String(sizeLabel || 'L'),
              price: Math.max(0, Number(price) || 899),
              image: String(image || ''),
            },
          },
        ].slice(0, 50);
        saveEntries(next);
        return next;
      });
    },
    []
  );

  const remove = useCallback((id) => {
    setEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveEntries(next);
      return next;
    });
  }, []);

  const resolvedRows = useMemo(() => {
    const rows = [];
    let subtotal = 0;
    for (const entry of entries) {
      if (entry.custom) {
        subtotal += entry.custom.price * entry.quantity;
        rows.push({
          id: entry.id,
          quantity: entry.quantity,
          item: {
            name: entry.custom.name,
            price: entry.custom.price,
            image: entry.custom.image,
          },
          variant: { o: [entry.custom.sizeLabel] },
          href: `${window.location.origin}/custom`,
        });
        continue;
      }
      const found = variantMap.get(entry.id);
      if (!found) continue;
      const { item, variant } = found;
      const parsedUrl = new URL(item.url || 'https://klickclothing.com', window.location.origin);
      if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
        continue;
      }
      subtotal += item.price * entry.quantity;
      rows.push({
        id: entry.id,
        quantity: entry.quantity,
        item,
        variant,
        href: parsedUrl.href,
      });
    }
    return { rows, subtotal };
  }, [entries, variantMap]);

  const totalCount = useMemo(
    () => entries.reduce((sum, e) => sum + e.quantity, 0),
    [entries]
  );

  const exportShortlist = useCallback(() => {
    if (resolvedRows.rows.length === 0) return;
    const parts = [
      `${(site.brand.wordmark || 'KLIKCLOTHING').toUpperCase()} — STYLING SHORTLIST`,
      'Reference prices; no order or payment has been placed.',
      '',
    ];
    for (const row of resolvedRows.rows) {
      parts.push(
        `${row.item.name} · Size ${row.variant.o[0] || ''} · Quantity ${row.quantity}\n${row.href}`
      );
    }
    const text = parts.join('\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'klikclothing-outfit-shortlist.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [resolvedRows, site.brand.wordmark]);

  const value = {
    entries,
    resolvedRows: resolvedRows.rows,
    subtotal: resolvedRows.subtotal,
    totalCount,
    isOpen,
    openBag: () => setIsOpen(true),
    closeBag: () => setIsOpen(false),
    add,
    addCustomPiece,
    remove,
    exportShortlist,
    showToast,
    toast,
    INR,
  };

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error('useBag must be used inside BagProvider');
  return ctx;
}
