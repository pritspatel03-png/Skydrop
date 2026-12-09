import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.js';
import type { AuthUser } from './auth.js';

// Use after requireAuth. Restricts a route to the given roles.
export function requireRoles(...roles: string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(new AppError(401, 'UNAUTHORIZED', 'Login required'));
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'Not allowed for your role'));
    }
    next();
  };
}

// Hub staff (bound to a hub) or admin.
export const requireHubStaff: RequestHandler = (req, _res, next) => {
  if (!req.user) return next(new AppError(401, 'UNAUTHORIZED', 'Login required'));
  if (req.user.role === 'admin') return next();
  if (req.user.role !== 'hub_staff' || !req.user.hubId) {
    return next(new AppError(403, 'FORBIDDEN', 'Hub staff only'));
  }
  next();
};

// Order-scoped access, called inside handlers once the order is loaded:
//  - admin/dispatcher: any order
//  - hub_staff: only orders of their own hub (else WRONG_HUB)
//  - customer: only their own orders (else NOT_YOUR_ORDER)
export function assertOrderAccess(user: AuthUser, order: { userId: string; hubId: string }): void {
  if (user.role === 'admin' || user.role === 'dispatcher') return;
  if (user.role === 'hub_staff') {
    if (order.hubId !== user.hubId) throw new AppError(403, 'WRONG_HUB', 'Order belongs to another hub');
    return;
  }
  if (order.userId !== user.id) throw new AppError(403, 'NOT_YOUR_ORDER', 'This is not your order');
}
