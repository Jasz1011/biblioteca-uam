// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { InventoryPage } from "@biblioteca-uam/contracts";
import { CollectionWorkbench } from "./collection-workbench";

const inventory: InventoryPage = {
  subject: "staff",
  records: [],
  total: 23,
  page: 1,
  pageSize: 15,
  faculties: ["Ingeniería & Diseño"],
  years: [2026],
  metrics: {
    published: 23,
    drafts: 2,
    withStoredDocument: 17,
    withIncompleteMetadata: 8,
    byType: [{ type: "BOOK", published: 23, drafts: 2 }],
    byFaculty: [{ name: "Ingeniería & Diseño", count: 23 }],
    byYear: [{ year: 2026, count: 23 }]
  }
};

afterEach(cleanup);

describe("enlaces del inventario BiblioUAM", () => {
  it("abre las estadísticas publicadas en la selección correspondiente, sin enlazar borradores", () => {
    render(
      <CollectionWorkbench
        inventory={inventory}
        filters={{ page: 1, pageSize: 15 }}
        name="Personal local"
        view="estadisticas"
      />
    );
    const cases = [
      [/publicadas sin pdf vinculado/i, "/gestion/tesis?document=missing"],
      [/publicadas con metadatos incompletos/i, "/gestion/tesis?metadata=incomplete"],
      [/libro.*23.*publ/i, "/gestion/tesis?type=BOOK"],
      [/ingeniería & diseño/i, "/gestion/tesis?faculty=Ingenier%C3%ADa+%26+Dise%C3%B1o"],
      [/2026.*23/i, "/gestion/tesis?year=2026"]
    ] as const;
    for (const [name, href] of cases) {
      expect(screen.getByRole("link", { name }).getAttribute("href")).toBe(href);
    }
    expect(screen.queryByRole("link", { name: /borrador/i })).toBeNull();
  });

  it("conserva los filtros de PDF y metadatos al paginar", () => {
    render(
      <CollectionWorkbench
        inventory={inventory}
        filters={{
          page: 1,
          pageSize: 15,
          type: "BOOK",
          document: "missing",
          metadata: "incomplete"
        }}
        name="Personal local"
        view="inventario"
      />
    );
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "PDF" }).value).toBe("missing");
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Metadatos" }).value).toBe(
      "incomplete"
    );
    expect(screen.getByRole("link", { name: "Siguiente" }).getAttribute("href")).toBe(
      "/gestion/tesis?type=BOOK&page=2&document=missing&metadata=incomplete"
    );
  });
});
