import { BadRequestException } from "@nestjs/common";
import {
  collectionQuerySchema,
  inventoryQuerySchema,
  materialTypeSchema,
  type CollectionPage,
  type CollectionQuery,
  type InventoryPage,
  type InventoryQuery,
  type MetadataIssue
} from "@biblioteca-uam/contracts";
import type { Prisma, PrismaClient, ThesisReference } from "@biblioteca-uam/database";
import { publicThesis } from "../public-content/public-thesis.js";

export const publishedCollection = {
  status: "PUBLISHED",
  isDevelopmentSeed: false
} as const;

export function parseCollectionQuery(query: unknown): CollectionQuery {
  const result = collectionQuerySchema.safeParse(query);
  if (!result.success) throw new BadRequestException("Filtros de colección inválidos");
  return result.data;
}

export function parseInventoryQuery(query: unknown): InventoryQuery {
  const result = inventoryQuerySchema.safeParse(query);
  if (!result.success) throw new BadRequestException("Filtros de inventario inválidos");
  return result.data;
}

function filters(query: CollectionQuery): Prisma.ThesisReferenceWhereInput {
  const text = query.q ? { contains: query.q, mode: "insensitive" as const } : undefined;
  return {
    ...publishedCollection,
    ...(query.type ? { materialType: query.type } : {}),
    ...(query.faculty ? { faculty: query.faculty } : {}),
    ...(query.year ? { year: query.year } : {}),
    ...(text && query.q
      ? {
          OR: [
            { title: text },
            { abstract: text },
            { faculty: text },
            { externalId: text },
            { authors: { has: query.q } },
            { keywords: { has: query.q } }
          ]
        }
      : {})
  };
}

type CollectionDb = Pick<PrismaClient, "thesisReference">;
type Where = Prisma.ThesisReferenceWhereInput;

async function collectionSlice(db: CollectionDb, query: CollectionQuery, extra: Where[] = []) {
  const where = extra.length ? { ...filters(query), AND: extra } : filters(query);
  const [total, faculties, years] = await Promise.all([
    db.thesisReference.count({ where }),
    db.thesisReference.groupBy({
      by: ["faculty"],
      where: publishedCollection,
      _count: { _all: true },
      orderBy: { faculty: "asc" }
    }),
    db.thesisReference.groupBy({
      by: ["year"],
      where: publishedCollection,
      _count: { _all: true },
      orderBy: { year: "desc" }
    })
  ]);
  const page = Math.min(query.page, Math.max(1, Math.ceil(total / query.pageSize)));
  return {
    rows: await db.thesisReference.findMany({
      where,
      orderBy: [{ year: "desc" }, { title: "asc" }, { slug: "asc" }],
      skip: (page - 1) * query.pageSize,
      take: query.pageSize
    }),
    total,
    page,
    pageSize: query.pageSize,
    faculties,
    years
  };
}

export async function collectionPage(
  db: PrismaClient,
  query: CollectionQuery
): Promise<CollectionPage> {
  return db.$transaction(
    async (tx) => {
      const { rows, faculties, years, ...meta } = await collectionSlice(tx, query);
      return {
        ...meta,
        records: rows.map(publicThesis),
        faculties: faculties.map((row) => row.faculty).filter(Boolean),
        years: years.map((row) => row.year)
      };
    },
    { isolationLevel: "RepeatableRead" }
  );
}

const missingPdf: Where = {
  editorialDocumentId: null,
  OR: [{ documentKey: null }, { documentKey: "" }]
};
const linkedPdf: Where = {
  OR: [{ editorialDocumentId: { not: null } }, { documentKey: { not: null, notIn: [""] } }]
};
const invalidYear = (year: number) => year < 1 || year > 9999;
const emptyEntries = (values: string[]) => values.length === 0 || values.includes("");
const checks: { issue: MetadataIssue; where: Where; matches: (row: ThesisReference) => boolean }[] =
  [
    { issue: "title", where: { title: "" }, matches: (row) => row.title === "" },
    { issue: "abstract", where: { abstract: "" }, matches: (row) => row.abstract === "" },
    {
      issue: "authors",
      where: { OR: [{ authors: { isEmpty: true } }, { authors: { has: "" } }] },
      matches: (row) => emptyEntries(row.authors)
    },
    { issue: "faculty", where: { faculty: "" }, matches: (row) => row.faculty === "" },
    {
      issue: "year",
      where: { OR: [{ year: { lt: 1 } }, { year: { gt: 9999 } }] },
      matches: (row) => invalidYear(row.year)
    },
    {
      issue: "keywords",
      where: { OR: [{ keywords: { isEmpty: true } }, { keywords: { has: "" } }] },
      matches: (row) => emptyEntries(row.keywords)
    }
  ];
const incompleteMetadata: Where = { OR: checks.map(({ where }) => where) };

function inventoryFilters(query: InventoryQuery): Where[] {
  return [
    ...(query.document ? [query.document === "linked" ? linkedPdf : missingPdf] : []),
    ...(query.metadata
      ? [query.metadata === "incomplete" ? incompleteMetadata : { NOT: incompleteMetadata }]
      : [])
  ];
}

export async function inventoryPage(
  db: PrismaClient,
  query: InventoryQuery,
  subject: string
): Promise<InventoryPage> {
  return db.$transaction(
    async (tx) => {
      const [
        { rows, faculties, years, ...meta },
        counts,
        editorialDrafts,
        withStoredDocument,
        withIncompleteMetadata
      ] = await Promise.all([
        collectionSlice(tx, query, inventoryFilters(query)),
        tx.thesisReference.groupBy({
          by: ["materialType", "status"],
          where: {
            isDevelopmentSeed: false,
            NOT: { status: "DRAFT", externalId: { startsWith: "editorial:" } }
          },
          _count: { _all: true }
        }),
        tx.editorialEntry.groupBy({
          by: ["materialType"],
          where: { state: "DRAFT" },
          _count: { _all: true }
        }),
        tx.thesisReference.count({
          where: { ...publishedCollection, ...linkedPdf }
        }),
        tx.thesisReference.count({ where: { ...publishedCollection, ...incompleteMetadata } })
      ]);
      const namedFaculties = faculties.filter(
        ({ faculty }) => faculty.trim() !== "" && faculty.length <= 160
      );
      const validYears = years.filter(({ year }) => !invalidYear(year));
      const byType = materialTypeSchema.options.map((type) => ({
        type,
        published:
          counts.find((item) => item.materialType === type && item.status === "PUBLISHED")?._count
            ._all ?? 0,
        drafts:
          (counts.find((item) => item.materialType === type && item.status === "DRAFT")?._count
            ._all ?? 0) +
          (editorialDrafts.find((item) => item.materialType === type)?._count._all ?? 0)
      }));
      return {
        ...meta,
        subject,
        records: rows.map((row) => ({
          id: row.id,
          slug: row.slug,
          externalId: row.externalId,
          title: row.title,
          authors: row.authors,
          faculty: row.faculty,
          year: row.year,
          materialType: row.materialType,
          hasStoredDocument: Boolean(row.documentKey || row.editorialDocumentId),
          metadataIssues: checks.filter((check) => check.matches(row)).map(({ issue }) => issue)
        })),
        faculties: namedFaculties.map((row) => row.faculty),
        years: validYears.map((row) => row.year),
        metrics: {
          published: byType.reduce((sum, item) => sum + item.published, 0),
          drafts: byType.reduce((sum, item) => sum + item.drafts, 0),
          withStoredDocument,
          withIncompleteMetadata,
          byType,
          byFaculty: namedFaculties.map((row) => ({ name: row.faculty, count: row._count._all })),
          byYear: validYears.map((row) => ({ year: row.year, count: row._count._all }))
        }
      };
    },
    { isolationLevel: "RepeatableRead" }
  );
}
