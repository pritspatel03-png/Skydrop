-- S7-BE-04: what staff did about near-expiry stock; the waste-avoided counter adds these up.
CREATE TABLE expiry_actions (
  id BIGSERIAL PRIMARY KEY,
  "hubId" TEXT NOT NULL,
  "batchId" TEXT NOT NULL,
  "productId" TEXT NOT NULL,
  action TEXT NOT NULL,
  qty INTEGER NOT NULL,
  "valuePaise" INTEGER NOT NULL,
  "actorUserId" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX expiry_actions_hub_idx ON expiry_actions ("hubId", "createdAt");
