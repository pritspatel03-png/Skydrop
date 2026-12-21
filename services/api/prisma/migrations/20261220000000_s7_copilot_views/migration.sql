-- S7-ML-03: the only data the ops copilot may read. No names, phones, addresses or user ids.
CREATE VIEW v_orders AS
SELECT o.id AS order_id, d.name AS drop_point_name, h.name AS hub_name, o."hubId" AS hub_id, o.status::text AS status,
  (o."createdAt" AT TIME ZONE 'Asia/Kolkata')::date AS order_date,
  EXTRACT(HOUR FROM o."createdAt" AT TIME ZONE 'Asia/Kolkata')::int AS order_hour,
  o."totalPaise" / 100.0 AS total_rupees, o."paymentMethod"::text AS payment_method,
  o.mode::text AS mode, o.priority,
  (o."deliveredAt" IS NOT NULL AND o."promiseBy" IS NOT NULL AND o."deliveredAt" > o."promiseBy") AS late,
  ROUND(EXTRACT(EPOCH FROM (o."deliveredAt" - o."createdAt"))::numeric / 60, 1) AS delivery_minutes
FROM orders o JOIN hubs h ON h.id = o."hubId" JOIN drop_points d ON d.id = o."dropPointId";

CREATE VIEW v_order_items AS
SELECT i."orderId" AS order_id, h.name AS hub_name, p."nameEn" AS product_name, c."nameEn" AS category,
  i.qty, i.qty * i."unitPricePaise" / 100.0 AS line_rupees,
  (o."createdAt" AT TIME ZONE 'Asia/Kolkata')::date AS order_date, o.status::text AS status
FROM order_items i JOIN orders o ON o.id = i."orderId" JOIN hubs h ON h.id = o."hubId"
  JOIN products p ON p.id = i."productId" JOIN categories c ON c.id = p."categoryId";

CREATE VIEW v_stock AS
SELECT h.name AS hub_name, p."nameEn" AS product_name, v.quantity AS on_hand, v.reserved, v."reorderPoint" AS reorder_point
FROM inventory v JOIN hubs h ON h.id = v."hubId" JOIN products p ON p.id = v."productId";

CREATE VIEW v_flights AS
SELECT d.name AS drone_name, h.name AS hub_name, f.status::text AS status, f."distanceKm"::float8 AS distance_km,
  (f."createdAt" AT TIME ZONE 'Asia/Kolkata')::date AS flight_date
FROM flights f JOIN drones d ON d.id = f."droneId" JOIN hubs h ON h.id = d."hubId";

CREATE VIEW v_weather AS
SELECT ("observedAt" AT TIME ZONE 'Asia/Kolkata')::date AS weather_date,
  EXTRACT(HOUR FROM "observedAt" AT TIME ZONE 'Asia/Kolkata')::int AS weather_hour,
  "rainMmH" AS rain_mm_h, "windMps" AS wind_mps, "tempC" AS temp_c
FROM weather_observations;

-- A role that can read those views and nothing else. The API switches to it for each question.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'copilot_ro') THEN
    CREATE ROLE copilot_ro NOLOGIN;
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO copilot_ro;
GRANT SELECT ON v_orders, v_order_items, v_stock, v_flights, v_weather TO copilot_ro;
GRANT copilot_ro TO CURRENT_USER;
