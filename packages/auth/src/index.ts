export const permissions = {
  portalAccess: "portal:access",
  thesisInventoryRead: "theses:inventory:read",
  editorialEdit: "bibliouam:editorial:edit",
  editorialReview: "bibliouam:editorial:review",
  editorialPublish: "bibliouam:editorial:publish"
} as const;

export type Permission = (typeof permissions)[keyof typeof permissions];

export function hasPermission(granted: readonly string[], permission: Permission): boolean {
  return granted.includes(permission);
}
