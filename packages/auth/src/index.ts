export const permissions = {
  portalAccess: "portal:access",
  thesisInventoryRead: "theses:inventory:read"
} as const;

export type Permission = (typeof permissions)[keyof typeof permissions];

export function hasPermission(granted: readonly string[], permission: Permission): boolean {
  return granted.includes(permission);
}
