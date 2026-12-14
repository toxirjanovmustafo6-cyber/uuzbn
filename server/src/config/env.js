import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

const parseCsv = (value = '') =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const port = Number.parseInt(process.env.PORT || '5000', 10);

export const env = {
  PORT: Number.isNaN(port) ? 5000 : port,
  CORS_ORIGINS: parseCsv(process.env.CORS_ORIGIN || 'http://localhost:5173'),
  TELEGRAM_BOT_TOKEN: (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
  ADMIN_CHAT_IDS: parseCsv(process.env.ADMIN_CHAT_IDS || ''),
  PUBLIC_URL: (process.env.PUBLIC_URL || 'http://localhost:5000').trim().replace(/\/+$/, ''),
  SERVER_ROOT,
  DB_PATH: path.join(SERVER_ROOT, 'data', 'uuzbn.db'),
  UPLOADS_DIR: path.join(SERVER_ROOT, 'uploads'),
};
