-- A new thesis reference must be reviewed before it can appear as institutional content.
ALTER TABLE "ThesisReference"
ALTER COLUMN "status" SET DEFAULT 'DRAFT';
