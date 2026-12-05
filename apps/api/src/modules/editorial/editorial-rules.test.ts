import { describe, expect, it } from "vitest";
import { editorialMetadataSchema } from "@biblioteca-uam/contracts";
import { editorialIdentity, ensureReady, ensureTransition } from "./editorial-rules.js";

const fields = editorialMetadataSchema.parse({
  materialType: "THESIS",
  title: "Título de verificación",
  abstract: "Resumen",
  authors: ["Autor de prueba"],
  faculty: "Ingeniería",
  program: "Sistemas",
  year: 2026,
  source: "Fuente de verificación",
  rightsNote: "PDF sintético de prueba"
});

describe("reglas de gestión editorial", () => {
  it("admite fichas HTTPS de Acervo y no destinos externos arbitrarios", () => {
    for (const sourceUrl of [
      "https://acervo.uam.edu.ni/41/",
      "https://acervo.uam.edu.ni/id/eprint/41"
    ]) {
      expect(editorialMetadataSchema.safeParse({ ...fields, sourceUrl }).success).toBe(true);
    }
    for (const sourceUrl of [
      "https://acervo.uam.edu.ni.ejemplo.test/41/",
      "http://acervo.uam.edu.ni/41/",
      "https://acervo.uam.edu.ni/41/1/file.pdf"
    ]) {
      expect(editorialMetadataSchema.safeParse({ ...fields, sourceUrl }).success).toBe(false);
    }
  });
  it("requiere datos por tipo y procedencia antes de enviar", () => {
    expect(() => ensureReady({ ...fields, program: "", source: "" })).toThrow(
      /procedencia.*programa/
    );
    expect(() => ensureReady(fields)).not.toThrow();
  });
  it("detecta coincidencias aunque cambien acentos, espacios y mayúsculas", () => {
    expect(editorialIdentity(fields)).toBe(
      editorialIdentity({ ...fields, title: "titulo DE  verificacion" })
    );
    expect(editorialIdentity(fields)).not.toBe(editorialIdentity({ ...fields, year: 2025 }));
  });
  it("bloquea saltos de estado, retirada sin motivo y autoaprobación cuando se exige separación", () => {
    const input = {
      state: "DRAFT" as const,
      visible: false,
      note: "",
      actor: "a",
      lastEditor: "a",
      distinctReviewer: true
    };
    expect(() => ensureTransition({ ...input, action: "publish" })).toThrow(/estado actual/);
    expect(() =>
      ensureTransition({ ...input, action: "withdraw", state: "PUBLISHED", visible: true })
    ).toThrow(/motivo/);
    expect(() => ensureTransition({ ...input, action: "approve", state: "IN_REVIEW" })).toThrow(
      /otra persona/
    );
    expect(ensureTransition({ ...input, action: "approve", state: "IN_REVIEW", actor: "b" })).toBe(
      "APPROVED"
    );
  });
});
