import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { langFrom } from '../../lib/lang.js';
import { quoteCart } from '../../services/cart.js';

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
        dropPointId: body.drop_point_id, items: body.items, priority: body.priority, lang: langFrom(req),
      }),
    );
  } catch (err) {
    next(err);
  }
});
