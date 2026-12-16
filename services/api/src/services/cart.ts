import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';
import type { Lang } from '../lib/lang.js';

export interface CartSettings {
  maxPayloadG: number;
  boxWeightG: number;
  maxDimensionMm: number;
  deliveryFeePaise: number;
  priorityFeePaise: number;
}
export const DEFAULT_SETTINGS: CartSettings = {
  maxPayloadG: 2500, boxWeightG: 150, maxDimensionMm: 300,
  deliveryFeePaise: 2900, priorityFeePaise: 3000,
};

export interface ResolvedProduct {
  id: string; name: string; unitPricePaise: number; weightG: number;
  maxDimMm: number; needsPrescription: boolean; maxQtyPerOrder: number; availableQty: number;
}

export interface QuoteInput {
  products: Map<string, ResolvedProduct>;
  items: { product_id: string; qty: number }[];
  priority: boolean;
  serviceable: boolean;
  hubClosed: boolean;
  holds: ('WEATHER_HOLD' | 'KITE_MODE')[];
  settings: CartSettings;
}

// Pure pricing core (no DB) so totals are unit-testable.
// GST is already included in the MRP (Indian retail). This is the tax component
// contained in the goods subtotal, shown for transparency; it does not change the total.
// shortcut: flat 5% (OTC medicine rate), upgrade to per-HSN category rates when products carry an HSN code.
export const GST_RATE_PCT = 5;
export function gstPaise(subtotalPaise: number): number {
  return Math.round((subtotalPaise * GST_RATE_PCT) / (100 + GST_RATE_PCT));
}

export function computeQuote(input: QuoteInput) {
  const { products, items, priority, serviceable, hubClosed, holds, settings } = input;
  const lines = [];
  let subtotal = 0;
  let itemsWeight = 0;
  let maxDim = 0;
  let needsPrescription = false;
  const reasons = new Set<string>();

  for (const { product_id, qty } of items) {
    const p = products.get(product_id);
    if (!p) throw new AppError(404, 'PRODUCT_NOT_FOUND', `Product ${product_id} not found`);
    const lineTotal = p.unitPricePaise * qty;
    const weight = p.weightG * qty;
    let ok = true;
    let issue: string | null = null;
    if (qty > p.availableQty) { ok = false; issue = 'OUT_OF_STOCK'; reasons.add('OUT_OF_STOCK'); }
    else if (qty > p.maxQtyPerOrder) { ok = false; issue = 'QTY_ABOVE_MAX'; reasons.add('QTY_ABOVE_MAX'); }

    subtotal += lineTotal;
    itemsWeight += weight;
    maxDim = Math.max(maxDim, p.maxDimMm);
    if (p.needsPrescription) needsPrescription = true;

    lines.push({
      product_id, name: p.name, qty, unit_price_paise: p.unitPricePaise,
      line_total_paise: lineTotal, weight_g: weight, available_qty: p.availableQty, ok, issue,
    });
  }

  const totalWeight = itemsWeight + settings.boxWeightG;
  const withinPayload = totalWeight <= settings.maxPayloadG;
  const boxSizeOk = maxDim <= settings.maxDimensionMm;
  const deliveryFee = settings.deliveryFeePaise;
  const priorityFee = priority ? settings.priorityFeePaise : 0;

  if (!withinPayload) reasons.add('OVER_PAYLOAD');
  if (!boxSizeOk) reasons.add('BOX_TOO_LARGE');
  if (needsPrescription) reasons.add('PRESCRIPTION_REQUIRED');
  if (!serviceable) reasons.add('DROP_POINT_RESTRICTED');
  if (hubClosed) reasons.add('HUB_CLOSED');
  for (const h of holds) reasons.add(h);

  return {
    lines,
    subtotal_paise: subtotal,
    gst_paise: gstPaise(subtotal),
    delivery_fee_paise: deliveryFee,
    priority_fee_paise: priorityFee,
    total_paise: subtotal + deliveryFee + priorityFee,
    total_weight_g: totalWeight,
    payload_limit_g: settings.maxPayloadG,
    within_payload: withinPayload,
    box_size_ok: boxSizeOk,
    needs_prescription: needsPrescription,
    serviceable,
    blocking_reasons: [...reasons],
  };
}

async function loadSettings(): Promise<CartSettings> {
  const rows = await prisma.setting.findMany({ where: { key: { in: ['payload_limits', 'fees'] } } });
  const s = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    const v = row.value as Record<string, number>;
    if (row.key === 'payload_limits') {
      if (v.max_payload_g) s.maxPayloadG = v.max_payload_g;
      if (v.box_weight_g) s.boxWeightG = v.box_weight_g;
      if (v.max_dimension_mm) s.maxDimensionMm = v.max_dimension_mm;
    } else if (row.key === 'fees') {
      if (v.delivery_paise) s.deliveryFeePaise = v.delivery_paise;
      if (v.priority_paise) s.priorityFeePaise = v.priority_paise;
    }
  }
  return s;
}

export async function quoteCart(input: {
  dropPointId: string; items: { product_id: string; qty: number }[]; priority: boolean; lang: Lang;
}) {
  if (!input.items.length) throw new AppError(400, 'EMPTY_CART', 'Cart is empty');

  const drop = await prisma.dropPoint.findUnique({ where: { id: input.dropPointId } });
  if (!drop) throw new AppError(404, 'DROP_POINT_NOT_FOUND', 'Drop point not found');
  const hubId = drop.hubId;

  const ids = [...new Set(input.items.map((i) => i.product_id))];
  const nameCol = { en: 'nameEn', gu: 'nameGu', hi: 'nameHi' }[input.lang];
  const prodRows = await prisma.$queryRawUnsafe<{
    id: string; name: string; unitPricePaise: number; weightG: number; maxDimMm: number;
    needsPrescription: boolean; maxQtyPerOrder: number; availableQty: number;
  }[]>(
    `SELECT p.id, COALESCE(NULLIF(p."${nameCol}", ''), p."nameEn") AS name,
            p."pricePaise" AS "unitPricePaise", p."weightG" AS "weightG",
            GREATEST(COALESCE(p."lengthMm",0), COALESCE(p."widthMm",0), COALESCE(p."heightMm",0)) AS "maxDimMm",
            p."needsPrescription" AS "needsPrescription", p."maxQtyPerOrder" AS "maxQtyPerOrder",
            GREATEST(COALESCE(i.quantity,0) - COALESCE(i.reserved,0), 0) AS "availableQty"
     FROM products p LEFT JOIN inventory i ON i."productId" = p.id AND i."hubId" = $1
     WHERE p.id = ANY($2) AND p."isActive" = true`,
    hubId, ids,
  );
  const products = new Map<string, ResolvedProduct>();
  for (const r of prodRows) products.set(r.id, { ...r, availableQty: Number(r.availableQty), maxDimMm: Number(r.maxDimMm) });
  for (const id of ids) if (!products.has(id)) throw new AppError(404, 'PRODUCT_NOT_FOUND', `Product ${id} not found`);

  const now = new Date();
  const holdRows = await prisma.hold.findMany({
    where: {
      active: true,
      OR: [{ scope: 'city' }, { scope: 'hub', hubId }],
      startsAt: { lte: now },
      AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }],
    },
  });
  const holds = holdRows
    .map((h) => (h.type === 'weather' ? 'WEATHER_HOLD' : h.type === 'kite' ? 'KITE_MODE' : null))
    .filter((x): x is 'WEATHER_HOLD' | 'KITE_MODE' => x !== null);

  const settings = await loadSettings();
  const body = computeQuote({
    products, items: input.items, priority: input.priority,
    serviceable: drop.serviceable, hubClosed: false, holds, settings,
  });

  const estimate = await estimateEta(hubId, input.dropPointId);
  return { hub_id: hubId, ...body, estimate };
}

async function estimateEta(hubId: string, dropPointId: string) {
  const rows = await prisma.$queryRaw<{ m: number }[]>`
    SELECT ST_Distance(h.location, d.location) AS m
    FROM hubs h, drop_points d WHERE h.id = ${hubId} AND d.id = ${dropPointId}`;
  const m = rows.length ? Number(rows[0].m) : 0;
  return {
    drone_eta_min: Math.round(m / (15 * 60) + 4), // 15 m/s cruise + 4 min handling
    bike_eta_min: Math.round(m / 300 + 5), // ~18 km/h + 5 min handling
  };
}
