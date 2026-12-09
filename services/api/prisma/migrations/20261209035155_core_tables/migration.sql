-- CreateEnum
CREATE TYPE "Role" AS ENUM ('customer', 'hub_staff', 'dispatcher', 'admin');

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('en', 'gu', 'hi');

-- CreateEnum
CREATE TYPE "DropPointType" AS ENUM ('society_gate', 'rooftop_pad', 'locker', 'hospital', 'pharmacy');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('placed', 'paid', 'accepted', 'packing', 'ready', 'in_flight', 'arrived', 'delivered', 'cancelled', 'failed', 'on_hold');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('card', 'demo');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('pending', 'paid', 'failed', 'refunded');

-- CreateEnum
CREATE TYPE "DeliveryMode" AS ENUM ('drone', 'bike', 'walk');

-- CreateEnum
CREATE TYPE "EtaSource" AS ENUM ('model', 'fallback');

-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('low', 'medium', 'high');

-- CreateEnum
CREATE TYPE "InventoryMovementReason" AS ENUM ('order_reserve', 'order_release', 'order_ship', 'received', 'stock_count', 'damaged');

-- CreateEnum
CREATE TYPE "OrderActorType" AS ENUM ('customer', 'hub_staff', 'dispatcher', 'system', 'simulator');

-- CreateEnum
CREATE TYPE "DroneStatus" AS ENUM ('idle', 'assigned', 'loading', 'in_flight_out', 'delivering', 'returning', 'charging', 'maintenance', 'grounded');

-- CreateEnum
CREATE TYPE "DroneHealth" AS ENUM ('ok', 'check', 'fault');

-- CreateEnum
CREATE TYPE "FlightStatus" AS ENUM ('planned', 'in_progress', 'completed', 'aborted');

-- CreateEnum
CREATE TYPE "ZoneType" AS ENUM ('red', 'yellow', 'temporary');

-- CreateEnum
CREATE TYPE "HoldType" AS ENUM ('weather', 'manual', 'kite');

-- CreateEnum
CREATE TYPE "HoldScope" AS ENUM ('city', 'hub');

-- CreateEnum
CREATE TYPE "RestockStatus" AS ENUM ('submitted', 'approved', 'received', 'cancelled');

-- CreateEnum
CREATE TYPE "ForecastScope" AS ENUM ('city', 'hub');

-- CreateEnum
CREATE TYPE "StockRisk" AS ENUM ('ok', 'low', 'stockout_risk');

-- CreateEnum
CREATE TYPE "MlJob" AS ENUM ('hotspots', 'demand', 'stock', 'hub_plan');

-- CreateEnum
CREATE TYPE "OtpApp" AS ENUM ('customer', 'hub', 'dashboard');

-- CreateEnum
CREATE TYPE "RiderVehicle" AS ENUM ('bike', 'ev_scooter', 'walker');

-- CreateEnum
CREATE TYPE "RiderStatus" AS ENUM ('off', 'idle', 'to_pickup', 'en_route', 'returning');

-- CreateEnum
CREATE TYPE "MedicineSchedule" AS ENUM ('otc', 'H', 'H1', 'X');

-- CreateEnum
CREATE TYPE "PrescriptionStatus" AS ENUM ('uploaded', 'parsed', 'pending_review', 'approved', 'rejected', 'needs_info');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "name" VARCHAR(60),
    "role" "Role" NOT NULL DEFAULT 'customer',
    "hubId" TEXT,
    "language" "Language" NOT NULL DEFAULT 'en',
    "defaultDropPointId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPharmacist" BOOLEAN NOT NULL DEFAULT false,
    "pharmacistRegNo" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "otp_requests" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "app" "OtpApp" NOT NULL DEFAULT 'customer',
    "otpHash" TEXT NOT NULL,
    "attempts" SMALLINT NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "consumedAt" TIMESTAMPTZ,
    "ip" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "otp_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "device" JSONB,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "revokedAt" TIMESTAMPTZ,
    "replacedById" TEXT,
    "lastUsedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hubs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "location" geography(Point, 4326) NOT NULL,
    "openingTime" TIME NOT NULL,
    "closingTime" TIME NOT NULL,
    "autoAccept" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "hubs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drop_points" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "DropPointType" NOT NULL,
    "location" geography(Point, 4326) NOT NULL,
    "hubId" TEXT NOT NULL,
    "hasLocker" BOOLEAN NOT NULL DEFAULT false,
    "lockerSlots" INTEGER NOT NULL DEFAULT 0,
    "serviceable" BOOLEAN NOT NULL DEFAULT true,
    "unserviceableReason" TEXT,
    "openingHours" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "drop_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "drones" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "model" TEXT,
    "status" "DroneStatus" NOT NULL DEFAULT 'idle',
    "batteryPct" DECIMAL(5,2) NOT NULL DEFAULT 100,
    "batteryWh" DECIMAL,
    "maxPayloadG" INTEGER NOT NULL,
    "rangeKm" DECIMAL NOT NULL,
    "cruiseSpeedMps" DECIMAL NOT NULL,
    "lastLocation" geography(Point, 4326),
    "lastAltM" DECIMAL,
    "lastSeenAt" TIMESTAMPTZ,
    "flightsCount" INTEGER NOT NULL DEFAULT 0,
    "nextMaintenanceDueAt" TIMESTAMPTZ,
    "health" "DroneHealth" NOT NULL DEFAULT 'ok',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "drones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "riders" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "vehicle" "RiderVehicle" NOT NULL DEFAULT 'bike',
    "capacityOrders" INTEGER NOT NULL DEFAULT 1,
    "status" "RiderStatus" NOT NULL DEFAULT 'off',
    "lastLocation" geography(Point, 4326),
    "shiftStart" TIMESTAMPTZ,
    "shiftEnd" TIMESTAMPTZ,
    "deliveriesToday" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "riders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rider_assignments" (
    "id" TEXT NOT NULL,
    "riderId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "plannedPickupAt" TIMESTAMPTZ,
    "plannedDropAt" TIMESTAMPTZ,
    "actualPickupAt" TIMESTAMPTZ,
    "actualDropAt" TIMESTAMPTZ,
    "planVersion" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "rider_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categories" (
    "id" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameGu" TEXT NOT NULL,
    "nameHi" TEXT NOT NULL,
    "icon" TEXT,
    "sort" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "products" (
    "id" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameGu" TEXT NOT NULL,
    "nameHi" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "description" TEXT,
    "packSize" TEXT,
    "weightG" INTEGER NOT NULL,
    "lengthMm" INTEGER,
    "widthMm" INTEGER,
    "heightMm" INTEGER,
    "pricePaise" INTEGER NOT NULL,
    "mrpPaise" INTEGER NOT NULL,
    "needsPrescription" BOOLEAN NOT NULL DEFAULT false,
    "maxQtyPerOrder" INTEGER NOT NULL DEFAULT 10,
    "imageUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory" (
    "hubId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "reserved" INTEGER NOT NULL DEFAULT 0,
    "reorderPoint" INTEGER NOT NULL DEFAULT 0,
    "safetyStock" INTEGER NOT NULL DEFAULT 0,
    "shelf" TEXT,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "inventory_pkey" PRIMARY KEY ("hubId","productId")
);

-- CreateTable
CREATE TABLE "inventory_movements" (
    "id" BIGSERIAL NOT NULL,
    "hubId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "reason" "InventoryMovementReason" NOT NULL,
    "refOrderId" TEXT,
    "actorUserId" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_batches" (
    "id" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "batchNo" TEXT NOT NULL,
    "expiryDate" DATE,
    "qty" INTEGER NOT NULL,

    CONSTRAINT "inventory_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "dropPointId" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'placed',
    "priority" BOOLEAN NOT NULL DEFAULT false,
    "subtotalPaise" INTEGER NOT NULL DEFAULT 0,
    "deliveryFeePaise" INTEGER NOT NULL DEFAULT 0,
    "priorityFeePaise" INTEGER NOT NULL DEFAULT 0,
    "totalPaise" INTEGER NOT NULL DEFAULT 0,
    "totalWeightG" INTEGER NOT NULL DEFAULT 0,
    "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'demo',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "prescriptionFileId" TEXT,
    "otpHash" TEXT,
    "otpAttempts" INTEGER NOT NULL DEFAULT 0,
    "otpLockedUntil" TIMESTAMPTZ,
    "lockerSlot" TEXT,
    "notes" TEXT,
    "idempotencyKey" TEXT,
    "holdReason" TEXT,
    "cancelReason" TEXT,
    "mode" "DeliveryMode",
    "modeReason" TEXT,
    "promiseP50Min" INTEGER,
    "promiseP10Min" INTEGER,
    "promiseP90Min" INTEGER,
    "promiseBy" TIMESTAMPTZ,
    "etaSource" "EtaSource",
    "riskScore" DOUBLE PRECISION,
    "riskLevel" "RiskLevel",
    "riskReasons" TEXT[],
    "addressId" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,
    "acceptedAt" TIMESTAMPTZ,
    "loadedAt" TIMESTAMPTZ,
    "arrivedAt" TIMESTAMPTZ,
    "deliveredAt" TIMESTAMPTZ,
    "cancelledAt" TIMESTAMPTZ,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_items" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,
    "unitPricePaise" INTEGER NOT NULL,
    "weightG" INTEGER NOT NULL,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_events" (
    "id" BIGSERIAL NOT NULL,
    "orderId" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL,
    "actorType" "OrderActorType" NOT NULL,
    "actorUserId" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_leg_times" (
    "orderId" TEXT NOT NULL,
    "packMin" DOUBLE PRECISION,
    "waitMin" DOUBLE PRECISION,
    "travelMin" DOUBLE PRECISION,
    "handoverMin" DOUBLE PRECISION,

    CONSTRAINT "order_leg_times_pkey" PRIMARY KEY ("orderId")
);

-- CreateTable
CREATE TABLE "ratings" (
    "orderId" TEXT NOT NULL,
    "stars" SMALLINT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ratings_pkey" PRIMARY KEY ("orderId")
);

-- CreateTable
CREATE TABLE "flights" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "droneId" TEXT NOT NULL,
    "route" geography(LineString, 4326),
    "returnRoute" geography(LineString, 4326),
    "distanceKm" DECIMAL,
    "plannedDurationS" INTEGER,
    "cruiseAltM" DECIMAL,
    "status" "FlightStatus" NOT NULL DEFAULT 'planned',
    "phase" TEXT,
    "startedAt" TIMESTAMPTZ,
    "deliveredAt" TIMESTAMPTZ,
    "endedAt" TIMESTAMPTZ,
    "energyUsedWh" DECIMAL,
    "abortReason" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "telemetry" (
    "id" BIGSERIAL NOT NULL,
    "flightId" TEXT NOT NULL,
    "droneId" TEXT NOT NULL,
    "ts" TIMESTAMPTZ NOT NULL,
    "location" geography(Point, 4326),
    "altM" DECIMAL,
    "speedMps" DECIMAL,
    "headingDeg" DECIMAL,
    "batteryPct" DECIMAL(5,2),
    "phase" TEXT,

    CONSTRAINT "telemetry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "airspace_zones" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "zoneType" "ZoneType" NOT NULL,
    "geometry" geography(MultiPolygon, 4326) NOT NULL,
    "maxAltM" DECIMAL,
    "activeFrom" TIMESTAMPTZ,
    "activeTo" TIMESTAMPTZ,
    "source" TEXT,
    "isSeed" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT,
    "createdBy" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "airspace_zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weather_observations" (
    "id" BIGSERIAL NOT NULL,
    "observedAt" TIMESTAMPTZ NOT NULL,
    "tempC" DOUBLE PRECISION,
    "windMps" DOUBLE PRECISION,
    "gustMps" DOUBLE PRECISION,
    "rainMmH" DOUBLE PRECISION,
    "visibilityKm" DOUBLE PRECISION,
    "source" TEXT,

    CONSTRAINT "weather_observations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "holds" (
    "id" TEXT NOT NULL,
    "type" "HoldType" NOT NULL,
    "scope" "HoldScope" NOT NULL,
    "hubId" TEXT,
    "reason" TEXT NOT NULL,
    "startsAt" TIMESTAMPTZ NOT NULL,
    "endsAt" TIMESTAMPTZ,
    "createdBy" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "holds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedBy" TEXT,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "settings_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'stripe',
    "providerPaymentIntentId" TEXT,
    "providerChargeId" TEXT,
    "amountPaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'inr',
    "status" TEXT NOT NULL,
    "raw" JSONB,
    "eventId" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "uploads" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mime" TEXT,
    "sizeBytes" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uploads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "restock_requests" (
    "id" TEXT NOT NULL,
    "hubId" TEXT NOT NULL,
    "status" "RestockStatus" NOT NULL DEFAULT 'submitted',
    "note" TEXT,
    "createdBy" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "restock_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "restock_request_items" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "qty" INTEGER NOT NULL,

    CONSTRAINT "restock_request_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_log" (
    "id" BIGSERIAL NOT NULL,
    "actorUserId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT,
    "entityId" TEXT,
    "payload" JSONB,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "addresses" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "label" TEXT,
    "text" TEXT NOT NULL,
    "parsed" JSONB,
    "pin" geography(Point, 4326),
    "suggestedPin" geography(Point, 4326),
    "mismatchFlag" BOOLEAN NOT NULL DEFAULT false,
    "mismatchDistanceM" INTEGER,
    "nearestDropPointId" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "addresses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medicine_master" (
    "id" TEXT NOT NULL,
    "productId" TEXT,
    "brand" TEXT,
    "salt" TEXT,
    "strength" TEXT,
    "form" TEXT,
    "schedule" "MedicineSchedule" NOT NULL DEFAULT 'otc',
    "isJanAushadhi" BOOLEAN NOT NULL DEFAULT false,
    "jaDrugCode" TEXT,
    "mrpPaisePerUnit" INTEGER,

    CONSTRAINT "medicine_master_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prescriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fileId" TEXT,
    "orderId" TEXT,
    "status" "PrescriptionStatus" NOT NULL DEFAULT 'uploaded',
    "parse" JSONB,
    "reviewedBy" TEXT,
    "pharmacistRegNo" TEXT,
    "reviewedAt" TIMESTAMPTZ,
    "note" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prescriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prescription_items" (
    "id" TEXT NOT NULL,
    "prescriptionId" TEXT NOT NULL,
    "lineNo" INTEGER NOT NULL,
    "rawText" TEXT,
    "productId" TEXT,
    "qty" INTEGER,
    "confidence" DOUBLE PRECISION,
    "genericOffered" BOOLEAN NOT NULL DEFAULT false,
    "genericProductId" TEXT,
    "customerAcceptedGeneric" BOOLEAN,

    CONSTRAINT "prescription_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "demand_forecast" (
    "id" BIGSERIAL NOT NULL,
    "scope" "ForecastScope" NOT NULL,
    "hubId" TEXT,
    "tsHour" TIMESTAMPTZ NOT NULL,
    "predicted" DOUBLE PRECISION NOT NULL,
    "lower" DOUBLE PRECISION,
    "upper" DOUBLE PRECISION,
    "modelVersion" TEXT,
    "generatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "demand_forecast_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hotspot_cells" (
    "id" BIGSERIAL NOT NULL,
    "h3Cell" TEXT NOT NULL,
    "periodFrom" DATE NOT NULL,
    "periodTo" DATE NOT NULL,
    "hour" SMALLINT,
    "orders" INTEGER NOT NULL,
    "intensity" DOUBLE PRECISION NOT NULL,
    "generatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hotspot_cells_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hotspot_clusters" (
    "id" BIGSERIAL NOT NULL,
    "center" geography(Point, 4326) NOT NULL,
    "radiusM" INTEGER NOT NULL,
    "orders" INTEGER NOT NULL,
    "generatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hotspot_clusters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock_forecast" (
    "id" BIGSERIAL NOT NULL,
    "hubId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "forecastDate" DATE NOT NULL,
    "forecast7d" DOUBLE PRECISION,
    "safetyStock" INTEGER,
    "reorderPoint" INTEGER,
    "suggestedRestock" INTEGER,
    "daysOfCover" DOUBLE PRECISION,
    "risk" "StockRisk" NOT NULL DEFAULT 'ok',
    "modelVersion" TEXT,
    "generatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_forecast_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ml_runs" (
    "id" BIGSERIAL NOT NULL,
    "job" "MlJob" NOT NULL,
    "modelVersion" TEXT,
    "metrics" JSONB,
    "status" TEXT,
    "startedAt" TIMESTAMPTZ,
    "finishedAt" TIMESTAMPTZ,

    CONSTRAINT "ml_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "assistant_sessions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "lang" "Language" NOT NULL DEFAULT 'en',
    "messages" JSONB,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assistant_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "copilot_queries" (
    "id" BIGSERIAL NOT NULL,
    "userId" TEXT,
    "question" TEXT NOT NULL,
    "sql" TEXT,
    "blocked" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT,
    "ms" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "copilot_queries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "daily_summaries" (
    "date" DATE NOT NULL,
    "headline" TEXT,
    "bullets" JSONB,
    "numbers" JSONB,
    "model" TEXT,
    "generatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_summaries_pkey" PRIMARY KEY ("date")
);

-- CreateTable
CREATE TABLE "_HubProducts" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "users_phone_key" ON "users"("phone");

-- CreateIndex
CREATE INDEX "users_hubId_idx" ON "users"("hubId");

-- CreateIndex
CREATE INDEX "otp_requests_phone_app_idx" ON "otp_requests"("phone", "app");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_tokenHash_key" ON "refresh_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE INDEX "refresh_tokens_familyId_idx" ON "refresh_tokens"("familyId");

-- CreateIndex
CREATE INDEX "drop_points_hubId_idx" ON "drop_points"("hubId");

-- CreateIndex
CREATE INDEX "drones_hubId_idx" ON "drones"("hubId");

-- CreateIndex
CREATE INDEX "riders_hubId_idx" ON "riders"("hubId");

-- CreateIndex
CREATE INDEX "rider_assignments_riderId_idx" ON "rider_assignments"("riderId");

-- CreateIndex
CREATE INDEX "rider_assignments_orderId_idx" ON "rider_assignments"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "products_sku_key" ON "products"("sku");

-- CreateIndex
CREATE INDEX "products_categoryId_idx" ON "products"("categoryId");

-- CreateIndex
CREATE INDEX "inventory_movements_hubId_productId_idx" ON "inventory_movements"("hubId", "productId");

-- CreateIndex
CREATE INDEX "inventory_batches_hubId_productId_idx" ON "inventory_batches"("hubId", "productId");

-- CreateIndex
CREATE INDEX "orders_userId_idx" ON "orders"("userId");

-- CreateIndex
CREATE INDEX "orders_hubId_idx" ON "orders"("hubId");

-- CreateIndex
CREATE INDEX "orders_status_idx" ON "orders"("status");

-- CreateIndex
CREATE UNIQUE INDEX "orders_userId_idempotencyKey_key" ON "orders"("userId", "idempotencyKey");

-- CreateIndex
CREATE INDEX "order_items_orderId_idx" ON "order_items"("orderId");

-- CreateIndex
CREATE INDEX "order_events_orderId_idx" ON "order_events"("orderId");

-- CreateIndex
CREATE INDEX "flights_orderId_idx" ON "flights"("orderId");

-- CreateIndex
CREATE INDEX "flights_droneId_idx" ON "flights"("droneId");

-- CreateIndex
CREATE INDEX "telemetry_flightId_ts_idx" ON "telemetry"("flightId", "ts");

-- CreateIndex
CREATE INDEX "weather_observations_observedAt_idx" ON "weather_observations"("observedAt");

-- CreateIndex
CREATE UNIQUE INDEX "payments_eventId_key" ON "payments"("eventId");

-- CreateIndex
CREATE INDEX "payments_orderId_idx" ON "payments"("orderId");

-- CreateIndex
CREATE INDEX "uploads_userId_idx" ON "uploads"("userId");

-- CreateIndex
CREATE INDEX "restock_requests_hubId_idx" ON "restock_requests"("hubId");

-- CreateIndex
CREATE INDEX "restock_request_items_requestId_idx" ON "restock_request_items"("requestId");

-- CreateIndex
CREATE INDEX "addresses_userId_idx" ON "addresses"("userId");

-- CreateIndex
CREATE INDEX "medicine_master_productId_idx" ON "medicine_master"("productId");

-- CreateIndex
CREATE INDEX "prescriptions_userId_idx" ON "prescriptions"("userId");

-- CreateIndex
CREATE INDEX "prescription_items_prescriptionId_idx" ON "prescription_items"("prescriptionId");

-- CreateIndex
CREATE INDEX "demand_forecast_scope_hubId_tsHour_idx" ON "demand_forecast"("scope", "hubId", "tsHour");

-- CreateIndex
CREATE INDEX "hotspot_cells_h3Cell_idx" ON "hotspot_cells"("h3Cell");

-- CreateIndex
CREATE INDEX "stock_forecast_hubId_productId_idx" ON "stock_forecast"("hubId", "productId");

-- CreateIndex
CREATE INDEX "assistant_sessions_userId_idx" ON "assistant_sessions"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "_HubProducts_AB_unique" ON "_HubProducts"("A", "B");

-- CreateIndex
CREATE INDEX "_HubProducts_B_index" ON "_HubProducts"("B");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drop_points" ADD CONSTRAINT "drop_points_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "hubs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "drones" ADD CONSTRAINT "drones_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "hubs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "hubs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_hubId_fkey" FOREIGN KEY ("hubId") REFERENCES "hubs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_dropPointId_fkey" FOREIGN KEY ("dropPointId") REFERENCES "drop_points"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_events" ADD CONSTRAINT "order_events_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_leg_times" ADD CONSTRAINT "order_leg_times_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ratings" ADD CONSTRAINT "ratings_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flights" ADD CONSTRAINT "flights_droneId_fkey" FOREIGN KEY ("droneId") REFERENCES "drones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "restock_request_items" ADD CONSTRAINT "restock_request_items_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "restock_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prescription_items" ADD CONSTRAINT "prescription_items_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "prescriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_HubProducts" ADD CONSTRAINT "_HubProducts_A_fkey" FOREIGN KEY ("A") REFERENCES "hubs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_HubProducts" ADD CONSTRAINT "_HubProducts_B_fkey" FOREIGN KEY ("B") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- S1-BE-01: PostGIS GIST indexes and CHECK constraints (not expressible in the
-- Prisma schema). Geography columns are queried with $queryRaw.
-- ---------------------------------------------------------------------------
CREATE INDEX "hubs_location_gist" ON "hubs" USING GIST ("location");
CREATE INDEX "drop_points_location_gist" ON "drop_points" USING GIST ("location");
CREATE INDEX "drones_last_location_gist" ON "drones" USING GIST ("lastLocation");
CREATE INDEX "riders_last_location_gist" ON "riders" USING GIST ("lastLocation");
CREATE INDEX "flights_route_gist" ON "flights" USING GIST ("route");
CREATE INDEX "telemetry_location_gist" ON "telemetry" USING GIST ("location");
CREATE INDEX "airspace_zones_geometry_gist" ON "airspace_zones" USING GIST ("geometry");
CREATE INDEX "addresses_pin_gist" ON "addresses" USING GIST ("pin");
CREATE INDEX "hotspot_clusters_center_gist" ON "hotspot_clusters" USING GIST ("center");

ALTER TABLE "inventory"
  ADD CONSTRAINT "inventory_reserved_lte_quantity" CHECK ("reserved" <= "quantity"),
  ADD CONSTRAINT "inventory_quantity_nonneg" CHECK ("quantity" >= 0),
  ADD CONSTRAINT "inventory_reserved_nonneg" CHECK ("reserved" >= 0);

ALTER TABLE "products"
  ADD CONSTRAINT "products_weight_positive" CHECK ("weightG" > 0);

ALTER TABLE "ratings"
  ADD CONSTRAINT "ratings_stars_range" CHECK ("stars" BETWEEN 1 AND 5);
