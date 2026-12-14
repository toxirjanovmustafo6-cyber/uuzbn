# u.uzbn (UZBN ONLINE by Ikramow)

**u.uzbn** — minimalist oq-qora (monoxrom) uslubdagi to‘liq **Full-Stack** onlayn kiyim do‘koni. Loyiha React + Tailwind CSS frontend, Express + SQLite backend va Telegram Bot admin panelidan iborat.

---

## 📁 Loyiha tuzilmasi

```text
uuzbn/
├── client/          # Frontend (React + Vite + Tailwind CSS)
│   ├── public/      # Brend logotipi (logo.svg, favicon.svg)
│   └── src/         # Komponentlar, savat (localStorage), API mijoz
├── server/          # Backend + SQLite + Telegram Bot (Node.js + Express)
│   ├── src/
│   │   ├── bot/     # Telegram Bot admin paneli va buyurtma bildirishnomalari
│   │   ├── config/  # .env sozlamalari
│   │   ├── db/      # SQLite jadvallari (products, orders) va repozitoriylar
│   │   ├── middleware/ # Zod validatsiya va markaziy Error Handler
│   │   └── routes/  # REST API endpointlar (/api/products, /api/orders, /api/health)
│   ├── uploads/     # Telegramdan yuklangan mahsulot rasmlari (avtomatik yaratiladi)
│   └── data/        # SQLite bazasi (uuzbn.db — avtomatik yaratiladi)
├── .gitignore
└── README.md
```

---

## ⚙️ 1. Muhit o‘zgaruvchilarini (`.env`) sozlash

`server/` papkasida namuna fayldan `.env` yarating:

```bash
cp server/.env.example server/.env
```

So‘ng `server/.env` faylini ochib, kerakli qiymatlarni kiriting:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173
TELEGRAM_BOT_TOKEN=1234567890:AAH...sizning_bot_tokeningiz
ADMIN_CHAT_IDS=123456789,987654321
PUBLIC_URL=http://localhost:5000
```

### Token va Admin ID qayerdan olinadi?
1. **Bot Token (`TELEGRAM_BOT_TOKEN`):** Telegramda [@BotFather](https://t.me/BotFather) ga kiring, `/newbot` buyrug‘ini bering va berilgan tokenni kiriting.
2. **Admin ID lar (`ADMIN_CHAT_IDS`):** Telegramda [@userinfobot](https://t.me/userinfobot) ga `/start` bosing. Bir nechta admin (masalan, dasturchi va do‘kon egasi) qo‘shish uchun ID larni vergul bilan ajrating: `123456789,987654321`.

> **Eslatma:** Agar `TELEGRAM_BOT_TOKEN` hali kiritilmagan bo‘lsa ham, API server va sayt xatosiz ishlayveradi (konsolda ogohlantirish chiqadi).

---

## 🚀 2. Loyihani ishga tushirish (2 ta buyruq)

Barcha paketlar allaqachon o‘rnatilgan (yoki yangi muhitda `cd server && npm install` va `cd client && npm install` bajaring).

**1-terminal (Backend + SQLite + Telegram Bot):**
```bash
cd server && npm run dev
```

**2-terminal (Frontend):**
```bash
cd client && npm run dev
```

Shundan so‘ng brauzerda **http://localhost:5173** manzilini oching.

- API tekshirish: `GET http://localhost:5000/api/health`
- Mahsulotlar ro‘yxati: `GET http://localhost:5000/api/products`

---

## 🤖 3. Telegram Bot Admin Paneli imkoniyatlari

Botga faqat `.env` dagi `ADMIN_CHAT_IDS` ro‘yxatida bor foydalanuvchilar kira oladi. Begona foydalanuvchilarga **"⛔ Sizda ruxsat yo'q."** javobi qaytariladi.

1. **➕ Yangi kiyim qo‘shish** — bosqichma-bosqich:
   - Kiyim rasmini yuborish (rasm serverning `server/uploads/` papkasiga yuklab olinadi)
   - Kiyim nomini kiritish
   - Kategoriyani tugma orqali tanlash (`Futbolka`, `Polo`, `Ko'ylak`, `Shortik`, `Xudi`, `Sviter`, `Jemfer`, `Dvoyka`, `Shim`, `Jinsi`, `Vetrovka`, `Kurtka`, `Palto`, `Jiletka`)
   - Narxni faqat raqamda kiritish
   - Mavjud o‘lchamlarni (`✅ S`, `❌ M`, `✅ L`, `✅ XL`, `❌ XXL`) belgilab **Saqlash** bosish
2. **👕 Kiyimlarni boshqarish**:
   - Barcha mahsulotlar ro‘yxatini sahifalab ko‘rish
   - Istalgan mahsulotning o‘lchamlarini 1 bosishda yoqish/o‘chirish (saytda o‘chirilgan o‘lcham darhol kulrang va usti chizilgan holatga o‘tadi)
   - Narxni o‘zgartirish
   - Mahsulotni o‘chirish (baza va `server/uploads/` dagi rasmi birga tozalanadi)
3. **📦 Yangi buyurtma xabarlari**:
   - Saytdan buyurtma berilishi bilan barcha `ADMIN_CHAT_IDS` ga mijoz ismi, telefoni, kiyimlar ro‘yxati, razmeri, soni, umumiy summa va Toshkent vaqti bilan xabar yuboriladi.

---

## 🔒 Xavfsizlik choralari

- `TELEGRAM_BOT_TOKEN` va `ADMIN_CHAT_IDS` faqat `server/.env` da saqlanadi (Frontendga chiqmaydi).
- `helmet`, qat'iy `CORS`, `express-rate-limit` (`POST /api/orders` uchun daqiqasiga maksimal 5 ta so‘rov).
- `zod` yordamida kiruvchi ma'lumotlar validatsiyasi (`+998 XX XXX XX XX` telefon formati, XSS filtrlash) va SQLite parametrlangan so‘rovlar (SQL Injection himoyasi).
- Buyurtma summasi mijozdan kelgan narxga emas, bazadagi haqiqiy narx va mavjud o‘lchamga qarab serverda qayta hisoblanadi.
# uuzbn
# uuzbn
