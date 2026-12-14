import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import apiRouter from './routes/api.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      // Allow frontend on another origin (e.g. localhost:5173) to load /uploads/* images
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser clients (curl/healthchecks) or explicitly allowed origins
        if (!origin) {
          return callback(null, true);
        }
        if (env.CORS_ORIGINS.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('CORS_NOT_ALLOWED'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
      credentials: false,
      maxAge: 86400,
    })
  );

  app.use(express.json({ limit: '100kb' }));

  // Serve downloaded product images locally from server/uploads/
  app.use(
    '/uploads',
    express.static(env.UPLOADS_DIR, {
      fallthrough: false,
      index: false,
      maxAge: '7d',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
