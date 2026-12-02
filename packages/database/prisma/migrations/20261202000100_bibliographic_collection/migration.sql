CREATE TYPE "BibliographicType" AS ENUM ('THESIS', 'BOOK', 'JOURNAL');

-- Historical rows are thesis references. Preserve their IDs, links and publication status.
ALTER TABLE "ThesisReference"
ADD COLUMN "materialType" "BibliographicType" NOT NULL DEFAULT 'THESIS';

CREATE INDEX "ThesisReference_collection_filter_idx"
ON "ThesisReference"("status", "isDevelopmentSeed", "materialType", "year");
