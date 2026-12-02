import { BadRequestException } from "@nestjs/common";
import {
  collectionQuerySchema,
  materialTypeSchema,
  type CollectionPage,
  type CollectionQuery,
  type InventoryPage
} from "@biblioteca-uam/contracts";
import type { Prisma, PrismaClient } from "@biblioteca-uam/database";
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

async function collectionSlice(db: CollectionDb, query: CollectionQuery) {
  const where = filters(query);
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

export async function inventoryPage(
  db: PrismaClient,
  query: CollectionQuery,
  subject: string
): Promise<InventoryPage> {
  return db.$transaction(
    async (tx) => {
      const [{ rows, faculties, years, ...meta }, counts, withStoredDocument] = await Promise.all([
        collectionSlice(tx, query),
        tx.thesisReference.groupBy({
          by: ["materialType", "status"],
          where: { isDevelopmentSeed: false },
          _count: { _all: true }
        }),
        tx.thesisReference.count({
          where: { ...publishedCollection, documentKey: { not: null, notIn: [""] } }
        })
      ]);
      const byType = materialTypeSchema.options.map((type) => ({
        type,
        published:
          counts.find((item) => item.materialType === type && item.status === "PUBLISHED")?._count
            ._all ?? 0,
        drafts:
          counts.find((item) => item.materialType === type && item.status === "DRAFT")?._count
            ._all ?? 0
      }));
      return {
        ...meta,
        subject,
        records: rows.map(
          ({ id, slug, externalId, title, authors, faculty, year, materialType, documentKey }) => ({
            id,
            slug,
            externalId,
            title,
            authors,
            faculty,
            year,
            materialType,
            hasStoredDocument: Boolean(documentKey)
          })
        ),
        faculties: faculties.map((row) => row.faculty).filter(Boolean),
        years: years.map((row) => row.year),
        metrics: {
          published: byType.reduce((sum, item) => sum + item.published, 0),
          drafts: byType.reduce((sum, item) => sum + item.drafts, 0),
          withStoredDocument,
          byType,
          byFaculty: faculties.map((row) => ({ name: row.faculty, count: row._count._all })),
          byYear: years.map((row) => ({ year: row.year, count: row._count._all }))
        }
      };
    },
    { isolationLevel: "RepeatableRead" }
  );
}
