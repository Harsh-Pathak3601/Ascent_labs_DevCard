import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { githubRouter } from './modules/github/github.routes.js';
import { sendSuccess } from './shared/utils/response.js';

export function createApp() {
  const app = express();

  const allowedOrigins = [
    env.CLIENT_URL,
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
      : []),
  ];

  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', apiRateLimiter);

  app.get('/api/v1/health', (_req, res) => {
    sendSuccess(
      res,
      {
        status: 'ok',
        service: 'devcard-server',
        uptimeSeconds: Math.round(process.uptime()),
      },
      'Healthy',
    );
  });

  app.use('/api/v1/github', githubRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
