-- DropIndex
DROP INDEX "addresses_pin_gist";

-- DropIndex
DROP INDEX "airspace_zones_geometry_gist";

-- DropIndex
DROP INDEX "drones_last_location_gist";

-- DropIndex
DROP INDEX "drop_points_location_gist";

-- DropIndex
DROP INDEX "flights_route_gist";

-- DropIndex
DROP INDEX "hotspot_clusters_center_gist";

-- DropIndex
DROP INDEX "hubs_location_gist";

-- DropIndex
DROP INDEX "products_name_en_trgm";

-- DropIndex
DROP INDEX "products_name_gu_trgm";

-- DropIndex
DROP INDEX "products_name_hi_trgm";

-- DropIndex
DROP INDEX "riders_last_location_gist";

-- DropIndex
DROP INDEX "telemetry_location_gist";

-- AlterTable
ALTER TABLE "otp_requests" ADD COLUMN     "providerRef" TEXT;
