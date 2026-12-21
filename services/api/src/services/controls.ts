import { canFinish } from './droneChoice.js';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import { simClient } from '../lib/simClient.js';
import { publish } from '../lib/events.js';
import { newId } from '../lib/ids.js';
import { resumeDispatch } from './dispatch.js';

export async function controlOrder(
  id: string,
  action: string,
  actorUserId: string,
  reason: string,
  droneId: string,
) {
  if (action === 'hold' && !reason) throw new AppError(422, 'REASON_REQUIRED', 'Enter a reason');
  const result = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM orders WHERE id = ${id} FOR UPDATE`;
    const order = await tx.order.findUnique({ where: { id } });
    if (!order) throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
    let status = order.status;
    if (action === 'release') {
      const previous = await tx.auditLog.findFirst({
        where: { entity: 'order', entityId: id, action: 'hold' },
        orderBy: { id: 'desc' },
      });
      if (status !== 'on_hold' || !previous)
        throw new AppError(409, 'INVALID_STATUS', 'Order is not held');
      status = (previous.payload as { previous: typeof status }).previous;
    } else {
      if (
        !['paid', 'accepted', 'packing', 'ready'].includes(status) ||
        (await tx.flight.findFirst({ where: { orderId: id, status: 'in_progress' } }))
      ) {
        throw new AppError(
          409,
          action === 'reassign' ? 'CANNOT_REASSIGN_IN_FLIGHT' : 'INVALID_STATUS',
          'Order cannot be changed',
        );
      }
      if (action === 'hold') status = 'on_hold';
      else {
        const flight = await tx.flight.findFirst({ where: { orderId: id, status: 'planned' } });
        if (!flight) throw new AppError(409, 'DRONE_NOT_AVAILABLE', 'No planned flight');
        const claimed = await tx.drone.updateMany({
          where: {
            id: droneId,
            hubId: order.hubId,
            status: 'idle',
            health: 'ok',
            maxPayloadG: { gte: order.totalWeightG },
            rangeKm: { gte: Number(flight.distanceKm) * 2 },
          },
          data: { status: 'assigned' },
        });
        const next = claimed.count ? await tx.drone.findUniqueOrThrow({ where: { id: droneId } }) : null;
        // Throwing rolls the claim back.
        if (!next || !(await canFinish(order, next, order.totalWeightG, tx))) {
          throw new AppError(409, 'DRONE_NOT_AVAILABLE', 'Drone unavailable');
        }
        await tx.flight.update({ where: { id: flight.id, status: 'planned' }, data: { droneId } });
        await tx.drone.updateMany({
          where: { id: flight.droneId, status: 'assigned' },
          data: { status: 'idle' },
        });
      }
    }
    await tx.order.update({
      where: { id },
      data: { status, holdReason: action === 'hold' ? reason : null },
    });
    await tx.orderEvent.create({
      data: {
        orderId: id,
        status,
        actorUserId,
        actorType: 'dispatcher',
        note: [action, reason, droneId].join(' ').trim(),
      },
    });
    await tx.auditLog.create({
      data: {
        actorUserId,
        action,
        entity: 'order',
        entityId: id,
        payload: { reason, droneId, previous: order.status },
      },
    });
    return { order_id: id, status, drone_id: droneId || undefined };
  });
  await publish('order:' + id, { type: 'order_status', ...result, at: new Date().toISOString() });
  if (action === 'release') void resumeDispatch(id).catch(() => undefined);
  return result;
}

export async function commandDrone(
  id: string,
  action: string,
  actorUserId: string,
  reason: string,
) {
  if (!['pause', 'resume', 'return_to_hub', 'emergency_land'].includes(action))
    throw new AppError(422, 'INVALID_ACTION', 'Unknown command');
  if (action === 'emergency_land' && !reason)
    throw new AppError(422, 'REASON_REQUIRED', 'Enter a reason');
  const flight = await prisma.flight.findFirst({ where: { droneId: id, status: 'in_progress' } });
  if (!flight) throw new AppError(409, 'DRONE_NOT_AVAILABLE', 'No active flight');
  await prisma.auditLog.create({
    data: {
      entity: 'drone',
      entityId: id,
      action,
      actorUserId,
      payload: { reason, flightId: flight.id },
    },
  });
  await simClient.command(id, action);
  if (action === 'emergency_land') {
    const orderId = flight.orderId;
    await prisma.$transaction(async (tx) => {
      const changed = await tx.order.updateMany({
        where: { id: orderId, status: 'in_flight' },
        data: { status: 'failed' },
      });
      if (changed.count)
        await tx.orderEvent.create({
          data: { orderId, status: 'failed', actorUserId, actorType: 'dispatcher', note: reason },
        });
    });
    await publish('order:' + orderId, {
      type: 'order_status',
      status: 'failed',
      order_id: orderId,
    });
    await publish('ops', {
      type: 'alert',
      level: 'critical',
      code: 'EMERGENCY_LAND',
      drone_id: id,
      order_id: orderId,
      message: reason,
    });
  }
  return { accepted: true, drone_id: id, action };
}

export async function toggleKite(enabled: boolean, actorUserId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.setting.upsert({
      where: { key: 'kite_mode' },
      create: { key: 'kite_mode', value: { enabled }, updatedBy: actorUserId },
      update: { value: { enabled }, version: { increment: 1 }, updatedBy: actorUserId },
    });
    await tx.hold.updateMany({
      where: { type: 'kite', active: true },
      data: { active: false, endsAt: new Date() },
    });
    if (enabled)
      await tx.hold.create({
        data: {
          id: newId('hld'),
          type: 'kite',
          scope: 'city',
          active: true,
          createdBy: actorUserId,
          startsAt: new Date(),
          reason: 'Kite activity',
        },
      });
    await tx.auditLog.create({
      data: { action: 'kite_mode', actorUserId, entity: 'setting', payload: { enabled } },
    });
    return { enabled };
  });
}
