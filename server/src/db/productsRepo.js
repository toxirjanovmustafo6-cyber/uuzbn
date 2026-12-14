import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';
import { CATEGORIES, SIZES, normalizeSizes } from '../utils/constants.js';
import { getDb } from './database.js';

function mapProductRow(row) {
  if (!row) return null;
  const sizes = normalizeSizes(row.sizes);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: row.price,
    imagePath: row.image_path,
    sizes,
    availableSizes: SIZES.filter((s) => sizes[s]),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function listProducts({ category, size } = {}) {
  const db = getDb();
  const conditions = [];
  const params = [];

  if (category && category !== 'Barchasi' && CATEGORIES.includes(category)) {
    conditions.push('category = ?');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`SELECT id, name, category, price, image_path, sizes, created_at, updated_at FROM products ${whereClause} ORDER BY id DESC`)
    .all(...params);

  let products = rows.map(mapProductRow);

  if (size && SIZES.includes(size)) {
    products = products.filter((product) => product.sizes[size] === true);
  }

  return products;
}

export function getProductById(id) {
  const db = getDb();
  const row = db
    .prepare('SELECT id, name, category, price, image_path, sizes, created_at, updated_at FROM products WHERE id = ?')
    .get(Number(id));
  return mapProductRow(row);
}

export function createProduct({ name, category, price, imagePath, sizes }) {
  const db = getDb();
  const normalizedSizes = normalizeSizes(sizes);
  const stmt = db.prepare(`
    INSERT INTO products (name, category, price, image_path, sizes)
    VALUES (?, ?, ?, ?, ?)
  `);

  const info = stmt.run(
    name.trim(),
    category,
    Math.round(Number(price)),
    imagePath,
    JSON.stringify(normalizedSizes)
  );

  return getProductById(info.lastInsertRowid);
}

export function updateProductPrice(id, newPrice) {
  const db = getDb();
  const info = db
    .prepare('UPDATE products SET price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(Math.round(Number(newPrice)), Number(id));

  if (info.changes === 0) return null;
  return getProductById(id);
}

export function toggleProductSize(id, size) {
  if (!SIZES.includes(size)) return null;
  const product = getProductById(id);
  if (!product) return null;

  const updatedSizes = {
    ...product.sizes,
    [size]: !product.sizes[size],
  };

  const db = getDb();
  db.prepare('UPDATE products SET sizes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
    JSON.stringify(updatedSizes),
    Number(id)
  );

  return getProductById(id);
}

export function removeUploadedImage(imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return;
  const cleanName = path.basename(imagePath);
  if (!cleanName) return;

  const fullPath = path.resolve(env.UPLOADS_DIR, cleanName);
  if (!fullPath.startsWith(path.resolve(env.UPLOADS_DIR))) return;

  try {
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (err) {
    console.error('[uploads] Rasmni o‘chirishda xato:', err.message);
  }
}

export function deleteProduct(id) {
  const db = getDb();
  const existing = getProductById(id);
  if (!existing) return null;

  const info = db.prepare('DELETE FROM products WHERE id = ?').run(Number(id));
  if (info.changes === 0) return null;

  removeUploadedImage(existing.imagePath);
  return existing;
}
