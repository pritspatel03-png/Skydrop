import { Router } from 'express';
import { healthRouter } from './health.js';
import { configRouter } from './config.js';
import { echoRouter } from './echo.js';
import { authRouter } from './auth.js';
import { meRouter } from './me.js';
import { dropPointsRouter } from './dropPoints.js';
import { catalogRouter } from './catalog.js';
import { cartRouter } from './cart.js';
import { ordersRouter } from './orders.js';
import { opsRouter } from './ops.js';
import { hubRouter } from './hub.js';
import { mlRouter } from './ml.js';
import { insightsRouter } from './insights.js';
import { safetyRouter } from './safety.js';
import { rxRouter } from './rx.js';
import { assistantRouter } from './assistant.js';
import { paymentsRouter } from './payments.js';

import { s8Router } from './s8.js';
import { s9Router } from './s9.js';

export const v1Router = Router();

v1Router.use(healthRouter);
v1Router.use(configRouter);
v1Router.use(echoRouter);
v1Router.use(authRouter);
v1Router.use(meRouter);
v1Router.use(dropPointsRouter);
v1Router.use(catalogRouter);
v1Router.use(cartRouter);
v1Router.use(ordersRouter);
v1Router.use(safetyRouter);
v1Router.use(paymentsRouter);
v1Router.use(rxRouter);
v1Router.use(assistantRouter);
v1Router.use(s8Router); // before /ops, /hub and /insights, which set their own auth
v1Router.use(s9Router);
v1Router.use('/ops', opsRouter);
v1Router.use('/hub', hubRouter);
v1Router.use('/ml', mlRouter);
v1Router.use('/insights', insightsRouter);
