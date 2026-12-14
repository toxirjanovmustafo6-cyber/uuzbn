import { z } from 'zod';
import { CATEGORIES, SIZES } from '../utils/constants.js';
import { normalizeUzPhone, sanitizeText } from '../utils/formatters.js';

export const productsQuerySchema = z.object({
  category: z
    .enum(['Barchasi', ...CATEGORIES])
    .optional(),
  size: z
    .enum(SIZES)
    .optional(),
});

const orderItemSchema = z.object({
  productId: z.coerce.number().int().positive(),
  size: z.enum(SIZES, {
    errorMap: () => ({ message: 'Noto‘g‘ri o‘lcham tanlandi.' }),
  }),
  quantity: z.coerce
    .number()
    .int()
    .min(1, 'Mahsulot soni kamida 1 ta bo‘lishi kerak.')
    .max(50, 'Bitta mahsulotdan maksimal 50 ta buyurtma berish mumkin.'),
});

export const createOrderSchema = z.object({
  customerName: z
    .string({ required_error: 'Ism va familiya kiritilishi shart.' })
    .transform((val) => sanitizeText(val, 100))
    .refine((val) => val.length >= 2, {
      message: 'Ism va familiya kamida 2 ta belgidan iborat bo‘lishi kerak.',
    })
    .refine((val) => !/[<>]/.test(val), {
      message: 'Ism maydonida ruxsat etilmagan belgilar mavjud.',
    }),
  customerPhone: z
    .string({ required_error: 'Telefon raqam kiritilishi shart.' })
    .transform((val) => normalizeUzPhone(val))
    .refine((val) => val !== null, {
      message: 'Telefon raqam "+998 XX XXX XX XX" formatida bo‘lishi kerak.',
    }),
  items: z
    .array(orderItemSchema, { required_error: 'Buyurtma tarkibi bo‘sh.' })
    .min(1, 'Kamida bitta mahsulot tanlang.')
    .max(50, 'Bitta buyurtmada 50 tadan ortiq pozitsiya bo‘lishi mumkin emas.'),
});
