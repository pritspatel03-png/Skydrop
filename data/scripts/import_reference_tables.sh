#!/usr/bin/env bash
# Load the real open-data reference tables (SkyDrop data-gap packages) into the
# app DB. Schema is owned by the Prisma migration ref_data_gaps_foundation; this
# only fills the ref_* tables. Idempotent: each table is truncated then COPYed.
#
# Expects the packages unpacked into the git-ignored data/raw/ (see data/raw
# README): both SkyDrop_ALL_Final.zip (Halifax) and SkyDrop_Ahmedabad_ALL_Final.zip.
# Synthetic training CSVs are deliberately NOT loaded (ML-only; keep as files).
#
# Usage: bash data/scripts/import_reference_tables.sh
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
RAW="$ROOT/data/raw"
HX="$RAW/halifax/wave0/data/curated"
AMD="$RAW/ahmedabad/ahmedabad/data/curated"
PSQL=(docker compose exec -T db psql -v ON_ERROR_STOP=1 -U skydrop -d skydrop)

fail=0
load() { # <table> <column-list> <csv-path>
  local table="$1" cols="$2" csv="$3"
  if [[ ! -f "$csv" ]]; then echo "  SKIP $table (missing $csv)"; fail=1; return; fi
  "${PSQL[@]}" -c "TRUNCATE \"$table\" RESTART IDENTITY;" >/dev/null || { echo "  FAIL truncate $table"; fail=1; return; }
  if "${PSQL[@]}" -c "\copy \"$table\" ($cols) FROM STDIN WITH (FORMAT csv, HEADER true, NULL '')" < "$csv"; then
    local n; n="$("${PSQL[@]}" -tAc "SELECT count(*) FROM \"$table\";")"
    echo "  OK   $table  ($n rows)"
  else
    echo "  FAIL copy $table"; fail=1
  fi
}

echo "Halifax reference tables:"
load ref_hx_medicine_products \
  "drug_code,din,brand_name,descriptor,class_name,number_of_active_ingredients,company_name,last_update_date,source_kind" \
  "$HX/medicine_products.csv"
load ref_hx_medicine_ingredients \
  "drug_code,din,ingredient_name,strength,strength_unit,dosage_unit,dosage_value,pharmaceutical_form,route_of_administration,source,source_kind" \
  "$RAW/halifax/batch1_medicine_ingredients.csv"
load ref_hx_weather_hourly \
  "station_name,climate_identifier,event_ts_utc,local_date,temp_c,dew_point_c,relative_humidity_pct,precip_mm,station_pressure_kpa,visibility_km,weather_desc,wind_direction_deg,wind_speed_mps,lat_deg,lon_deg,source_kind" \
  "$HX/weather_hourly.csv"
load ref_hx_civic_addresses \
  "civ_id,civic_number,civic_alpha,unit_num,street_name,community,postal_code,district,pid,lat_deg,lon_deg,source_kind" \
  "$HX/halifax_civic_addresses.csv"

echo "Ahmedabad reference tables:"
load ref_amd_pincodes \
  "circle_name,region_name,division_name,office_name,pincode,office_type,delivery,district,state_name,latitude,longitude,source_kind" \
  "$AMD/ahmedabad_pincodes.csv"
load ref_amd_pois \
  "osm_id,osm_type,category,name,lat_deg,lon_deg,source_kind" \
  "$AMD/ahmedabad_pois.csv"
load ref_amd_buildings_core \
  "osm_id,building,levels,centroid_lat,centroid_lon,source_kind" \
  "$AMD/ahmedabad_buildings_core.csv"
load ref_amd_roads_core \
  "osm_id,highway,name,from_lat,from_lon,to_lat,to_lon,points,source_kind" \
  "$AMD/ahmedabad_roads_core.csv"
load ref_amd_weather_hourly \
  "timestamp_local,temp_c,humidity_pct,precip_mm,wind_speed_kmh,wind_dir_deg,source_kind" \
  "$AMD/ahmedabad_weather_hourly.csv"
load ref_amd_jan_aushadhi_products \
  "drug_code,generic_name,pack,mrp_inr,source_kind" \
  "$AMD/jan_aushadhi_products.csv"
load ref_amd_monsoon_heat_daily \
  "date,rain_mm,tmax_c,label,source_kind" \
  "$AMD/monsoon_heat_daily.csv"
load ref_amd_hub_candidates \
  "cell,poi_count,lat,lon,source_kind" \
  "$AMD/hub_candidates.csv"

[[ $fail -eq 0 ]] && echo "All reference tables loaded." || { echo "Some tables failed."; exit 1; }
