/**
 * Converts a user-selected image File into an optimized data URL.
 * Preserves alpha transparency (WebP/PNG) for transparent model/costume cutouts.
 */
export function fileToDataUrl(file, { maxDim = 1400, quality = 0.9 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, WebP, JPG, SVG).'));
      return;
    }

    if (file.type === 'image/svg+xml') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read SVG file.'));
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || 800;
        const h = img.naturalHeight || 800;
        const scale = Math.min(1, maxDim / Math.max(w, h));
        if (scale >= 1 && file.size <= 900 * 1024) {
          resolve(src);
          return;
        }
        const outW = Math.max(1, Math.round(w * scale));
        const outH = Math.max(1, Math.round(h * scale));
        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, outW, outH);
        const mime = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
        try {
          const out = canvas.toDataURL(mime, quality);
          resolve(out);
        } catch {
          resolve(src);
        }
      };
      img.onerror = () => resolve(src);
      img.src = src;
    };
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(file);
  });
}

export function buildVariantsForSizes(sizes, existingVariants = []) {
  const map = new Map(existingVariants.map((v) => [v.o?.[0], v]));
  const base = Date.now() * 10;
  return sizes
    .map((sz) => sz.trim())
    .filter(Boolean)
    .map((sz, idx) => {
      const prev = map.get(sz);
      if (prev) return prev;
      return {
        id: base + idx + Math.floor(Math.random() * 900),
        a: true,
        o: [sz],
      };
    });
}
