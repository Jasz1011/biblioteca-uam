import { describe, expect, it } from "vitest";
import { facultyIdentities, getFacultyIdentity } from "./faculty-identity";

describe("faculty visual identity", () => {
  it.each([
    ["Ingeniería y Arquitectura", "ingenieria"],
    [" Facultad de Ingeniería y Arquitectura ", "ingenieria"],
    ["Ciencias Económicas y Administrativas", "administracion"],
    ["Ciencias Médicas", "medicina"],
    ["Facultad de Derecho", "derecho"],
    ["Ciencias Jurídicas", "derecho"],
    ["Marketing", "marketing"],
    ["Humanidades y Comunicación", "marketing"],
    ["Odontología", "odontologia"]
  ])("%s selects its supplied mark", (faculty, id) => {
    expect(getFacultyIdentity(faculty).id).toBe(id);
  });
  it("does not invent a faculty mapping for unconfirmed or absent metadata", () => {
    for (const faculty of ["Otro departamento", "", "Marketing y Salud"])
      expect(getFacultyIdentity(faculty)).toBe(facultyIdentities.biblioteca);
  });
  it("provides six distinct static marks and a neutral identity without an invented logo", () => {
    const branded = Object.values(facultyIdentities).filter((x) => x.logo !== null);
    expect(new Set(branded.map((x) => x.logo)).size).toBe(6);
    for (const identity of branded)
      expect(identity.logo).toMatch(/^\/images\/facultades\/[a-z]+\.svg$/);
    expect(facultyIdentities.biblioteca.logo).toBeNull();
  });
});
