import { createHash } from "node:crypto";
import { BadRequestException, ConflictException, ForbiddenException } from "@nestjs/common";
import { permissions } from "@biblioteca-uam/auth";
import type {
  EditorialMetadata,
  EditorialState,
  EditorialTransition
} from "@biblioteca-uam/contracts";

export const transitions = {
  submit: { from: ["DRAFT"], to: "IN_REVIEW", permission: permissions.editorialEdit },
  return: { from: ["IN_REVIEW", "APPROVED"], to: "DRAFT", permission: permissions.editorialReview },
  approve: { from: ["IN_REVIEW"], to: "APPROVED", permission: permissions.editorialReview },
  publish: { from: ["APPROVED"], to: "PUBLISHED", permission: permissions.editorialPublish },
  withdraw: {
    from: ["DRAFT", "IN_REVIEW", "APPROVED", "PUBLISHED", "WITHDRAWN"],
    to: "WITHDRAWN",
    permission: permissions.editorialPublish
  },
  revise: { from: ["PUBLISHED", "WITHDRAWN"], to: "DRAFT", permission: permissions.editorialEdit }
} as const;

export function ensureTransition(input: {
  action: EditorialTransition;
  state: EditorialState;
  visible: boolean;
  note: string;
  actor: string;
  lastEditor: string;
  distinctReviewer: boolean;
}) {
  const accepted: readonly EditorialState[] = transitions[input.action].from;
  if (!accepted.includes(input.state) || (input.action === "withdraw" && !input.visible))
    throw new ConflictException("La acción no está disponible en el estado actual");
  if ((input.action === "return" || input.action === "withdraw") && input.note.length < 3)
    throw new BadRequestException("Ingresá un motivo de al menos tres caracteres");
  if (input.action === "approve" && input.distinctReviewer && input.actor === input.lastEditor)
    throw new ForbiddenException("La versión debe aprobarla otra persona autorizada");
  return transitions[input.action].to;
}

export function ensureReady(fields: EditorialMetadata) {
  const missing = [
    !fields.abstract && "resumen",
    !fields.authors.length && fields.materialType !== "JOURNAL" && "autoría",
    !fields.faculty && "área académica",
    !fields.year && "año",
    !fields.source && "procedencia",
    !fields.rightsNote && "derechos y condiciones de acceso",
    fields.materialType === "THESIS" && !fields.program && "carrera o programa",
    fields.materialType !== "THESIS" && !fields.publisher && "entidad editora",
    fields.materialType === "JOURNAL" && !fields.medium && "medio"
  ].filter(Boolean);
  if (missing.length) throw new BadRequestException(`Completá: ${missing.join(", ")}`);
}

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();
export function editorialIdentity(fields: EditorialMetadata) {
  const isbn = fields.isbn.replace(/[\s-]/g, "").toUpperCase();
  const issn = fields.issn.replace(/[\s-]/g, "").toUpperCase();
  if (fields.materialType === "BOOK" && isbn && !/^(?:\d{13}|\d{9}[0-9X])$/.test(isbn))
    throw new BadRequestException("El ISBN debe tener 10 o 13 caracteres válidos");
  if (fields.materialType === "JOURNAL" && issn && !/^\d{7}[0-9X]$/.test(issn))
    throw new BadRequestException("El ISSN debe tener ocho caracteres válidos");
  const identity =
    fields.materialType === "BOOK" && isbn
      ? `isbn:${isbn}`
      : fields.materialType === "JOURNAL" && issn
        ? `issn:${issn}`
        : JSON.stringify([
            fields.materialType,
            normalize(fields.title),
            fields.authors.map(normalize).sort(),
            fields.year,
            normalize(fields.program),
            normalize(fields.publisher),
            normalize(fields.edition),
            normalize(fields.medium)
          ]);
  return createHash("sha256").update(identity).digest("hex");
}
