-- CreateTable
CREATE TABLE "ref_hx_medicine_products" (
    "drug_code" BIGINT NOT NULL,
    "din" TEXT NOT NULL,
    "brand_name" TEXT,
    "descriptor" TEXT,
    "class_name" TEXT,
    "number_of_active_ingredients" INTEGER,
    "company_name" TEXT,
    "last_update_date" DATE,
    "source_kind" TEXT,

    CONSTRAINT "ref_hx_medicine_products_pkey" PRIMARY KEY ("drug_code")
);

-- CreateTable
CREATE TABLE "ref_hx_medicine_ingredients" (
    "id" SERIAL NOT NULL,
    "drug_code" BIGINT,
    "din" TEXT,
    "ingredient_name" TEXT,
    "strength" TEXT,
    "strength_unit" TEXT,
    "dosage_unit" TEXT,
    "dosage_value" TEXT,
    "pharmaceutical_form" TEXT,
    "route_of_administration" TEXT,
    "source" TEXT,
    "source_kind" TEXT,

    CONSTRAINT "ref_hx_medicine_ingredients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_hx_weather_hourly" (
    "station_name" TEXT,
    "climate_identifier" TEXT NOT NULL,
    "event_ts_utc" TIMESTAMPTZ NOT NULL,
    "local_date" TIMESTAMP(3),
    "temp_c" DOUBLE PRECISION,
    "dew_point_c" DOUBLE PRECISION,
    "relative_humidity_pct" DOUBLE PRECISION,
    "precip_mm" DOUBLE PRECISION,
    "station_pressure_kpa" DOUBLE PRECISION,
    "visibility_km" DOUBLE PRECISION,
    "weather_desc" TEXT,
    "wind_direction_deg" DOUBLE PRECISION,
    "wind_speed_mps" DOUBLE PRECISION,
    "lat_deg" DOUBLE PRECISION,
    "lon_deg" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_hx_weather_hourly_pkey" PRIMARY KEY ("climate_identifier","event_ts_utc")
);

-- CreateTable
CREATE TABLE "ref_hx_civic_addresses" (
    "civ_id" BIGINT NOT NULL,
    "civic_number" INTEGER,
    "civic_alpha" TEXT,
    "unit_num" TEXT,
    "street_name" TEXT,
    "community" TEXT,
    "postal_code" TEXT,
    "district" TEXT,
    "pid" TEXT,
    "lat_deg" DOUBLE PRECISION,
    "lon_deg" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_hx_civic_addresses_pkey" PRIMARY KEY ("civ_id")
);

-- CreateTable
CREATE TABLE "ref_amd_pincodes" (
    "id" SERIAL NOT NULL,
    "circle_name" TEXT,
    "region_name" TEXT,
    "division_name" TEXT,
    "office_name" TEXT,
    "pincode" TEXT,
    "office_type" TEXT,
    "delivery" TEXT,
    "district" TEXT,
    "state_name" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_pincodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_amd_pois" (
    "id" SERIAL NOT NULL,
    "osm_id" TEXT,
    "osm_type" TEXT,
    "category" TEXT,
    "name" TEXT,
    "lat_deg" DOUBLE PRECISION,
    "lon_deg" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_pois_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_amd_buildings_core" (
    "id" SERIAL NOT NULL,
    "osm_id" TEXT,
    "building" TEXT,
    "levels" TEXT,
    "centroid_lat" DOUBLE PRECISION,
    "centroid_lon" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_buildings_core_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_amd_roads_core" (
    "id" SERIAL NOT NULL,
    "osm_id" TEXT,
    "highway" TEXT,
    "name" TEXT,
    "from_lat" DOUBLE PRECISION,
    "from_lon" DOUBLE PRECISION,
    "to_lat" DOUBLE PRECISION,
    "to_lon" DOUBLE PRECISION,
    "points" TEXT,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_roads_core_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_amd_weather_hourly" (
    "id" SERIAL NOT NULL,
    "timestamp_local" TIMESTAMP(3) NOT NULL,
    "temp_c" DOUBLE PRECISION,
    "humidity_pct" DOUBLE PRECISION,
    "precip_mm" DOUBLE PRECISION,
    "wind_speed_kmh" DOUBLE PRECISION,
    "wind_dir_deg" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_weather_hourly_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_amd_jan_aushadhi_products" (
    "id" SERIAL NOT NULL,
    "drug_code" TEXT,
    "generic_name" TEXT,
    "pack" TEXT,
    "mrp_inr" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_jan_aushadhi_products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ref_amd_monsoon_heat_daily" (
    "date" DATE NOT NULL,
    "rain_mm" DOUBLE PRECISION,
    "tmax_c" DOUBLE PRECISION,
    "label" TEXT,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_monsoon_heat_daily_pkey" PRIMARY KEY ("date")
);

-- CreateTable
CREATE TABLE "ref_amd_hub_candidates" (
    "id" SERIAL NOT NULL,
    "cell" TEXT,
    "poi_count" INTEGER,
    "lat" DOUBLE PRECISION,
    "lon" DOUBLE PRECISION,
    "source_kind" TEXT,

    CONSTRAINT "ref_amd_hub_candidates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ref_hx_medicine_products_din_key" ON "ref_hx_medicine_products"("din");

-- CreateIndex
CREATE INDEX "ref_hx_medicine_ingredients_drug_code_idx" ON "ref_hx_medicine_ingredients"("drug_code");

-- CreateIndex
CREATE INDEX "ref_hx_civic_addresses_community_idx" ON "ref_hx_civic_addresses"("community");

-- CreateIndex
CREATE INDEX "ref_amd_pincodes_pincode_idx" ON "ref_amd_pincodes"("pincode");

-- CreateIndex
CREATE INDEX "ref_amd_pois_category_idx" ON "ref_amd_pois"("category");

-- CreateIndex
CREATE INDEX "ref_amd_roads_core_highway_idx" ON "ref_amd_roads_core"("highway");

-- CreateIndex
CREATE INDEX "ref_amd_weather_hourly_timestamp_local_idx" ON "ref_amd_weather_hourly"("timestamp_local");

-- CreateIndex
CREATE INDEX "ref_amd_jan_aushadhi_products_drug_code_idx" ON "ref_amd_jan_aushadhi_products"("drug_code");
