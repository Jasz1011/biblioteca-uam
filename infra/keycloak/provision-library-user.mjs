// Explicit local-only fixture. Never provisions the institutional IdP.
const realm = "biblioteca-uam";
const base = "http://localhost:8080";
const readPermission = "theses:inventory:read";
const editorialPermissions = [
  "bibliouam:editorial:edit",
  "bibliouam:editorial:review",
  "bibliouam:editorial:publish"
];
const mapperName = "thesis-inventory-permissions";
const fixtureMarker = "local-fixture-thesis-inventory";
class LocalSetupError extends Error {}

async function main() {
  const username = process.env.LOCAL_LIBRARY_USERNAME;
  const password = process.env.LOCAL_LIBRARY_PASSWORD;
  const requested = process.argv.slice(2);
  if (
    requested.length > 1 ||
    (requested[0] && !/^--editorial(?:=(edit|review|publish))?$/.test(requested[0]))
  )
    throw new LocalSetupError(
      "Usá --editorial o --editorial=edit|review|publish para otorgar permisos de escritura local."
    );
  const selection = requested[0]?.split("=")[1];
  const permissions = [
    readPermission,
    ...(requested.length
      ? editorialPermissions.filter((entry) => !selection || entry.endsWith(`:${selection}`))
      : [])
  ];
  if (process.env.APP_ENV !== "development" || process.env.NODE_ENV === "production")
    throw new LocalSetupError("Esta configuración solo está permitida en desarrollo local.");
  if (
    !username ||
    !/^[a-zA-Z0-9._-]{3,64}$/.test(username) ||
    !password ||
    password.length < 16 ||
    username === process.env.LOCAL_AUTH_CIF
  )
    throw new LocalSetupError(
      "Definí LOCAL_LIBRARY_USERNAME distinto del estudiante y LOCAL_LIBRARY_PASSWORD de al menos 16 caracteres en .env."
    );

  const login = await fetch(base + "/realms/master/protocol/openid-connect/token", {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "password",
      client_id: "admin-cli",
      username: "admin",
      password: "development-only"
    }),
    signal: AbortSignal.timeout(8000)
  });
  if (!login.ok)
    throw new LocalSetupError("No se pudo verificar el administrador del Keycloak local.");
  const { access_token: token } = await login.json();
  const api = async (path, method = "GET", body) => {
    const res = await fetch(`${base}/admin/realms/${realm}${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) throw new LocalSetupError(`Configuración local rechazada (HTTP ${res.status}).`);
    return res.status === 204 || method !== "GET" ? null : res.json();
  };
  const client = async (id) => {
    const matches = await api("/clients?clientId=" + encodeURIComponent(id));
    if (matches.length !== 1)
      throw new LocalSetupError("No se encontró un cliente único del realm de Biblioteca.");
    return matches[0];
  };
  const resource = await client("biblioteca-api"),
    web = await client("biblioteca-web");
  const users = await api("/users?exact=true&username=" + encodeURIComponent(username));
  if (users.length > 1) throw new LocalSetupError("La cuenta local no es única.");
  if (users[0]) {
    const assigned = await api(`/users/${users[0].id}/role-mappings/realm`);
    if (!assigned.some((x) => x.name === fixtureMarker))
      throw new LocalSetupError(
        "La cuenta ya existe y no pertenece a este fixture; no se modificó."
      );
  }
  // Ownership marker, not an application permission; it is never mapped into the token.
  if (!(await api("/roles")).some((x) => x.name === fixtureMarker))
    await api("/roles", "POST", {
      name: fixtureMarker,
      description: "Cuenta gestionada exclusivamente por el fixture local de inventario"
    });
  const markerRole = await api("/roles/" + fixtureMarker);
  const roles = await api(`/clients/${resource.id}/roles`);
  const assignedRoles = [];
  for (const permission of permissions) {
    if (!roles.some((x) => x.name === permission))
      await api(`/clients/${resource.id}/roles`, "POST", {
        name: permission,
        description: "Autorización local del personal de Biblioteca"
      });
    assignedRoles.push(
      await api(`/clients/${resource.id}/roles/${encodeURIComponent(permission)}`)
    );
  }
  // Requesting an OIDC scope alone does not grant this client role.
  await api(`/clients/${web.id}/scope-mappings/clients/${resource.id}`, "POST", assignedRoles);
  await api(`/clients/${web.id}`, "PUT", { fullScopeAllowed: false });
  const mapper = {
    name: mapperName,
    protocol: "openid-connect",
    protocolMapper: "oidc-usermodel-client-role-mapper",
    consentRequired: false,
    config: {
      "usermodel.clientRoleMapping.clientId": "biblioteca-api",
      "claim.name": "permissions",
      "jsonType.label": "String",
      multivalued: "true",
      "access.token.claim": "true",
      "id.token.claim": "false",
      "userinfo.token.claim": "false"
    }
  };
  const existing = (await api(`/clients/${web.id}/protocol-mappers/models`)).find(
    (x) => x.name === mapperName
  );
  await api(
    `/clients/${web.id}/protocol-mappers/models${existing ? "/" + existing.id : ""}`,
    existing ? "PUT" : "POST",
    existing ? { ...mapper, id: existing.id } : mapper
  );

  if (!users.length)
    await api("/users", "POST", {
      username,
      enabled: true,
      firstName: "Personal",
      lastName: "Biblioteca local",
      requiredActions: []
    });
  const [user] = await api("/users?exact=true&username=" + encodeURIComponent(username));
  await api(`/users/${user.id}/role-mappings/realm`, "POST", [markerRole]);
  await api(`/users/${user.id}/reset-password`, "PUT", {
    type: "password",
    value: password,
    temporary: false
  });
  await api(`/users/${user.id}/role-mappings/clients/${resource.id}`, "POST", assignedRoles);
  console.log(
    requested.length
      ? "Permisos editoriales asignados a la cuenta bibliotecaria local. Iniciá una sesión nueva."
      : "Cuenta bibliotecaria local configurada. No se otorgaron permisos editoriales ni permisos al estudiante."
  );
}
main().catch((error) => {
  // Never serialize responses, credentials or provider errors.
  console.error(
    error instanceof LocalSetupError
      ? error.message
      : "Keycloak local no disponible o respuesta no válida."
  );
  process.exitCode = 1;
});
