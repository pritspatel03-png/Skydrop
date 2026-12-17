-- S5-AUTO-00: autonomous flight + hold drone statuses (AUTONOMY.md).
-- Postgres requires ADD VALUE outside a transaction; each is idempotent.
ALTER TYPE "DroneStatus" ADD VALUE IF NOT EXISTS 'autonomous_in_flight';
ALTER TYPE "DroneStatus" ADD VALUE IF NOT EXISTS 'autonomous_returning';
ALTER TYPE "DroneStatus" ADD VALUE IF NOT EXISTS 'held_weather';
ALTER TYPE "DroneStatus" ADD VALUE IF NOT EXISTS 'held_hub';
