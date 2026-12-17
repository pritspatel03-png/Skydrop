import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { langFrom } from '../../lib/lang.js';
import { quoteCart, estimateEta } from '../../services/cart.js';

export const cartRouter = Router();

const schema = z.object({
  drop_point_id: z.string().min(1),
  items: z.array(z.object({ product_id: z.string().min(1), qty: z.number().int().positive() })),
  priority: z.boolean().default(false),
});

cartRouter.post('/cart/quote', requireAuth, validateBody(schema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof schema>;
    res.json(
      await quoteCart({
        dropPointId: body.drop_point_id, items: body.items, priority: body.priority, lang: langFrom(),
      }),
    );
  } catch (err) {
    next(err);
  }
});

import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../lib/errors.js';
cartRouter.get('/cart/estimate/:id', requireAuth, async (req, res, next) => {
  try {
    const drop = await prisma.dropPoint.findUnique({ where: { id: req.params.id } });
    if (!drop) throw new AppError(404, 'DROP_POINT_NOT_FOUND', 'Unknown drop point');
    res.json(await estimateEta(drop.hubId, drop.id));
  } catch (err) { next(err); }
});
