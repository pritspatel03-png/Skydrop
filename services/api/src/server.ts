import { createApp } from './app.js';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';

const app = createApp();

app.listen(config.PORT, () => {
  logger.info(`SkyDrop API listening on :${config.PORT} (${config.NODE_ENV})`);
  console.log(`SkyDrop API on http://localhost:${config.PORT}/api/v1/health`);
});
