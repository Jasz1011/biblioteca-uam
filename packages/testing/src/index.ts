export const developmentActor = {
  subject: "fixture-oidc-user",
  permissions: ["portal:access"]
} as const;

export function fixedDate(): Date {
  return new Date("2026-08-19T12:00:00.000Z");
}
