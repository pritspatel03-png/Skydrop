import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { requestId } from './middleware/requestId.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { v1Router } from './routes/v1/index.js';
import { stripeWebhookRouter } from './routes/webhooks.js';
import { buildOpenApiDocument } from './lib/openapi.js';
import { version } from './lib/version.js';

export function createApp() {
  const app = express();

  // Behind Caddy in staging/prod: trust the proxy so req.ip / protocol are real.
  app.set('trust proxy', 1);
  app.use(requestId);
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins }));

  // S5-BE-02: the Stripe webhook needs the raw body for signature verification, so
  // mount it before the JSON body parser.
  app.use('/api/v1/webhooks/stripe', express.raw({ type: '*/*' }), stripeWebhookRouter);

  app.use(express.json({ limit: '1mb' }));
  app.get('/api/v1/files/:id', async (req,res,next) => {
    try {
      const { localFile } = await import('./services/rxStorage.js');
      const file = await localFile(req.params.id, String(req.query.expires), String(req.query.sig));
      res.set('Cache-Control','private, no-store').type(file.mime).send(file.bytes);
    } catch (err) { next(err); }
  });
  app.use(pinoHttp({ logger, genReqId: (_req, res) => res.locals.requestId }));

  // OpenAPI spec + docs. Spec is built once from the zod registry.
  const openapi = buildOpenApiDocument(version);
  app.get('/api/v1/openapi.json', (_req, res) => res.json(openapi));
  app.use('/api/v1/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  app.use('/api/v1', v1Router);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
