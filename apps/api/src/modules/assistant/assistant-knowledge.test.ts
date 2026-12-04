import { describe, expect, it } from "vitest";
import {
  VERIFIED_DATABASES,
  extractSearchTerms,
  getLibraryLiveStatus,
  getServiceGuidance,
  matchDatabases
} from "./assistant-knowledge.js";

describe("assistant-knowledge", () => {
  it("contains all 6 subscription and 41 open-access verified databases", () => {
    const subscription = VERIFIED_DATABASES.filter((d) => d.accessType === "subscription");
    const open = VERIFIED_DATABASES.filter((d) => d.accessType === "open");
    expect(subscription).toHaveLength(6);
    expect(open).toHaveLength(41);
  });

  it("matches medical and legal queries to the right verified databases", () => {
    const med = matchDatabases("medicina y salud", "all", 5);
    expect(med.some((d) => d.id === "accessmedicina")).toBe(true);
    expect(med.some((d) => d.id === "bvsalud")).toBe(true);

    const law = matchDatabases("derecho y jurisprudencia", "subscription", 5);
    expect(law[0]?.id).toBe("vlex");
    expect(law[0]?.requiresAuth).toBe(true);
  });

  it("computes open/closed status accurately in America/Managua", () => {
    // Monday 10:30 AM Managua (UTC-6 => 16:30 UTC)
    const mondayMorning = new Date("2026-12-07T16:30:00Z");
    const openStatus = getLibraryLiveStatus(mondayMorning);
    expect(openStatus.isOpen).toBe(true);
    expect(openStatus.headline).toContain("7:00 p. m.");

    // Sunday 10:30 AM Managua (UTC-6 => 16:30 UTC)
    const sunday = new Date("2026-12-06T16:30:00Z");
    const closedStatus = getLibraryLiveStatus(sunday);
    expect(closedStatus.isOpen).toBe(false);
    expect(closedStatus.headline).toContain("domingo");
  });

  it("returns verified guidance with explicit external destinations for rooms and acervo", () => {
    const room = getServiceGuidance("reserva de sala ruben dario");
    expect(
      room.cards.some((c) => c.type === "resource" && c.externalHost === "biblioteca.uam.edu.ni")
    ).toBe(true);

    const acervo = getServiceGuidance("repositorio institucional acervo");
    expect(
      acervo.cards.some((c) => c.type === "resource" && c.externalHost === "acervo.uam.edu.ni")
    ).toBe(true);
  });

  it("extracts meaningful Spanish keywords and expands UAM career synonyms", () => {
    const terms = extractSearchTerms(
      "Quiero buscar tesis sobre sostenibilidad en arquitectura UAM"
    );
    expect(terms).toContain("sostenibilidad");
    expect(terms).toContain("arquitectura");
    expect(terms).not.toContain("tesis");
    expect(terms).not.toContain("sobre");

    const cyber = matchDatabases("ciberseguridad y software", "open", 5);
    expect(cyber.some((d) => d.id === "arxiv")).toBe(true);
    expect(cyber.some((d) => d.id === "doaj")).toBe(true);
  });
});
