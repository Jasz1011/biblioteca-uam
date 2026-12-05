-- Only the two obsolete, unpublished seed records without any linked document.
DELETE FROM "ThesisReference"
WHERE "isDevelopmentSeed" = TRUE
  AND "status" = 'DRAFT'
  AND "documentKey" IS NULL
  AND "editorialDocumentId" IS NULL
  AND (
    ("externalId" = 'dev-thesis-001' AND "slug" = 'arquitectura-bioclimatica-campus-universitario')
    OR ("externalId" = 'dev-thesis-002' AND "slug" = 'alfabetizacion-informacional-educacion-superior')
  );
