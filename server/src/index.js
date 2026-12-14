import { env } from './config/env.js';
import { initDatabase } from './db/database.js';
import { createApp } from './app.js';
import { initTelegramBot, stopTelegramBot } from './bot/telegramBot.js';

function bootstrap() {
  initDatabase();
  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 [u.uzbn Server] http://localhost:${env.PORT} portida ishga tushdi`);
    console.log(`📁 [SQLite] Baza manzili: ${env.DB_PATH}`);
    console.log(`🖼  [Uploads] Rasmlar papkasi: ${env.UPLOADS_DIR}`);
  });

  initTelegramBot();

  const shutdown = (signal) => {
    console.log(`\n🛑 [${signal}] Server to‘xtatilmoqda...`);
    stopTelegramBot(signal);
    server.close(() => {
      process.exit(0);
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();
