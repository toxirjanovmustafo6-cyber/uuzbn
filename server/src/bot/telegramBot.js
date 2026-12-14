import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Markup, Telegraf } from 'telegraf';
import { env } from '../config/env.js';
import { CATEGORIES, SIZES, createEmptySizesMap } from '../utils/constants.js';
import { escapeHtml, formatPrice, formatTashkentTime, sanitizeText } from '../utils/formatters.js';
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  removeUploadedImage,
  toggleProductSize,
  updateProductPrice,
} from '../db/productsRepo.js';

let botInstance = null;

// In-memory per-admin conversation state
const adminSessions = new Map();

const MENU_ADD_PRODUCT = '➕ Yangi kiyim qo‘shish';
const MENU_MANAGE_PRODUCTS = '👕 Kiyimlarni boshqarish';
const MENU_CANCEL = '❌ Bekor qilish';

const PRODUCTS_PAGE_SIZE = 6;

function isAdmin(ctx) {
  const userId = ctx.from?.id ? String(ctx.from.id) : '';
  const chatId = ctx.chat?.id ? String(ctx.chat.id) : '';
  return env.ADMIN_CHAT_IDS.includes(userId) || env.ADMIN_CHAT_IDS.includes(chatId);
}

function getMainKeyboard() {
  return Markup.keyboard([[MENU_ADD_PRODUCT, MENU_MANAGE_PRODUCTS]]).resize();
}

function getCancelKeyboard() {
  return Markup.keyboard([[MENU_CANCEL]]).resize();
}

function clearSession(adminId) {
  const existing = adminSessions.get(adminId);
  if (existing?.draft?.imagePath && !existing.saved) {
    removeUploadedImage(existing.draft.imagePath);
  }
  adminSessions.delete(adminId);
}

function buildSizesToggleKeyboard(sizesMap, prefix, includeSave = false, productId = null) {
  const sizeButtons = SIZES.map((size) => {
    const enabled = Boolean(sizesMap[size]);
    const label = `${enabled ? '✅' : '❌'} ${size}`;
    const cb = productId ? `${prefix}:${productId}:${size}` : `${prefix}:${size}`;
    return Markup.button.callback(label, cb);
  });

  // Two rows: S M L | XL XXL
  const rows = [sizeButtons.slice(0, 3), sizeButtons.slice(3, 5)];

  if (includeSave) {
    rows.push([
      Markup.button.callback('💾 Saqlash', 'new_save'),
      Markup.button.callback('❌ Bekor qilish', 'new_cancel'),
    ]);
  }

  return rows;
}

function buildProductManageKeyboard(product, page = 0) {
  const sizeRows = buildSizesToggleKeyboard(product.sizes, 'edit_size', false, product.id);
  return Markup.inlineKeyboard([
    ...sizeRows,
    [
      Markup.button.callback('💰 Narxni o‘zgartirish', `edit_price:${product.id}:${page}`),
      Markup.button.callback('🗑 O‘chirish', `delete_ask:${product.id}:${page}`),
    ],
    [Markup.button.callback('⬅️ Ro‘yxatga qaytish', `list_page:${page}`)],
  ]);
}

function formatProductAdminCaption(product) {
  const activeSizes = SIZES.filter((s) => product.sizes[s]);
  const sizesText = activeSizes.length > 0 ? activeSizes.join(', ') : 'Barchasi tugagan';
  return [
    `<b>👕 ${escapeHtml(product.name)}</b>`,
    `🆔 ID: <code>#${product.id}</code>`,
    `📂 Kategoriya: <b>${escapeHtml(product.category)}</b>`,
    `💵 Narx: <b>${escapeHtml(formatPrice(product.price))}</b>`,
    `📏 Mavjud o‘lchamlar: <b>${escapeHtml(sizesText)}</b>`,
    '',
    '<i>O‘lchamlarni yoqish/o‘chirish uchun pastdagi tugmalarni bosing:</i>',
  ].join('\n');
}

async function downloadTelegramFile(ctx, fileId, extHint = '.jpg') {
  const fileLink = await ctx.telegram.getFileLink(fileId);
  const response = await fetch(fileLink.href);
  if (!response.ok) {
    throw new Error(`Telegram faylini yuklab bo‘lmadi (${response.status})`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Guard max 10 MB image size
  if (buffer.length > 10 * 1024 * 1024) {
    throw new Error('Rasm hajmi 10 MB dan oshmasligi kerak.');
  }

  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const urlExt = path.extname(fileLink.pathname || '').toLowerCase();
  const ext = allowedExts.includes(urlExt)
    ? urlExt
    : allowedExts.includes(extHint.toLowerCase())
      ? extHint.toLowerCase()
      : '.jpg';

  fs.mkdirSync(env.UPLOADS_DIR, { recursive: true });
  const filename = `prod_${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`;
  const destPath = path.join(env.UPLOADS_DIR, filename);

  fs.writeFileSync(destPath, buffer);
  return `/uploads/${filename}`;
}

async function renderProductsList(ctx, page = 0, editMessage = false) {
  const products = listProducts();
  if (products.length === 0) {
    const emptyText = '📦 Hozircha katalogda mahsulot yo‘q.\n\nYangi mahsulot qo‘shish uchun "➕ Yangi kiyim qo‘shish" tugmasini bosing.';
    if (editMessage) {
      return ctx.editMessageText(emptyText);
    }
    return ctx.reply(emptyText, getMainKeyboard());
  }

  const totalPages = Math.max(1, Math.ceil(products.length / PRODUCTS_PAGE_SIZE));
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const slice = products.slice(safePage * PRODUCTS_PAGE_SIZE, (safePage + 1) * PRODUCTS_PAGE_SIZE);

  const buttons = slice.map((p) => {
    const availCount = SIZES.filter((s) => p.sizes[s]).length;
    return [
      Markup.button.callback(
        `#${p.id} ${p.name} • ${formatPrice(p.price)} (${availCount}/${SIZES.length})`,
        `manage_prod:${p.id}:${safePage}`
      ),
    ];
  });

  if (totalPages > 1) {
    const navRow = [];
    if (safePage > 0) {
      navRow.push(Markup.button.callback('⬅️ Oldingi', `list_page:${safePage - 1}`));
    }
    navRow.push(Markup.button.callback(`${safePage + 1} / ${totalPages}`, 'noop'));
    if (safePage < totalPages - 1) {
      navRow.push(Markup.button.callback('Keyingi ➡️', `list_page:${safePage + 1}`));
    }
    buttons.push(navRow);
  }

  const text = `👕 <b>Kiyimlarni boshqarish</b> (jami: ${products.length} ta)\nKerakli mahsulotni tanlang:`;
  const extra = {
    parse_mode: 'HTML',
    ...Markup.inlineKeyboard(buttons),
  };

  if (editMessage) {
    try {
      return await ctx.editMessageText(text, extra);
    } catch {
      return ctx.reply(text, extra);
    }
  }
  return ctx.reply(text, extra);
}

async function sendProductManageCard(ctx, product, page = 0) {
  const caption = formatProductAdminCaption(product);
  const keyboard = buildProductManageKeyboard(product, page);
  const localImage = path.join(env.UPLOADS_DIR, path.basename(product.imagePath));

  if (fs.existsSync(localImage)) {
    return ctx.replyWithPhoto(
      { source: localImage },
      {
        caption,
        parse_mode: 'HTML',
        ...keyboard,
      }
    );
  }

  return ctx.reply(caption, {
    parse_mode: 'HTML',
    ...keyboard,
  });
}

export function initTelegramBot() {
  if (!env.TELEGRAM_BOT_TOKEN) {
    console.warn(
      '⚠️  [Telegram Bot] TELEGRAM_BOT_TOKEN server/.env faylida ko‘rsatilmagan. Bot ishga tushirilmadi, lekin API server normal ishlamoqda.'
    );
    return null;
  }

  if (env.ADMIN_CHAT_IDS.length === 0) {
    console.warn(
      '⚠️  [Telegram Bot] ADMIN_CHAT_IDS bo‘sh. Hech kim botning admin panelidan foydalana olmaydi va buyurtma xabarlari yuborilmaydi.'
    );
  }

  const bot = new Telegraf(env.TELEGRAM_BOT_TOKEN);

  // Strict admin guard on every update
  bot.use(async (ctx, next) => {
    if (!isAdmin(ctx)) {
      if (ctx.callbackQuery) {
        await ctx.answerCbQuery('Sizda ruxsat yo‘q.', { show_alert: true }).catch(() => {});
      } else if (ctx.message) {
        await ctx.reply('⛔ Sizda ruxsat yo‘q.').catch(() => {});
      }
      return;
    }
    return next();
  });

  bot.catch((err, ctx) => {
    console.error(`[Telegram Bot Error] Update ${ctx.updateType}:`, err);
    if (ctx.chat) {
      ctx.reply('⚠️ Botda xatolik yuz berdi. Iltimos, qayta urinib ko‘ring.', getMainKeyboard()).catch(() => {});
    }
  });

  bot.start((ctx) => {
    clearSession(String(ctx.from.id));
    return ctx.reply(
      `Assalomu alaykum! <b>u.uzbn (UZBN ONLINE by Ikramow)</b> admin paneliga xush kelibsiz.\n\nQuyidagi menyudan kerakli bo‘limni tanlang:`,
      {
        parse_mode: 'HTML',
        ...getMainKeyboard(),
      }
    );
  });

  bot.command('menu', (ctx) => {
    clearSession(String(ctx.from.id));
    return ctx.reply('📋 Asosiy admin menyusi:', getMainKeyboard());
  });

  bot.command('cancel', (ctx) => {
    clearSession(String(ctx.from.id));
    return ctx.reply('❌ Joriy amal bekor qilindi.', getMainKeyboard());
  });

  bot.hears(MENU_CANCEL, (ctx) => {
    clearSession(String(ctx.from.id));
    return ctx.reply('❌ Joriy amal bekor qilindi.', getMainKeyboard());
  });

  bot.hears(MENU_ADD_PRODUCT, (ctx) => {
    const adminId = String(ctx.from.id);
    clearSession(adminId);
    adminSessions.set(adminId, {
      mode: 'add_product',
      step: 'photo',
      saved: false,
      draft: {
        sizes: createEmptySizesMap(),
      },
    });
    return ctx.reply(
      '📸 <b>1/5-qadam:</b> Yangi kiyim rasmini yuboring (foto yoki rasm fayl sifatida).',
      {
        parse_mode: 'HTML',
        ...getCancelKeyboard(),
      }
    );
  });

  bot.hears(MENU_MANAGE_PRODUCTS, (ctx) => {
    clearSession(String(ctx.from.id));
    return renderProductsList(ctx, 0, false);
  });

  // Handle photo upload for new product
  bot.on('photo', async (ctx) => {
    const adminId = String(ctx.from.id);
    const session = adminSessions.get(adminId);
    if (!session || session.mode !== 'add_product' || session.step !== 'photo') {
      return ctx.reply('Rasm yuborishdan oldin "➕ Yangi kiyim qo‘shish" tugmasini bosing.', getMainKeyboard());
    }

    try {
      const photos = ctx.message.photo;
      const bestPhoto = photos[photos.length - 1];
      const imagePath = await downloadTelegramFile(ctx, bestPhoto.file_id, '.jpg');

      session.draft.imagePath = imagePath;
      session.step = 'name';

      return ctx.reply(
        '✅ Rasm saqlandi!\n\n📝 <b>2/5-qadam:</b> Kiyim nomini kiriting (masalan: <i>Oversize Qora Futbolka</i>):',
        {
          parse_mode: 'HTML',
          ...getCancelKeyboard(),
        }
      );
    } catch (err) {
      console.error('[Telegram Photo Error]', err);
      return ctx.reply(`⚠️ Rasmni saqlashda xatolik: ${err.message}. Qayta yuborib ko‘ring.`);
    }
  });

  // Also support image sent as document
  bot.on('document', async (ctx) => {
    const adminId = String(ctx.from.id);
    const session = adminSessions.get(adminId);
    if (!session || session.mode !== 'add_product' || session.step !== 'photo') {
      return;
    }

    const doc = ctx.message.document;
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(doc.mime_type || '')) {
      return ctx.reply('⚠️ Iltimos, faqat JPG, PNG yoki WEBP formatidagi rasm yuboring.');
    }

    try {
      const ext = doc.mime_type === 'image/png' ? '.png' : doc.mime_type === 'image/webp' ? '.webp' : '.jpg';
      const imagePath = await downloadTelegramFile(ctx, doc.file_id, ext);
      session.draft.imagePath = imagePath;
      session.step = 'name';

      return ctx.reply(
        '✅ Rasm saqlandi!\n\n📝 <b>2/5-qadam:</b> Kiyim nomini kiriting:',
        {
          parse_mode: 'HTML',
          ...getCancelKeyboard(),
        }
      );
    } catch (err) {
      console.error('[Telegram Doc Image Error]', err);
      return ctx.reply(`⚠️ Rasmni saqlashda xatolik: ${err.message}`);
    }
  });

  // Handle text steps (product name, product price, edit price)
  bot.on('text', async (ctx) => {
    const adminId = String(ctx.from.id);
    const session = adminSessions.get(adminId);
    const text = ctx.message.text.trim();

    if (!session) {
      return ctx.reply('Quyidagi menyudan kerakli bo‘limni tanlang:', getMainKeyboard());
    }

    if (session.mode === 'add_product') {
      if (session.step === 'photo') {
        return ctx.reply('📸 Iltimos, avval kiyim rasmini yuboring (yoki "❌ Bekor qilish" ni bosing).');
      }

      if (session.step === 'name') {
        const cleanName = sanitizeText(text, 120);
        if (cleanName.length < 2) {
          return ctx.reply('⚠️ Kiyim nomi kamida 2 ta belgidan iborat bo‘lishi kerak. Qaytadan kiriting:');
        }
        session.draft.name = cleanName;
        session.step = 'category';

        const categoryRows = [];
        for (let i = 0; i < CATEGORIES.length; i += 2) {
          categoryRows.push(
            CATEGORIES.slice(i, i + 2).map((cat) =>
              Markup.button.callback(cat, `new_cat:${cat}`)
            )
          );
        }
        categoryRows.push([Markup.button.callback('❌ Bekor qilish', 'new_cancel')]);

        return ctx.reply(
          `📂 <b>3/5-qadam:</b> "<b>${escapeHtml(cleanName)}</b>" uchun kategoriyani tanlang:`,
          {
            parse_mode: 'HTML',
            ...Markup.inlineKeyboard(categoryRows),
          }
        );
      }

      if (session.step === 'category') {
        return ctx.reply('👆 Iltimos, yuqoridagi tugmalardan birini bosib kategoriyani tanlang.');
      }

      if (session.step === 'price') {
        const numericStr = text.replace(/\s+/g, '');
        if (!/^\d+$/.test(numericStr)) {
          return ctx.reply('⚠️ Narx faqat raqamlardan iborat bo‘lishi kerak (masalan: <code>250000</code>). Qayta kiriting:', {
            parse_mode: 'HTML',
          });
        }
        const price = Number.parseInt(numericStr, 10);
        if (price <= 0 || price > 100_000_000) {
          return ctx.reply('⚠️ Iltimos, to‘g‘ri narx kiriting (1 so‘mdan 100 000 000 so‘mgacha):');
        }

        session.draft.price = price;
        session.step = 'sizes';

        const rows = buildSizesToggleKeyboard(session.draft.sizes, 'new_size', true);
        return ctx.reply(
          `📏 <b>5/5-qadam:</b> Mavjud o‘lchamlarni belgilang va <b>"💾 Saqlash"</b> tugmasini bosing:\n\n<i>Hozircha barchasi o‘chirilgan (❌). Mavjudlarini bosib ✅ qiling.</i>`,
          {
            parse_mode: 'HTML',
            ...Markup.inlineKeyboard(rows),
          }
        );
      }

      if (session.step === 'sizes') {
        return ctx.reply('👆 O‘lchamlarni yuqoridagi tugmalar orqali belgilang va "💾 Saqlash" ni bosing.');
      }
    }

    if (session.mode === 'edit_price') {
      const numericStr = text.replace(/\s+/g, '');
      if (!/^\d+$/.test(numericStr)) {
        return ctx.reply('⚠️ Narx faqat raqamlardan iborat bo‘lishi kerak (masalan: <code>280000</code>):', {
          parse_mode: 'HTML',
        });
      }
      const newPrice = Number.parseInt(numericStr, 10);
      if (newPrice <= 0 || newPrice > 100_000_000) {
        return ctx.reply('⚠️ Iltimos, 1 dan 100 000 000 gacha bo‘lgan raqam kiriting:');
      }

      const updated = updateProductPrice(session.productId, newPrice);
      const page = session.page || 0;
      clearSession(adminId);

      if (!updated) {
        return ctx.reply('⚠️ Mahsulot topilmadi (ehtimol o‘chirilgan).', getMainKeyboard());
      }

      await ctx.reply(`✅ Narx yangilandi: <b>${escapeHtml(formatPrice(updated.price))}</b>`, {
        parse_mode: 'HTML',
        ...getMainKeyboard(),
      });
      return sendProductManageCard(ctx, updated, page);
    }
  });

  // Callback queries (inline keyboards)
  bot.on('callback_query', async (ctx) => {
    const data = ctx.callbackQuery.data || '';
    const adminId = String(ctx.from.id);

    try {
      if (data === 'noop') {
        return ctx.answerCbQuery();
      }

      // New product: cancel
      if (data === 'new_cancel') {
        clearSession(adminId);
        await ctx.answerCbQuery('Bekor qilindi');
        await ctx.editMessageReplyMarkup(undefined).catch(() => {});
        return ctx.reply('❌ Yangi kiyim qo‘shish bekor qilindi.', getMainKeyboard());
      }

      // New product: category selected
      if (data.startsWith('new_cat:')) {
        const category = data.slice('new_cat:'.length);
        const session = adminSessions.get(adminId);
        if (!session || session.mode !== 'add_product' || session.step !== 'category') {
          return ctx.answerCbQuery('Jarayon eskirgan. Qaytadan boshlang.', { show_alert: true });
        }
        if (!CATEGORIES.includes(category)) {
          return ctx.answerCbQuery('Noto‘g‘ri kategoriya', { show_alert: true });
        }

        session.draft.category = category;
        session.step = 'price';

        await ctx.answerCbQuery(`Tanlandi: ${category}`);
        await ctx.editMessageText(
          `📂 Kategoriya: <b>${escapeHtml(category)}</b>\n\n💰 <b>4/5-qadam:</b> Kiyim narxini faqat raqamda kiriting (masalan: <code>250000</code>):`,
          { parse_mode: 'HTML' }
        );
        return;
      }

      // New product: toggle size
      if (data.startsWith('new_size:')) {
        const size = data.slice('new_size:'.length);
        const session = adminSessions.get(adminId);
        if (!session || session.mode !== 'add_product' || session.step !== 'sizes') {
          return ctx.answerCbQuery('Jarayon eskirgan.', { show_alert: true });
        }
        if (!SIZES.includes(size)) {
          return ctx.answerCbQuery('Noto‘g‘ri o‘lcham');
        }

        session.draft.sizes[size] = !session.draft.sizes[size];
        const rows = buildSizesToggleKeyboard(session.draft.sizes, 'new_size', true);
        await ctx.editMessageReplyMarkup({ inline_keyboard: rows });
        return ctx.answerCbQuery(`${size}: ${session.draft.sizes[size] ? 'Mavjud ✅' : 'Yo‘q ❌'}`);
      }

      // New product: save to DB
      if (data === 'new_save') {
        const session = adminSessions.get(adminId);
        if (!session || session.mode !== 'add_product' || session.step !== 'sizes') {
          return ctx.answerCbQuery('Saqlash uchun ma’lumot topilmadi.', { show_alert: true });
        }

        const product = createProduct({
          name: session.draft.name,
          category: session.draft.category,
          price: session.draft.price,
          imagePath: session.draft.imagePath,
          sizes: session.draft.sizes,
        });

        session.saved = true;
        clearSession(adminId);

        await ctx.answerCbQuery('Mahsulot saqlandi! ✅');
        await ctx.editMessageText(
          `✅ <b>Yangi kiyim saytga qo‘shildi!</b>\n\n` +
            `👕 Nomi: <b>${escapeHtml(product.name)}</b>\n` +
            `📂 Kategoriya: <b>${escapeHtml(product.category)}</b>\n` +
            `💵 Narxi: <b>${escapeHtml(formatPrice(product.price))}</b>\n` +
            `📏 O‘lchamlar: <b>${escapeHtml(product.availableSizes.join(', ') || 'Yo‘q')}</b>`,
          { parse_mode: 'HTML' }
        );
        return ctx.reply('📋 Asosiy menyu:', getMainKeyboard());
      }

      // List pagination
      if (data.startsWith('list_page:')) {
        const page = Number.parseInt(data.slice('list_page:'.length), 10) || 0;
        await ctx.answerCbQuery();
        if (ctx.callbackQuery.message?.photo) {
          await ctx.deleteMessage().catch(() => {});
          return renderProductsList(ctx, page, false);
        }
        return renderProductsList(ctx, page, true);
      }

      // Open single product management card
      if (data.startsWith('manage_prod:')) {
        const [, idStr, pageStr] = data.split(':');
        const product = getProductById(idStr);
        const page = Number.parseInt(pageStr, 10) || 0;

        if (!product) {
          await ctx.answerCbQuery('Mahsulot topilmadi.', { show_alert: true });
          return renderProductsList(ctx, page, true);
        }

        await ctx.answerCbQuery();
        await ctx.deleteMessage().catch(() => {});
        return sendProductManageCard(ctx, product, page);
      }

      // Toggle existing product size
      if (data.startsWith('edit_size:')) {
        const [, idStr, size] = data.split(':');
        const updated = toggleProductSize(idStr, size);

        if (!updated) {
          return ctx.answerCbQuery('Mahsulot topilmadi.', { show_alert: true });
        }

        await ctx.answerCbQuery(`${size}: ${updated.sizes[size] ? 'Yoqildi ✅' : 'O‘chirildi ❌'}`);

        const newCaption = formatProductAdminCaption(updated);
        const newKeyboard = buildProductManageKeyboard(updated, 0);

        if (ctx.callbackQuery.message?.photo) {
          await ctx.editMessageCaption(newCaption, {
            parse_mode: 'HTML',
            ...newKeyboard,
          });
        } else {
          await ctx.editMessageText(newCaption, {
            parse_mode: 'HTML',
            ...newKeyboard,
          });
        }
        return;
      }

      // Start editing product price
      if (data.startsWith('edit_price:')) {
        const [, idStr, pageStr] = data.split(':');
        const product = getProductById(idStr);
        if (!product) {
          return ctx.answerCbQuery('Mahsulot topilmadi.', { show_alert: true });
        }

        clearSession(adminId);
        adminSessions.set(adminId, {
          mode: 'edit_price',
          productId: product.id,
          page: Number.parseInt(pageStr, 10) || 0,
        });

        await ctx.answerCbQuery();
        return ctx.reply(
          `💰 "<b>${escapeHtml(product.name)}</b>" uchun yangi narxni faqat raqamda kiriting (hozirgi narxi: <b>${escapeHtml(formatPrice(product.price))}</b>):`,
          {
            parse_mode: 'HTML',
            ...getCancelKeyboard(),
          }
        );
      }

      // Confirm delete product
      if (data.startsWith('delete_ask:')) {
        const [, idStr, pageStr] = data.split(':');
        const product = getProductById(idStr);
        if (!product) {
          return ctx.answerCbQuery('Mahsulot topilmadi.', { show_alert: true });
        }

        await ctx.answerCbQuery();
        return ctx.editMessageReplyMarkup({
          inline_keyboard: [
            [
              Markup.button.callback('✅ Ha, o‘chirilsin', `delete_confirm:${product.id}:${pageStr}`),
              Markup.button.callback('⬅️ Bekor qilish', `delete_abort:${product.id}:${pageStr}`),
            ],
          ],
        });
      }

      if (data.startsWith('delete_abort:')) {
        const [, idStr, pageStr] = data.split(':');
        const product = getProductById(idStr);
        await ctx.answerCbQuery('Bekor qilindi');
        if (!product) return;
        const kb = buildProductManageKeyboard(product, Number.parseInt(pageStr, 10) || 0);
        return ctx.editMessageReplyMarkup(kb.reply_markup);
      }

      if (data.startsWith('delete_confirm:')) {
        const [, idStr, pageStr] = data.split(':');
        const deleted = deleteProduct(idStr);
        const page = Number.parseInt(pageStr, 10) || 0;

        if (!deleted) {
          await ctx.answerCbQuery('Mahsulot topilmadi.', { show_alert: true });
          return;
        }

        await ctx.answerCbQuery('Mahsulot o‘chirildi! 🗑');
        await ctx.deleteMessage().catch(() => {});
        await ctx.reply(`🗑 "<b>${escapeHtml(deleted.name)}</b>" o‘chirildi va rasmi tozalandi.`, {
          parse_mode: 'HTML',
        });
        return renderProductsList(ctx, page, false);
      }
    } catch (err) {
      console.error('[Telegram Callback Error]', err);
      await ctx.answerCbQuery('Xatolik yuz berdi', { show_alert: true }).catch(() => {});
    }
  });

  // Launch polling without blocking server startup
  bot.telegram
    .getMe()
    .then((me) => {
      console.log(`🤖 [Telegram Bot] @${me.username} ulandi. Adminlar soni: ${env.ADMIN_CHAT_IDS.length}`);
      return bot.launch({ dropPendingUpdates: false });
    })
    .catch((err) => {
      console.error('⚠️  [Telegram Bot] Ishga tushirishda xatolik:', err.message);
    });

  botInstance = bot;
  return botInstance;
}

export async function stopTelegramBot(signal = 'SIGTERM') {
  if (botInstance) {
    try {
      botInstance.stop(signal);
    } catch {
      // ignore if not running
    }
  }
}

export async function notifyAdminsNewOrder(order) {
  if (!botInstance || env.ADMIN_CHAT_IDS.length === 0) {
    return;
  }

  const lines = [
    `🛍 <b>YANGI BUYURTMA #${order.id}</b>`,
    '',
    `👤 Mijoz: <b>${escapeHtml(order.customerName)}</b>`,
    `📞 Telefon: <code>${escapeHtml(order.customerPhone)}</code>`,
    '',
    '<b>📦 Buyurtma tarkibi:</b>',
  ];

  order.items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. <b>${escapeHtml(item.name)}</b> — O‘lcham: <b>${escapeHtml(item.size)}</b> × ${item.quantity} dona = ${escapeHtml(formatPrice(item.lineTotal))}`
    );
  });

  lines.push(
    '',
    `💰 <b>Umumiy summa: ${escapeHtml(formatPrice(order.totalAmount))}</b>`,
    `🕒 Vaqti: ${escapeHtml(formatTashkentTime(order.createdAt))}`
  );

  const text = lines.join('\n');

  await Promise.allSettled(
    env.ADMIN_CHAT_IDS.map((chatId) =>
      botInstance.telegram.sendMessage(chatId, text, { parse_mode: 'HTML' })
    )
  );
}
