import express from 'express';
import rateLimit from 'express-rate-limit';
import { listProducts } from '../db/productsRepo.js';
import { createOrder } from '../db/ordersRepo.js';
import { createOrderSchema, productsQuerySchema } from '../middleware/validate.js';
import { notifyAdminsNewOrder } from '../bot/telegramBot.js';

const router = express.Router();

const orderRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    message: 'Juda ko‘p buyurtma yuborildi. Iltimos, 1 daqiqadan so‘ng qayta urinib ko‘ring.',
  },
});

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'u.uzbn API',
    timestamp: new Date().toISOString(),
  });
});

router.get('/products', (req, res, next) => {
  try {
    const rawQuery = {
      category: typeof req.query.category === 'string' && req.query.category.trim() !== ''
        ? req.query.category.trim()
        : undefined,
      size: typeof req.query.size === 'string' && req.query.size.trim() !== ''
        ? req.query.size.trim().toUpperCase()
        : undefined,
    };

    const parsed = productsQuerySchema.parse(rawQuery);
    const products = listProducts(parsed);

    res.json({
      ok: true,
      count: products.length,
      products,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/orders', orderRateLimiter, async (req, res, next) => {
  try {
    const validated = createOrderSchema.parse(req.body);
    const order = createOrder(validated);

    // Notify all admins immediately without blocking response if Telegram fails
    notifyAdminsNewOrder(order).catch((botErr) => {
      console.error('[Telegram] Buyurtma xabarini yuborishda xato:', botErr.message);
    });

    res.status(201).json({
      ok: true,
      message: 'Buyurtmangiz qabul qilindi! Tez orada operatorlarimiz bog‘lanishadi.',
      order,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
