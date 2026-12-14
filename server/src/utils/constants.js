export const CATEGORIES = [
  'Futbolka',
  'Polo',
  "Ko'ylak",
  'Shortik',
  'Xudi',
  'Sviter',
  'Jemfer',
  'Dvoyka',
  'Shim',
  'Jinsi',
  'Vetrovka',
  'Kurtka',
  'Palto',
  'Jiletka',
];
export const ALL_CATEGORY_LABEL = 'Barchasi';
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export const createEmptySizesMap = () => ({
  S: false,
  M: false,
  L: false,
  XL: false,
  XXL: false,
});

export const normalizeSizes = (rawSizes) => {
  const base = createEmptySizesMap();
  if (!rawSizes) return base;

  let parsed = rawSizes;
  if (typeof rawSizes === 'string') {
    try {
      parsed = JSON.parse(rawSizes);
    } catch {
      return base;
    }
  }

  if (Array.isArray(parsed)) {
    for (const size of SIZES) {
      base[size] = parsed.includes(size);
    }
    return base;
  }

  if (typeof parsed === 'object' && parsed !== null) {
    for (const size of SIZES) {
      base[size] = Boolean(parsed[size]);
    }
  }

  return base;
};
