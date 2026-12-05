CREATE TYPE "EditorialState" AS ENUM ('DRAFT', 'IN_REVIEW', 'APPROVED', 'PUBLISHED', 'WITHDRAWN');

CREATE TABLE "EditorialEntry" (
  "id" UUID NOT NULL,
  "title" TEXT NOT NULL,
  "materialType" "BibliographicType" NOT NULL,
  "identityKey" TEXT NOT NULL,
  "metadata" JSONB NOT NULL,
  "state" "EditorialState" NOT NULL DEFAULT 'DRAFT',
  "version" INTEGER NOT NULL DEFAULT 1,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "publishedRevision" INTEGER,
  "lastEditor" TEXT NOT NULL,
  "draftDocumentId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "EditorialEntry_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EditorialDocument" (
  "id" UUID NOT NULL,
  "entryId" UUID NOT NULL,
  "filename" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "sha256" TEXT NOT NULL,
  "content" BYTEA NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EditorialDocument_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "EditorialEvent" (
  "id" UUID NOT NULL,
  "entryId" UUID NOT NULL,
  "version" INTEGER NOT NULL,
  "revision" INTEGER NOT NULL,
  "action" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "note" TEXT NOT NULL,
  "snapshot" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "EditorialEvent_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ThesisReference" ADD COLUMN "editorialDocumentId" UUID;
CREATE INDEX "ThesisReference_editorialDocumentId_idx" ON "ThesisReference"("editorialDocumentId");
CREATE UNIQUE INDEX "EditorialEntry_identityKey_key" ON "EditorialEntry"("identityKey");
CREATE INDEX "EditorialEntry_state_updatedAt_idx" ON "EditorialEntry"("state", "updatedAt");
CREATE INDEX "EditorialEntry_draftDocumentId_idx" ON "EditorialEntry"("draftDocumentId");
CREATE UNIQUE INDEX "EditorialDocument_entryId_sha256_key" ON "EditorialDocument"("entryId", "sha256");
CREATE UNIQUE INDEX "EditorialEvent_entryId_version_key" ON "EditorialEvent"("entryId", "version");

ALTER TABLE "EditorialEntry" ADD CONSTRAINT "EditorialEntry_draftDocumentId_fkey"
  FOREIGN KEY ("draftDocumentId") REFERENCES "EditorialDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EditorialDocument" ADD CONSTRAINT "EditorialDocument_entryId_fkey"
  FOREIGN KEY ("entryId") REFERENCES "EditorialEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "EditorialEvent" ADD CONSTRAINT "EditorialEvent_entryId_fkey"
  FOREIGN KEY ("entryId") REFERENCES "EditorialEntry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ThesisReference" ADD CONSTRAINT "ThesisReference_editorialDocumentId_fkey"
  FOREIGN KEY ("editorialDocumentId") REFERENCES "EditorialDocument"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
