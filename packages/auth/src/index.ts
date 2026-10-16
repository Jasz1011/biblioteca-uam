export const permissions = {
  contentRead: "content:read",
  contentCreate: "content:create",
  contentUpdate: "content:update",
  contentDelete: "content:delete",
  contentPublish: "content:publish",
  operationsRead: "operations:read",
  auditRead: "audit:read"
} as const;

export type Permission = (typeof permissions)[keyof typeof permissions];

export const rolePermissions: Record<string, readonly Permission[]> = {
  content_editor: [
    permissions.contentRead,
    permissions.contentCreate,
    permissions.contentUpdate,
    permissions.contentDelete,
    permissions.contentPublish,
    permissions.auditRead
  ],
  library_operator: [permissions.operationsRead, permissions.auditRead]
};

export function hasPermission(roles: readonly string[], permission: Permission): boolean {
  return roles.some((role) => rolePermissions[role]?.includes(permission));
}
