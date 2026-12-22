-- AlterEnum
ALTER TYPE "PaymentStatus" ADD VALUE 'part_refunded';

-- CreateTable
CREATE TABLE "sos_requests" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'public',
    "itemId" TEXT NOT NULL,
    "qty" INTEGER NOT NULL DEFAULT 1,
    "coldBox" BOOLEAN NOT NULL DEFAULT false,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "placeLabel" TEXT,
    "accuracyM" INTEGER,
    "landmark" TEXT,
    "callChoice" TEXT,
    "phone" TEXT,
    "userId" TEXT,
    "firstName" TEXT,
    "hubId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'received',
    "reason" TEXT,
    "ownerId" TEXT,
    "ownerName" TEXT,
    "ownedAt" TIMESTAMPTZ,
    "offeredToId" TEXT,
    "ringBack" BOOLEAN NOT NULL DEFAULT false,
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "demo" BOOLEAN NOT NULL DEFAULT true,
    "orgId" TEXT,
    "fromSiteId" TEXT,
    "toSiteId" TEXT,
    "receiverName" TEXT,
    "reference" TEXT,
    "idemKey" TEXT NOT NULL,
    "sentAt" TIMESTAMPTZ NOT NULL,
    "progressAt" TIMESTAMPTZ NOT NULL,
    "closedAt" TIMESTAMPTZ,

    CONSTRAINT "sos_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_events" (
    "id" BIGSERIAL NOT NULL,
    "requestId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "what" TEXT NOT NULL,
    "detail" JSONB,
    "at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "sos_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_vehicles" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'assigned',
    "goesTo" TEXT NOT NULL,
    "destLat" DOUBLE PRECISION NOT NULL,
    "destLng" DOUBLE PRECISION NOT NULL,
    "dropPointId" TEXT,
    "flightId" TEXT,
    "kitId" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "startLat" DOUBLE PRECISION,
    "startLng" DOUBLE PRECISION,
    "route" JSONB,
    "startedAt" TIMESTAMPTZ,
    "arriveAt" TIMESTAMPTZ,
    "positionAt" TIMESTAMPTZ,
    "stale" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "sos_vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_kits" (
    "id" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ready',

    CONSTRAINT "sos_kits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_timers" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "dueAt" TIMESTAMPTZ NOT NULL,
    "doneAt" TIMESTAMPTZ,

    CONSTRAINT "sos_timers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sos_handovers" (
    "requestId" TEXT NOT NULL,
    "end" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "temperatureC" DOUBLE PRECISION,
    "byUserId" TEXT NOT NULL,
    "at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "sos_handovers_pkey" PRIMARY KEY ("requestId","end")
);

-- CreateTable
CREATE TABLE "organisations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "checklist" JSONB,
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMPTZ,

    CONSTRAINT "organisations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "org_members" (
    "orgId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL,

    CONSTRAINT "org_members_pkey" PRIMARY KEY ("orgId","userId")
);

-- CreateTable
CREATE TABLE "org_sites" (
    "id" TEXT NOT NULL,
    "orgId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "org_sites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rental_items" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "dayPaise" INTEGER NOT NULL,
    "weekPaise" INTEGER NOT NULL,
    "depositPaise" INTEGER NOT NULL,
    "weightG" INTEGER NOT NULL,
    "maxSideMm" INTEGER NOT NULL,
    "lithium" BOOLEAN NOT NULL DEFAULT false,
    "cleaningDays" INTEGER NOT NULL DEFAULT 1,
    "walkingAid" BOOLEAN NOT NULL DEFAULT false,
    "parts" JSONB NOT NULL,
    "about" TEXT NOT NULL,
    "cleaning" TEXT NOT NULL,

    CONSTRAINT "rental_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rental_assets" (
    "tag" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_hub',
    "needsCheck" BOOLEAN NOT NULL DEFAULT false,
    "condition" TEXT NOT NULL DEFAULT 'good',

    CONSTRAINT "rental_assets_pkey" PRIMARY KEY ("tag")
);

-- CreateTable
CREATE TABLE "rental_bookings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "assetTag" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "addressId" TEXT,
    "fromDate" DATE NOT NULL,
    "toDate" DATE NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'reserved',
    "tz" TEXT NOT NULL,
    "rentPaise" INTEGER NOT NULL,
    "deliveryPaise" INTEGER NOT NULL,
    "pickupPaise" INTEGER NOT NULL,
    "depositPaise" INTEGER NOT NULL,
    "paidPaise" INTEGER NOT NULL DEFAULT 0,
    "refundedPaise" INTEGER NOT NULL DEFAULT 0,
    "payMethod" TEXT,
    "intentId" TEXT,
    "heldUntil" TIMESTAMPTZ,
    "dueAt" TIMESTAMPTZ NOT NULL,
    "deliveredAt" TIMESTAMPTZ,
    "slotFrom" TIMESTAMPTZ,
    "slotTo" TIMESTAMPTZ,
    "pickupCode" TEXT NOT NULL,
    "customerAbsent" BOOLEAN NOT NULL DEFAULT false,
    "feesPaused" BOOLEAN NOT NULL DEFAULT false,
    "lateFeePaise" INTEGER NOT NULL DEFAULT 0,
    "receivedAt" TIMESTAMPTZ,
    "inspectedAt" TIMESTAMPTZ,
    "inspectedBy" TEXT,
    "inspection" JSONB,
    "decision" JSONB,
    "reply" JSONB,
    "replyBy" TIMESTAMPTZ,
    "settledAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rental_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rental_events" (
    "id" BIGSERIAL NOT NULL,
    "bookingId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "what" TEXT NOT NULL,
    "reason" TEXT,
    "at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "rental_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rental_photos" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "byUserId" TEXT NOT NULL,
    "at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "rental_photos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rental_misses" (
    "id" BIGSERIAL NOT NULL,
    "itemId" TEXT NOT NULL,
    "from" DATE NOT NULL,
    "to" DATE NOT NULL,
    "at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rental_misses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sos_requests_idemKey_key" ON "sos_requests"("idemKey");

-- CreateIndex
CREATE INDEX "sos_requests_status_idx" ON "sos_requests"("status");

-- CreateIndex
CREATE INDEX "sos_requests_phone_sentAt_idx" ON "sos_requests"("phone", "sentAt");

-- CreateIndex
CREATE INDEX "sos_requests_userId_idx" ON "sos_requests"("userId");

-- CreateIndex
CREATE INDEX "sos_events_requestId_idx" ON "sos_events"("requestId");

-- CreateIndex
CREATE INDEX "sos_vehicles_requestId_idx" ON "sos_vehicles"("requestId");

-- CreateIndex
CREATE INDEX "sos_vehicles_flightId_idx" ON "sos_vehicles"("flightId");

-- CreateIndex
CREATE INDEX "sos_kits_hubId_itemId_status_idx" ON "sos_kits"("hubId", "itemId", "status");

-- CreateIndex
CREATE INDEX "sos_timers_doneAt_dueAt_idx" ON "sos_timers"("doneAt", "dueAt");

-- CreateIndex
CREATE INDEX "org_members_userId_idx" ON "org_members"("userId");

-- CreateIndex
CREATE INDEX "org_sites_orgId_idx" ON "org_sites"("orgId");

-- CreateIndex
CREATE INDEX "rental_assets_itemId_hubId_idx" ON "rental_assets"("itemId", "hubId");

-- CreateIndex
CREATE INDEX "rental_bookings_userId_idx" ON "rental_bookings"("userId");

-- CreateIndex
CREATE INDEX "rental_bookings_status_idx" ON "rental_bookings"("status");

-- CreateIndex
CREATE INDEX "rental_bookings_assetTag_idx" ON "rental_bookings"("assetTag");

-- CreateIndex
CREATE INDEX "rental_events_bookingId_idx" ON "rental_events"("bookingId");

-- CreateIndex
CREATE INDEX "rental_photos_bookingId_idx" ON "rental_photos"("bookingId");


-- S9-BE-05: one physical unit can never be booked twice. Bookings, cleaning and
-- repairs are all blocks here, so one rule covers everything.
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE rental_blocks (
  id        BIGSERIAL PRIMARY KEY,
  asset_tag TEXT NOT NULL,
  kind      TEXT NOT NULL,
  booking_id TEXT,
  blocked   DATERANGE NOT NULL,
  CONSTRAINT rental_blocks_no_overlap EXCLUDE USING gist (asset_tag WITH =, blocked WITH &&)
);
CREATE INDEX rental_blocks_booking ON rental_blocks (booking_id);

CREATE SEQUENCE sos_no START 1;
CREATE SEQUENCE rental_no START 1;
