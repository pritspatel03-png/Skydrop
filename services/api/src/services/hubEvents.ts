import { prisma } from '../lib/prisma.js';
import { publish } from '../lib/events.js';

export type HubOrderEvent = 'new' | 'cancelled' | 'drone_assigned' | 'drone_returned';

// Publish {type:'hub_order', event, order: summary} on hub:{hub_id} (S3-BE-03),
// so hub tablets update live. Best-effort: a missing order is simply skipped.
export async function publishHubOrder(
  event: HubOrderEvent, orderId: string, extra: Record<string, unknown> = {},
): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { _count: { select: { items: true } }, dropPoint: { select: { name: true } } },
  });
  if (!order) return;
  await publish(`hub:${order.hubId}`, {
    type: 'hub_order',
    event,
    order: {
      id: order.id,
      created_at: order.createdAt.toISOString(),
      status: order.status,
      priority: order.priority,
      items_count: order._count.items,
      total_weight_g: order.totalWeightG,
      drop_point_name: order.dropPoint?.name ?? null,
      ...extra,
    },
  });
}

// Drone came home: lighter payload (no order context needed).
export async function publishDroneReturned(hubId: string, droneId: string): Promise<void> {
  await publish(`hub:${hubId}`, { type: 'hub_order', event: 'drone_returned', drone_id: droneId });
}
