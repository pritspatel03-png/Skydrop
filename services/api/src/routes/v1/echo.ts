import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { registry } from '../../lib/openapi.js';

// Tiny example route: proves the validation + error contract end to end.
// Remove or repurpose when real routes land in Sprint 1.
const EchoBody = registry.register(
  'EchoBody',
  z.object({ message: z.string().min(1) }).openapi('EchoBody', { example: { message: 'hi' } }),
);

registry.registerPath({
  method: 'post',
  path: '/api/v1/echo',
  summary: 'Echo a message (example route for the validation/error contract)',
  request: {
    body: { content: { 'application/json': { schema: EchoBody } } },
  },
  responses: {
    200: { description: 'Echoed', content: { 'application/json': { schema: EchoBody } } },
  },
});

export const echoRouter = Router();

echoRouter.post('/echo', validateBody(EchoBody), (req, res) => {
  res.json({ message: req.body.message });
});
