import { describe, expect, it } from "vitest";
import { authorizedRepositoryUrl } from "./external-destination";

const repository = "https://acervo.uam.edu.ni/";

describe("authorized repository destination", () => {
  it("accepts HTTPS documents from the configured repository host", () => {
    expect(
      authorizedRepositoryUrl("https://acervo.uam.edu.ni/items/tesis-1", repository)?.href
    ).toBe("https://acervo.uam.edu.ni/items/tesis-1");
  });

  it.each([
    "http://acervo.uam.edu.ni/items/tesis-1",
    "https://acervo.uam.edu.ni:444/items/tesis-1",
    "https://usuario@acervo.uam.edu.ni/items/tesis-1",
    "https://acervo.uam.edu.ni.attacker.example/items/tesis-1",
    "javascript:alert(1)",
    "not-a-url"
  ])("rejects an unapproved destination: %s", (value) => {
    expect(authorizedRepositoryUrl(value, repository)).toBeNull();
  });
});
