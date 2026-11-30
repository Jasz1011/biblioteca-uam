-- Additive: keep all existing metadata, publication states and external sources.
ALTER TABLE "ThesisReference"
  ALTER COLUMN "sourceUrl" SET DEFAULT '',
  ADD COLUMN "documentKey" TEXT;
