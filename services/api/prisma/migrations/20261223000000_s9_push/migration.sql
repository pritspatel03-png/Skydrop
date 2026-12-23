CREATE TABLE "push_tokens" (
  "token" TEXT PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "app" TEXT NOT NULL,
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX "push_tokens_userId_idx" ON "push_tokens" ("userId");
