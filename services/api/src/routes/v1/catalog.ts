import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../lib/errors.js';
import { langFrom } from '../../lib/lang.js';
import { listCategories, searchProducts, productDetail } from '../../services/catalog.js';

export const catalogRouter = Router();

catalogRouter.get('/categories', requireAuth, async (req, res, next) => {
  try {
    res.json(await listCategories(langFrom(req)));
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products', requireAuth, async (req, res, next) => {
  try {
    const hubId = req.query.hub_id;
    if (typeof hubId !== 'string' || !hubId) throw new AppError(400, 'HUB_ID_REQUIRED', 'hub_id is required');
    let limit = Number(req.query.limit ?? 20);
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) limit = 20;
    res.json(
      await searchProducts({
        hubId,
        query: typeof req.query.query === 'string' ? req.query.query : undefined,
        category: typeof req.query.category === 'string' ? req.query.category : undefined,
        cursor: typeof req.query.cursor === 'string' ? req.query.cursor : undefined,
        limit,
        lang: langFrom(req),
      }),
    );
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products/:id', requireAuth, async (req, res, next) => {
  try {
    const hubId = req.query.hub_id;
    if (typeof hubId !== 'string' || !hubId) throw new AppError(400, 'HUB_ID_REQUIRED', 'hub_id is required');
    res.json(await productDetail(req.params.id, hubId, langFrom(req)));
  } catch (err) {
    next(err);
  }
});
