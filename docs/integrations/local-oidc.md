# OIDC local

Keycloak importa `infra/keycloak/realm-export.json` como proveedor exclusivo de desarrollo. El
cliente público usa Authorization Code + PKCE y callbacks exactos de `localhost:3000` y `3001`.

Cuenta ficticia local: `editor@biblioteca.local` / `Biblioteca-Desarrollo-2026`.

La cuenta no representa un rol institucional. El cliente entrega el scope local `portal:access`
para probar RF-13. La API valida firma, issuer, audience, expiración y permiso; la web valida además
`state`, `nonce` y coincidencia de sujeto. Los tokens quedan en Redis y el navegador recibe una
referencia opaca en cookie HttpOnly.

Para conectar el IdP UAM se requieren issuer, client ID, callbacks, audience, scopes/claims
aprobados, política MFA, expiraciones y logout. No reutilizar la cuenta local fuera de desarrollo.
