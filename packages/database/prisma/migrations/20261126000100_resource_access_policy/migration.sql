-- Existing published directory entries were explicitly public.
-- New resources default to restricted until their access policy is reviewed.
CREATE TYPE "ResourceAccess" AS ENUM ('PUBLIC', 'INSTITUTIONAL');
ALTER TABLE "DigitalResource"
  ADD COLUMN "accessPolicy" "ResourceAccess" NOT NULL DEFAULT 'PUBLIC';
ALTER TABLE "DigitalResource"
  ALTER COLUMN "accessPolicy" SET DEFAULT 'INSTITUTIONAL';
