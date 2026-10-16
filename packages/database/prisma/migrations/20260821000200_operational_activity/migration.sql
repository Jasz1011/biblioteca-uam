CREATE TYPE "KioskOperationalStatus" AS ENUM ('ONLINE', 'ATTENTION', 'OFFLINE');
CREATE TYPE "VisitCaptureMethod" AS ENUM ('OCR', 'MANUAL');
CREATE TYPE "VisitResult" AS ENUM ('VERIFIED', 'MANUAL_REVIEW', 'REJECTED');
CREATE TYPE "DigitalAccessKind" AS ENUM ('LOGIN_SUCCESS', 'ACCESS_INITIATED');
CREATE TYPE "DigitalAccessOutcome" AS ENUM ('SUCCESS', 'REDIRECTED', 'UNAVAILABLE');

CREATE TABLE "InstitutionalIdentityRef" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "provider" TEXT NOT NULL,
  "externalRef" TEXT NOT NULL,
  "displayLabel" TEXT NOT NULL,
  "isDevelopmentSeed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "InstitutionalIdentityRef_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "KioskDevice" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "status" "KioskOperationalStatus" NOT NULL,
  "lastSeenAt" TIMESTAMP(3),
  "isDevelopmentSeed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "KioskDevice_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Visit" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "identityRefId" UUID,
  "kioskDeviceId" UUID NOT NULL,
  "method" "VisitCaptureMethod" NOT NULL,
  "result" "VisitResult" NOT NULL,
  "occurredAt" TIMESTAMP(3) NOT NULL,
  "isDevelopmentSeed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Visit_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DigitalAccessEvent" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "identityRefId" UUID,
  "kind" "DigitalAccessKind" NOT NULL,
  "destinationCode" TEXT NOT NULL,
  "destinationLabel" TEXT NOT NULL,
  "destinationCategory" TEXT NOT NULL,
  "outcome" "DigitalAccessOutcome" NOT NULL,
  "occurredAt" TIMESTAMP(3) NOT NULL,
  "isDevelopmentSeed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "DigitalAccessEvent_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "IntegrationStatus"
  ADD COLUMN "isDevelopmentSeed" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "InstitutionalIdentityRef_provider_externalRef_key"
  ON "InstitutionalIdentityRef"("provider", "externalRef");
CREATE INDEX "InstitutionalIdentityRef_isDevelopmentSeed_idx"
  ON "InstitutionalIdentityRef"("isDevelopmentSeed");

CREATE UNIQUE INDEX "KioskDevice_code_key" ON "KioskDevice"("code");
CREATE INDEX "KioskDevice_status_idx" ON "KioskDevice"("status");
CREATE INDEX "KioskDevice_isDevelopmentSeed_idx" ON "KioskDevice"("isDevelopmentSeed");

CREATE INDEX "Visit_occurredAt_idx" ON "Visit"("occurredAt");
CREATE INDEX "Visit_result_occurredAt_idx" ON "Visit"("result", "occurredAt");
CREATE INDEX "Visit_kioskDeviceId_occurredAt_idx" ON "Visit"("kioskDeviceId", "occurredAt");
CREATE INDEX "Visit_identityRefId_occurredAt_idx" ON "Visit"("identityRefId", "occurredAt");
CREATE INDEX "Visit_isDevelopmentSeed_idx" ON "Visit"("isDevelopmentSeed");

CREATE INDEX "DigitalAccessEvent_kind_occurredAt_idx"
  ON "DigitalAccessEvent"("kind", "occurredAt");
CREATE INDEX "DigitalAccessEvent_destinationCode_occurredAt_idx"
  ON "DigitalAccessEvent"("destinationCode", "occurredAt");
CREATE INDEX "DigitalAccessEvent_identityRefId_occurredAt_idx"
  ON "DigitalAccessEvent"("identityRefId", "occurredAt");
CREATE INDEX "DigitalAccessEvent_isDevelopmentSeed_idx"
  ON "DigitalAccessEvent"("isDevelopmentSeed");

ALTER TABLE "Visit"
  ADD CONSTRAINT "Visit_identityRefId_fkey"
  FOREIGN KEY ("identityRefId") REFERENCES "InstitutionalIdentityRef"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Visit"
  ADD CONSTRAINT "Visit_kioskDeviceId_fkey"
  FOREIGN KEY ("kioskDeviceId") REFERENCES "KioskDevice"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DigitalAccessEvent"
  ADD CONSTRAINT "DigitalAccessEvent_identityRefId_fkey"
  FOREIGN KEY ("identityRefId") REFERENCES "InstitutionalIdentityRef"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
