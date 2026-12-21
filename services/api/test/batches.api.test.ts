// S7-BE-04 against a real database: the error codes and the alert actions.
import { describe, expect, it, beforeAll } from 'vitest';
import { prisma } from '../src/lib/prisma';
import { actOnAlert, consume, expiryAlerts, receiveBatch, today } from '../src/services/batches';

const day = (n: number) => new Date(today().getTime() + n * 86400000).toISOString().slice(0, 10);

describe('S7-BE-04 batches (database)', () => {
  beforeAll(async () => {
    await prisma.$executeRawUnsafe(`INSERT INTO hubs (id, name, address, location, "openingTime", "closingTime", "updatedAt")
      VALUES ('hub_bt', 'Batch hub', 'x', ST_GeogFromText('SRID=4326;POINT(72.5 23)'), '08:00', '22:00', now())`);
    await prisma.category.create({ data: { id: 'cat_bt', nameEn: 'c', nameGu: 'c', nameHi: 'c' } });
    await prisma.product.create({
      data: { id: 'prd_bt', sku: 'BT1', categoryId: 'cat_bt', nameEn: 'Item', nameGu: 'Item', nameHi: 'Item', pricePaise: 1000, mrpPaise: 1000, weightG: 10 },
    });
  });

  it('refuses a past date and a bad quantity', async () => {
    const base = { product_id: 'prd_bt', batch_no: 'A', expiry_date: day(-1), qty: 5 };
    await expect(receiveBatch('hub_bt', base, 'u')).rejects.toMatchObject({ code: 'EXPIRY_IN_PAST' });
    await expect(receiveBatch('hub_bt', { ...base, expiry_date: day(30), qty: 0 }, 'u')).rejects.toMatchObject({ code: 'QTY_INVALID' });
  });

  it('keeps batches and stock in step, and counts near-expiry sales as saved', async () => {
    await receiveBatch('hub_bt', { product_id: 'prd_bt', batch_no: 'NEAR', expiry_date: day(10), qty: 5 }, 'u');
    await prisma.$transaction((tx) => consume(tx, 'hub_bt', 'prd_bt', 2));
    const alerts = await expiryAlerts('hub_bt');
    expect(alerts.items).toMatchObject([{ batch_no: 'NEAR', qty: 3, suggestion: 'RETURN_TO_DISTRIBUTOR' }]);
    expect(alerts.waste_avoided_paise_month).toBe(2000);

    await prisma.inventory.update({ where: { hubId_productId: { hubId: 'hub_bt', productId: 'prd_bt' } }, data: { quantity: 3 } });
    expect((await actOnAlert('hub_bt', alerts.items[0].batch_id, 'u')).items).toEqual([]);
    const stock = await prisma.inventory.findUniqueOrThrow({ where: { hubId_productId: { hubId: 'hub_bt', productId: 'prd_bt' } } });
    expect(stock.quantity).toBe(0);
  });
});
