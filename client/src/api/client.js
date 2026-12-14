const API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export function getImageUrl(imagePath) {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${API_BASE}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}

export async function fetchProducts({ category, size } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'Barchasi') {
    params.set('category', category);
  }
  if (size) {
    params.set('size', size);
  }

  const query = params.toString();
  const url = `${API_BASE}/api/products${query ? `?${query}` : ''}`;

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    throw new Error(data.message || 'Mahsulotlarni yuklashda xatolik yuz berdi.');
  }

  return data.products || [];
}

export async function submitOrder(payload) {
  const response = await fetch(`${API_BASE}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.ok === false) {
    throw new Error(data.message || 'Buyurtmani yuborishda xatolik yuz berdi.');
  }

  return data;
}
