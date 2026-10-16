import { describe, expect, it } from "vitest";
import { operationsDataDisclosure } from "./operations";

describe("operations data disclosure", () => {
  it("identifies synthetic records without presenting them as real activity", () => {
    const disclosure = operationsDataDisclosure("development-seed");

    expect(disclosure).toMatchObject({
      label: "Datos de demostración",
      isDemo: true
    });
    expect(disclosure.detail).toContain("no representan personas ni actividad real");
  });

  it("uses a distinct label for institutional providers", () => {
    expect(operationsDataDisclosure("live")).toMatchObject({
      label: "Datos institucionales",
      isDemo: false
    });
  });

  it("keeps mixed data under the demonstration disclosure", () => {
    expect(operationsDataDisclosure("mixed")).toMatchObject({
      label: "Datos mixtos de demostración",
      isDemo: true
    });
  });
});
