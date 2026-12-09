import { Router } from 'express';
import { healthRouter } from './health.js';
import { echoRouter } from './echo.js';

export const v1Router = Router();

v1Router.use(healthRouter);
v1Router.use(echoRouter);
