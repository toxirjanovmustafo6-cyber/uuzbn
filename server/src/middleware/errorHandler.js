import { ZodError } from 'zod';
import { OrderValidationError } from '../db/ordersRepo.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    message: `So‘ralgan manzil topilmadi: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    return res.status(400).json({
      ok: false,
      message: firstIssue?.message || 'Kiritilgan ma’lumotlar noto‘g‘ri.',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof OrderValidationError) {
    return res.status(err.statusCode).json({
      ok: false,
      message: err.message,
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      message: 'JSON formati noto‘g‘ri.',
    });
  }

  if (err?.message === 'CORS_NOT_ALLOWED') {
    return res.status(403).json({
      ok: false,
      message: 'CORS siyosati bo‘yicha ushbu manbadan so‘rovga ruxsat berilmagan.',
    });
  }

  console.error('[API Error]', err);

  return res.status(err.statusCode || 500).json({
    ok: false,
    message: 'Serverda ichki xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko‘ring.',
  });
}
