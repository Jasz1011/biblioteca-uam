import { describe, expect, it } from "vitest";
import { assertExecutionSafety, parseOptions } from "./options.js";

describe("migrator safety", () => {
  it("defaults to dry-run", () => expect(parseOptions([]).dryRun).toBe(true));
  it("requires approval for execution", () =>
    expect(() => assertExecutionSafety(parseOptions(["--execute"]))).toThrow());
  it("refuses non-fixture real sources", () =>
    expect(() =>
      assertExecutionSafety(parseOptions(["--execute", "--approved", "--source", "koha"]))
    ).toThrow());
});
