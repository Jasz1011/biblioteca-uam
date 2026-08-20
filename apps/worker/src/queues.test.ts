import { describe, expect, it } from "vitest";
import { isAllowedQueue } from "./queues.js";

describe("queue boundaries", () => {
  it("does not accept circulation jobs", () => {
    expect(isAllowedQueue("content-indexing")).toBe(true);
    expect(isAllowedQueue("loan-transaction")).toBe(false);
  });
});
