import { createServer } from 'node:http';
import { initSentry } from './lib/sentry.js';
import { createApp } from './app.js';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { attachWebSocket } from './lib/ws.js';
import { startTelemetryIngest, startTelemetryWatchdog } from './services/telemetry.js';
import { startWeatherPoll } from './services/safety.js';

initSentry();
const server = createServer(createApp());
attachWebSocket(server);

server.listen(config.PORT, () => {
  logger.info(`SkyDrop API listening on :${config.PORT} (${config.NODE_ENV})`);
  console.log(`SkyDrop API on http://localhost:${config.PORT}/api/v1/health`);
  // Live telemetry: ingest the simulator's Redis stream and watch for dropouts.
  void startTelemetryIngest().catch((err) => logger.error({ err }, 'telemetry ingest failed to start'));
  startTelemetryWatchdog();
  startWeatherPoll(); // S5-BE-01: automatic go/no-go holds
});
