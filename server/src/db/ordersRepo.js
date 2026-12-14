import { SIZES, normalizeSizes } from '../utils/constants.js';
import { getDb } from './database.js';

export class OrderValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'OrderValidationError';
    this.statusCode = statusCode;
  }
}

/**
 * Atomically validate all ordered items against current DB stock/sizes,
 * compute authoritative total amount, and persist order.
 */
export function createOrder({ customerName, customerPhone, items }) {
  const db = getDb();

  const runTransaction = db.transaction((orderItems) => {
    const getProductStmt = db.prepare(
      'SELECT id, name, category, price, image_path, sizes FROM products WHERE id = ?'
    );

    const verifiedItems = [];
    let totalAmount = 0;

    for (const item of orderItems) {
      const product = getProductStmt.get(Number(item.productId));
      if (!product) {
        throw new OrderValidationError(
          `Kechirasiz, #${item.productId} raqamli mahsulot topilmadi yoki o‘chirilgan.`,
          404
        );
      }

      if (!SIZES.includes(item.size)) {
        throw new OrderValidationError(`Noto‘g‘ri o‘lcham: ${item.size}`, 400);
      }

      const sizesMap = normalizeSizes(product.sizes);
      if (!sizesMap[item.size]) {
        throw new OrderValidationError(
          `"${product.name}" mahsulotining ${item.size} o‘lchami tugagan.`,
          409
        );
      }

      const quantity = Number(item.quantity);
      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * quantity;
      totalAmount += lineTotal;

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        category: product.category,
        size: item.size,
        quantity,
        unitPrice,
        lineTotal,
      });
    }

    const insertStmt = db.prepare(`
      INSERT INTO orders (customer_name, customer_phone, items, total_amount, status)
      VALUES (?, ?, ?, ?, 'new')
    `);

    const info = insertStmt.run(
      customerName,
      customerPhone,
      JSON.stringify(verifiedItems),
      totalAmount
    );

    const createdRow = db
      .prepare('SELECT id, customer_name, customer_phone, items, total_amount, status, created_at FROM orders WHERE id = ?')
      .get(info.lastInsertRowid);

    return {
      id: createdRow.id,
      customerName: createdRow.customer_name,
      customerPhone: createdRow.customer_phone,
      items: JSON.parse(createdRow.items),
      totalAmount: createdRow.total_amount,
      status: createdRow.status,
      createdAt: createdRow.created_at,
    };
  });

  return runTransaction(items);
}
