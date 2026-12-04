import { demoTheses, type CatalogThesis } from "./demo-theses";

export const workflow = ["Borrador", "En revisión", "Publicada", "Retirada"] as const;
export type Workflow = (typeof workflow)[number];
export type WorkbenchRecord = CatalogThesis & {
  code: string;
  state: Workflow;
  documentRef: string | null;
  added: string;
};
export type WorkbenchFilter = {
  query: string;
  career: string;
  year: string;
  state: string;
  document: string;
};
export const emptyFilter: WorkbenchFilter = {
  query: "",
  career: "all",
  year: "all",
  state: "all",
  document: "all"
};
export const sampleFileBytes = 43713;
export const sampleFileId = "pdf-comun-de-muestra";

/** No institution database rows. Lifecycle states and missing fields are scenarios for design review. */
export const workbenchRecords: readonly WorkbenchRecord[] = demoTheses.map((item, i) => ({
  ...item,
  code: "T-" + String(i + 1).padStart(4, "0"),
  state: workflow[([0, 0, 0, 1, 1, 2, 2, 3] as const)[i % 8] ?? 0],
  documentRef: i % 5 === 0 ? null : sampleFileId,
  added: "2026-11-" + String(1 + (i % 28)).padStart(2, "0"),
  keywords: i % 11 === 0 ? [] : item.keywords
}));
export function backofficePreviewEnabled(host: string, env: NodeJS.ProcessEnv = process.env) {
  let local = false;
  try {
    local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL("http://" + host).hostname);
  } catch {
    /* invalid host */
  }
  return (
    local &&
    env.APP_ENV === "development" &&
    env.NODE_ENV !== "production" &&
    env.BACKOFFICE_PREVIEW_ENABLED === "true"
  );
}
export function normalized(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}
export function filterRecords(items: readonly WorkbenchRecord[], filter: WorkbenchFilter) {
  const q = normalized(filter.query.trim());
  return items.filter(
    (item) =>
      (!q ||
        normalized(
          [item.code, item.title, item.authors.join(" "), ...item.keywords].join(" ")
        ).includes(q)) &&
      (filter.career === "all" || item.career === filter.career) &&
      (filter.year === "all" || String(item.year) === filter.year) &&
      (filter.state === "all" || item.state === filter.state) &&
      (filter.document === "all" ||
        (filter.document === "missing" ? !item.documentRef : !!item.documentRef))
  );
}
export function inventoryMetrics(items: readonly WorkbenchRecord[]) {
  const files = new Set(items.flatMap((x) => (x.documentRef ? [x.documentRef] : [])));
  return {
    total: items.length,
    missing: items.filter((x) => !x.documentRef).length,
    noKeywords: items.filter((x) => !x.keywords.length).length,
    published: items.filter((x) => x.state === "Publicada").length,
    review: items.filter((x) => x.state === "En revisión").length,
    files: files.size,
    bytes: files.size * sampleFileBytes,
    states: workflow.map((state) => ({
      state,
      count: items.filter((x) => x.state === state).length
    })),
    careers: [...new Set(items.map((x) => x.career ?? x.faculty))]
      .map((name) => ({
        name,
        count: items.filter((x) => (x.career ?? x.faculty) === name).length
      }))
      .sort((a, b) => b.count - a.count)
  };
}
