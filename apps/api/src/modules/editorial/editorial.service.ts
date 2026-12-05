import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  StreamableFile
} from "@nestjs/common";
import { createHash } from "node:crypto";
import {
  editorialMetadataSchema,
  editorialPdfMaxBytes,
  type EditorialDetail,
  type EditorialList,
  type EditorialListItem,
  type EditorialMetadata,
  type EditorialState,
  type EditorialTransition
} from "@biblioteca-uam/contracts";
import type { EditorialEntry, Prisma, PrismaClient } from "@biblioteca-uam/database";
import { PRISMA } from "../../database.module.js";
import { editorialIdentity, ensureReady, ensureTransition } from "./editorial-rules.js";

const listing = {
  id: true,
  title: true,
  materialType: true,
  state: true,
  revision: true,
  publishedRevision: true,
  updatedAt: true
} as const;
const detail = {
  ...listing,
  version: true,
  metadata: true,
  draftDocument: { select: { filename: true, size: true } },
  events: {
    select: { id: true, action: true, subject: true, note: true, revision: true, createdAt: true },
    orderBy: { version: "desc" },
    take: 50
  }
} as const;
const pageSize = 20;
const slugFor = (id: string) => `ficha-${id}`;

type ListRow = Pick<EditorialEntry, keyof typeof listing>;
type Change = (
  tx: Prisma.TransactionClient,
  entry: EditorialEntry
) => Promise<{
  data: Prisma.EditorialEntryUncheckedUpdateManyInput;
  note?: string;
  snapshot?: Prisma.InputJsonValue;
}>;
export type UploadedPdf = { buffer: Buffer; originalname: string };

function listDto(row: ListRow): EditorialListItem {
  return { ...row, updatedAt: row.updatedAt.toISOString() };
}

export function pdfDownload(bytes: Uint8Array, identifier: string) {
  return new StreamableFile(Buffer.from(bytes), {
    type: "application/pdf",
    disposition: `attachment; filename="${identifier}.pdf"`,
    length: bytes.byteLength
  });
}

async function unique<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "P2002")
      throw new ConflictException(
        "Ya existe una ficha equivalente o se registró esta operación. Actualizá el expediente."
      );
    throw error;
  }
}

@Injectable()
export class EditorialService {
  constructor(@Inject(PRISMA) private readonly db: PrismaClient) {}

  async list(query: {
    page: number;
    q?: string | undefined;
    state?: EditorialState | undefined;
  }): Promise<Pick<EditorialList, "records" | "total" | "page" | "pages">> {
    const where: Prisma.EditorialEntryWhereInput = {
      ...(query.state ? { state: query.state } : {}),
      ...(query.q ? { title: { contains: query.q, mode: "insensitive" } } : {})
    };
    return this.db.$transaction(
      async (tx) => {
        const total = await tx.editorialEntry.count({ where });
        const pages = Math.max(1, Math.ceil(total / pageSize));
        const page = Math.min(query.page, pages);
        const rows = await tx.editorialEntry.findMany({
          where,
          select: listing,
          skip: (page - 1) * pageSize,
          take: pageSize,
          orderBy: [{ updatedAt: "desc" }, { id: "desc" }]
        });
        return { records: rows.map(listDto), total, page, pages };
      },
      { isolationLevel: "RepeatableRead" }
    );
  }

  async detail(id: string): Promise<EditorialDetail> {
    const row = await this.db.editorialEntry.findUnique({ where: { id }, select: detail });
    if (!row) throw new NotFoundException("Ficha no encontrada");
    const { version, metadata, draftDocument, events, ...item } = row;
    return {
      ...listDto(item),
      version,
      slug: slugFor(id),
      metadata: editorialMetadataSchema.parse(metadata),
      document: draftDocument,
      history: events.map((event) => ({ ...event, createdAt: event.createdAt.toISOString() }))
    };
  }

  async create(fields: EditorialMetadata, subject: string) {
    const result = await unique(
      this.db.editorialEntry.create({
        data: {
          title: fields.title,
          materialType: fields.materialType,
          metadata: fields,
          identityKey: editorialIdentity(fields),
          lastEditor: subject,
          events: {
            create: {
              version: 1,
              revision: 1,
              action: "create",
              subject,
              note: "",
              snapshot: fields
            }
          }
        },
        select: { id: true }
      })
    );
    return result.id;
  }

  async edit(id: string, version: number, fields: EditorialMetadata, subject: string) {
    await this.change(id, version, subject, "edit", (_tx, current) => {
      this.requireDraft(current);
      return Promise.resolve({
        data: {
          title: fields.title,
          materialType: fields.materialType,
          identityKey: editorialIdentity(fields),
          metadata: fields,
          lastEditor: subject
        },
        snapshot: fields
      });
    });
  }

  async upload(id: string, version: number, file: UploadedPdf | undefined, subject: string) {
    if (
      !file ||
      file.buffer.length < 20 ||
      file.buffer.length > editorialPdfMaxBytes ||
      !file.buffer
        .subarray(0, 8)
        .toString("ascii")
        .match(/^%PDF-[12]\.\d$/) ||
      !file.buffer.subarray(-1024).toString("latin1").trimEnd().endsWith("%%EOF")
    )
      throw new BadRequestException("Elegí un PDF válido de hasta 10 MB");
    const hash = createHash("sha256").update(file.buffer).digest("hex");
    const filename =
      (file.originalname.split(/[\\/]/).at(-1) ?? "documento.pdf")
        .replace(/[\p{Cc}\p{Cf}]/gu, "")
        .slice(0, 150) || "documento.pdf";
    await this.change(id, version, subject, "attach", async (tx, current) => {
      this.requireDraft(current);
      const doc = await tx.editorialDocument.upsert({
        where: { entryId_sha256: { entryId: id, sha256: hash } },
        create: {
          entryId: id,
          sha256: hash,
          filename,
          content: new Uint8Array(file.buffer),
          size: file.buffer.length
        },
        update: {},
        select: { id: true, filename: true }
      });
      return { data: { draftDocumentId: doc.id, lastEditor: subject }, note: doc.filename };
    });
  }

  async download(id: string) {
    const row = await this.db.editorialEntry.findUnique({
      where: { id },
      select: { draftDocument: { select: { content: true } } }
    });
    if (!row?.draftDocument) throw new NotFoundException("No hay un PDF vinculado");
    return pdfDownload(row.draftDocument.content, slugFor(id));
  }

  async transition(
    id: string,
    version: number,
    action: EditorialTransition,
    note: string,
    subject: string
  ) {
    await this.change(id, version, subject, action, async (tx, row) => {
      const state = ensureTransition({
        state: row.state,
        action,
        actor: subject,
        lastEditor: row.lastEditor,
        note,
        visible: row.publishedRevision !== null,
        distinctReviewer: process.env.EDITORIAL_SEPARATE_REVIEWER === "true"
      });
      const fields = editorialMetadataSchema.parse(row.metadata);
      if (action === "submit" || action === "approve" || action === "publish") ensureReady(fields);
      if (action === "publish") {
        const publicData = {
          title: row.title,
          materialType: row.materialType,
          abstract: fields.abstract,
          authors: fields.authors.length ? fields.authors : [fields.publisher],
          faculty: fields.faculty,
          career: fields.materialType === "THESIS" ? fields.program : null,
          sourceUrl: fields.sourceUrl,
          year: fields.year!,
          keywords: fields.keywords,
          editorialDocumentId: row.draftDocumentId,
          status: "PUBLISHED" as const
        };
        await tx.thesisReference.upsert({
          where: { id },
          update: publicData,
          create: { id, externalId: `editorial:${id}`, slug: slugFor(id), ...publicData }
        });
        return {
          data: { state, publishedRevision: row.revision },
          note,
          snapshot: { metadata: fields, documentId: row.draftDocumentId }
        };
      }
      if (action === "withdraw") {
        await tx.thesisReference.update({
          where: { id, status: "PUBLISHED" },
          data: { status: "DRAFT" }
        });
        return { data: { state, publishedRevision: null }, note };
      }
      return {
        data: {
          state,
          ...(action === "revise" || action === "return" ? { revision: { increment: 1 } } : {})
        },
        note
      };
    });
  }

  private requireDraft(entry: EditorialEntry) {
    if (entry.state !== "DRAFT") throw new ConflictException("Solo se pueden editar borradores");
  }

  private async change(
    id: string,
    version: number,
    subject: string,
    action: string,
    change: Change
  ) {
    await unique(
      this.db.$transaction(async (tx) => {
        const row = await tx.editorialEntry.findUnique({ where: { id } });
        if (!row) throw new NotFoundException("Ficha no encontrada");
        if (row.version !== version)
          throw new ConflictException("La ficha cambió. Actualizá el expediente antes de guardar.");
        // Reserve this version in the same transaction as the public projection, document and audit.
        const claimed = await tx.editorialEntry.updateMany({
          where: { id, version },
          data: { version: { increment: 1 } }
        });
        if (!claimed.count) throw new ConflictException("Otra operación ya modificó esta ficha");
        const { data, note, snapshot } = await change(tx, row);
        const updated = await tx.editorialEntry.update({
          where: { id },
          data,
          select: { revision: true }
        });
        await tx.editorialEvent.create({
          data: {
            entryId: id,
            version: version + 1,
            revision: updated.revision,
            action,
            subject,
            note: note ?? "",
            ...(snapshot !== undefined ? { snapshot } : {})
          }
        });
      })
    );
  }
}
