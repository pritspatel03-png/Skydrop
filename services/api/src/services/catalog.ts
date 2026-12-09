import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../lib/errors.js';

export type Lang = 'en' | 'gu' | 'hi';
const nameCol = { en: 'nameEn', gu: 'nameGu', hi: 'nameHi' } as const;

// Localized name, falling back to English when the gu/hi name is empty.
const nameSql = (lang: Lang) =>
  Prisma.raw(`COALESCE(NULLIF("${nameCol[lang]}", ''), "nameEn")`);

export async function listCategories(lang: Lang) {
  const rows = await prisma.$queryRaw<{ id: string; name: string; icon: string | null; sort: number }[]>`
    SELECT id, ${nameSql(lang)} AS name, icon, sort FROM categories ORDER BY sort`;
  return { items: rows };
}

function encodeCursor(offset: number) {
  return Buffer.from(JSON.stringify({ o: offset })).toString('base64');
}
function decodeCursor(cursor?: string): number {
  if (!cursor) return 0;
  try {
    const o = JSON.parse(Buffer.from(cursor, 'base64').toString()).o;
    return Number.isInteger(o) && o >= 0 ? o : 0;
  } catch {
    return 0;
  }
}

export async function searchProducts(opts: {
  hubId: string; query?: string; category?: string; limit: number; cursor?: string; lang: Lang;
}) {
  const { hubId, query, category, limit, cursor, lang } = opts;

  const hub = await prisma.hub.findUnique({ where: { id: hubId } });
  if (!hub) throw new AppError(404, 'HUB_NOT_FOUND', 'Hub not found');
  if (query !== undefined && query.trim().length < 2) {
    throw new AppError(400, 'QUERY_TOO_SHORT', 'Search query must be at least 2 characters');
  }

  const offset = decodeCursor(cursor);
  const where: Prisma.Sql[] = [Prisma.sql`p."isActive" = true`];
  if (category) where.push(Prisma.sql`p."categoryId" = ${category}`);
  if (query) {
    const q = query.trim();
    where.push(Prisma.sql`(
      ${nameExpr('p', lang)} ILIKE ${'%' + q + '%'}
      OR p.sku ILIKE ${'%' + q + '%'}
      OR similarity(${nameExpr('p', lang)}, ${q}) > 0.15
    )`);
  }
  const whereSql = Prisma.sql`WHERE ${Prisma.join(where, ' AND ')}`;
  const simOrder = query
    ? Prisma.sql`similarity(${nameExpr('p', lang)}, ${query.trim()}) DESC,`
    : Prisma.empty;

  const rows = await prisma.$queryRaw<ProductRow[]>`
    SELECT p.id, ${nameSql(lang)} AS name, p."categoryId" AS "categoryId", p."imageUrl" AS "imageUrl",
           p."pricePaise" AS "pricePaise", p."mrpPaise" AS "mrpPaise", p."weightG" AS "weightG",
           p."packSize" AS "packSize", p."needsPrescription" AS "needsPrescription",
           GREATEST(COALESCE(i.quantity,0) - COALESCE(i.reserved,0), 0) AS "availableQty"
    FROM products p
    LEFT JOIN inventory i ON i."productId" = p.id AND i."hubId" = ${hubId}
    ${whereSql}
    ORDER BY (GREATEST(COALESCE(i.quantity,0) - COALESCE(i.reserved,0), 0) > 0) DESC,
             ${simOrder} p.id ASC
    LIMIT ${limit + 1} OFFSET ${offset}`;

  const hasMore = rows.length > limit;
  const page = rows.slice(0, limit);
  return {
    items: page.map((r) => ({
      id: r.id, name: r.name, category_id: r.categoryId, image_url: r.imageUrl,
      price_paise: r.pricePaise, mrp_paise: r.mrpPaise, weight_g: r.weightG,
      pack_size: r.packSize, needs_prescription: r.needsPrescription,
      in_stock: Number(r.availableQty) > 0, available_qty: Number(r.availableQty),
    })),
    next_cursor: hasMore ? encodeCursor(offset + limit) : null,
  };
}

export async function productDetail(id: string, hubId: string, lang: Lang) {
  const rows = await prisma.$queryRaw<DetailRow[]>`
    SELECT p.id, ${nameSql(lang)} AS name, p.description, p."categoryId" AS "categoryId",
           p."imageUrl" AS "imageUrl", p."pricePaise" AS "pricePaise", p."mrpPaise" AS "mrpPaise",
           p."weightG" AS "weightG", p."lengthMm" AS "lengthMm", p."widthMm" AS "widthMm",
           p."heightMm" AS "heightMm", p."packSize" AS "packSize",
           p."needsPrescription" AS "needsPrescription", p."maxQtyPerOrder" AS "maxQtyPerOrder",
           GREATEST(COALESCE(i.quantity,0) - COALESCE(i.reserved,0), 0) AS "availableQty"
    FROM products p
    LEFT JOIN inventory i ON i."productId" = p.id AND i."hubId" = ${hubId}
    WHERE p.id = ${id} AND p."isActive" = true`;
  if (!rows.length) throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  const r = rows[0];
  return {
    id: r.id, name: r.name, description: r.description, category_id: r.categoryId,
    image_url: r.imageUrl, price_paise: r.pricePaise, mrp_paise: r.mrpPaise, weight_g: r.weightG,
    dimensions_mm: { l: r.lengthMm, w: r.widthMm, h: r.heightMm },
    pack_size: r.packSize, needs_prescription: r.needsPrescription,
    max_qty_per_order: r.maxQtyPerOrder,
    in_stock: Number(r.availableQty) > 0, available_qty: Number(r.availableQty),
  };
}

const nameExpr = (alias: string, lang: Lang) =>
  Prisma.raw(`COALESCE(NULLIF(${alias}."${nameCol[lang]}", ''), ${alias}."nameEn")`);

interface ProductRow {
  id: string; name: string; categoryId: string; imageUrl: string | null;
  pricePaise: number; mrpPaise: number; weightG: number; packSize: string | null;
  needsPrescription: boolean; availableQty: number | bigint;
}
interface DetailRow extends ProductRow {
  description: string | null; lengthMm: number | null; widthMm: number | null;
  heightMm: number | null; maxQtyPerOrder: number;
}
