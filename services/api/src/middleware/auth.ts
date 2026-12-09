import type { RequestHandler } from 'express';
import { verifyAccess } from '../lib/jwt.js';
import { AppError } from '../lib/errors.js';

export interface AuthUser {
  id: string;
  role: string;
  hubId: string | null;
  isPharmacist: boolean;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Requires a valid Bearer access token; attaches req.user.
export const requireAuth: RequestHandler = (req, _res, next) => {
  try {
    const header = req.header('authorization');
    if (!header?.startsWith('Bearer ')) {
      throw new AppError(401, 'UNAUTHORIZED', 'Missing bearer token');
    }
    const claims = verifyAccess(header.slice(7));
    req.user = {
      id: claims.sub,
      role: claims.role,
      hubId: claims.hub_id,
      isPharmacist: claims.is_pharmacist,
    };
    next();
  } catch (err) {
    next(err);
  }
};
