import { startGroundClock } from './services/ground.js';
import { startRecovery } from './services/dispatch.js';
import { createServer } from 'node:http';
import { initSentry } from './lib/sentry.js';
import { createApp } from './app.js';
import { config } from './lib/config.js';
import { logger } from './lib/logger.js';
import { attachWebSocket } from './lib/ws.js';
import { startTelemetryIngest, startTelemetryWatchdog } from './services/telemetry.js';
import { startWeatherPoll } from './services/safety.js';
import { startEtaUpdates } from './services/eta.js';
import { expireAssistantSessions } from './services/assistant.js';
import { startDailySummary } from './services/dailySummary.js';
import { startUnpaidSweep } from './services/payments.js';

import { startRefillJob } from './services/refill.js';
import { sosRetention, startSosClock } from './services/sos.js';
import { startRentClock } from './services/rent.js';

initSentry();
const server = createServer(createApp());
attachWebSocket(server);

server.listen(config.PORT, () => {
  logger.info(`SkyDrop API listening on :${config.PORT} (${config.NODE_ENV})`);
  console.log(`SkyDrop API on http://localhost:${config.PORT}/api/v1/health`);
  // Live telemetry: ingest the simulator's Redis stream and watch for dropouts.
  void startTelemetryIngest().catch((err) => logger.error({ err }, 'telemetry ingest failed to start'));
  startTelemetryWatchdog();
  startEtaUpdates();
  startGroundClock();
  startRecovery();
  startWeatherPoll(); // S5-BE-01: automatic go/no-go holds
  const clean = () => import('./services/rxStorage.js').then(m => m.expireFiles()).catch(() => logger.warn('Prescription retention job failed'));
  void clean();
  setInterval(clean, 86400000);
  const forget = () => expireAssistantSessions().catch(() => logger.warn('Assistant retention job failed'));
  void forget();
  setInterval(forget, 86400000);
  startDailySummary(); // S7-ML-04
  startUnpaidSweep(); // S5-BE-02: auto-cancel unpaid orders after 15 min
  startRefillJob(); // S8-BE-02
  startSosClock(); // S9-BE-03: timers live in the database, so a restart keeps them
  startRentClock(); // S9-BE-06
  const scrub = () => sosRetention().catch(() => logger.warn('SOS retention job failed'));
  void scrub();
  setInterval(scrub, 86400000);
});
