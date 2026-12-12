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
v1Router.use('/ops', opsRouter);
v1Router.use('/hub', hubRouter);
v1Router.use('/ml', mlRouter);
