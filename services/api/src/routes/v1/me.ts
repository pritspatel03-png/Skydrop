import { Router } from 'express';
import { z } from 'zod';
import { validateBody } from '../../middleware/validate.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';

export const meRouter = Router();

function present(u: {
  id: string; phone: string; name: string | null; role: string; language: string;
  hubId: string | null; defaultDropPointId: string | null; createdAt: Date;
}) {
  return {
    id: u.id, phone: u.phone, name: u.name, role: u.role, language: u.language,
    hub_id: u.hubId, default_drop_point_id: u.defaultDropPointId,
    created_at: u.createdAt.toISOString(),
  };
}

meRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'User not found');
    res.json(present(user));
  } catch (err) {
    next(err);
  }
});

const patchSchema = z.object({
  name: z.string().optional(),
  language: z.string().optional(),
  default_drop_point_id: z.string().optional(),
});

meRouter.patch('/me', requireAuth, validateBody(patchSchema), async (req, res, next) => {
  try {
    const body = req.body as z.infer<typeof patchSchema>;
    const data: { name?: string; language?: 'en' | 'gu' | 'hi'; defaultDropPointId?: string } = {};

    if (body.name !== undefined) {
      if (body.name.length > 60) throw new AppError(422, 'NAME_TOO_LONG', 'Name must be at most 60 characters');
      data.name = body.name;
    }
    if (body.language !== undefined) {
      if (!['en', 'gu', 'hi'].includes(body.language)) {
        throw new AppError(422, 'INVALID_LANGUAGE', 'Allowed languages: en, gu, hi');
      }
      data.language = body.language as 'en' | 'gu' | 'hi';
    }
    if (body.default_drop_point_id !== undefined) {
      const dp = await prisma.dropPoint.findUnique({ where: { id: body.default_drop_point_id } });
      if (!dp) throw new AppError(404, 'DROP_POINT_NOT_FOUND', 'Drop point not found');
      data.defaultDropPointId = body.default_drop_point_id;
    }

    const user = await prisma.user.update({ where: { id: req.user!.id }, data });
    res.json(present(user));
  } catch (err) {
    next(err);
  }
});
