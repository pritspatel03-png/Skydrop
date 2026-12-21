ALTER TABLE "products" ADD COLUMN "coldChain" BOOLEAN NOT NULL DEFAULT false;
UPDATE "products" SET "coldChain" = true WHERE "sku" = 'SKD0045';

ALTER TABLE "orders" ADD COLUMN "metrics" JSONB, ADD COLUMN "coldBox" JSONB;

CREATE TABLE "refill_settings" (
  "userId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "enabled" BOOLEAN NOT NULL DEFAULT false,
  "daysBefore" SMALLINT NOT NULL DEFAULT 3,
  "snoozedTo" TIMESTAMPTZ,
  "disabledAt" TIMESTAMPTZ,
  CONSTRAINT "refill_settings_pkey" PRIMARY KEY ("userId", "productId")
);

CREATE TABLE "refill_reminders" (
  "id" BIGSERIAL NOT NULL,
  "userId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  "lastOrderAt" TIMESTAMPTZ NOT NULL,
  "runoutFrom" DATE NOT NULL,
  "runoutTo" DATE NOT NULL,
  "sendAt" TIMESTAMPTZ NOT NULL,
  "sentAt" TIMESTAMPTZ,
  CONSTRAINT "refill_reminders_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "refill_reminders_userId_productId_lastOrderAt_key"
  ON "refill_reminders"("userId", "productId", "lastOrderAt");

CREATE TABLE "delivery_photos" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "uploadedBy" TEXT NOT NULL,
  "phash" TEXT NOT NULL,
  "lat" DOUBLE PRECISION NOT NULL,
  "lng" DOUBLE PRECISION NOT NULL,
  "capturedAt" TIMESTAMPTZ NOT NULL,
  "result" TEXT NOT NULL,
  "reasons" TEXT[],
  "checks" JSONB NOT NULL,
  "decision" TEXT,
  "decidedBy" TEXT,
  "decidedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "delivery_photos_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "delivery_photos_createdAt_idx" ON "delivery_photos"("createdAt");
CREATE INDEX "delivery_photos_orderId_idx" ON "delivery_photos"("orderId");
