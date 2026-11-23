# OIDC local

Keycloak importa `infra/keycloak/realm-export.json` como proveedor exclusivo de desarrollo. El
cliente público usa Authorization Code + PKCE y callbacks exactos de `localhost:3000` y `3001`.

La cuenta ficticia se crea con `docker compose run --rm keycloak-fixture`. El CIF y la contraseña
proceden exclusivamente de `LOCAL_AUTH_CIF` y `LOCAL_AUTH_PASSWORD` en el `.env` local ignorado por
Git; no existen claves de prueba dentro del realm ni de la documentación versionada.

El tema `uam-library` presenta el acceso como CIF y contraseña con los activos y colores vigentes
de la Biblioteca. Es una interfaz local; la pantalla definitiva dependerá del IdP UAM.

La cuenta no representa un rol institucional. El cliente entrega el scope local `portal:access`
para probar RF-13. La API valida firma, issuer, audience, expiración y permiso; la web valida además
`state`, `nonce` y coincidencia de sujeto. Los tokens quedan en Redis y el navegador recibe una
referencia opaca en cookie HttpOnly.

Para conectar el IdP UAM se requieren issuer, client ID, callbacks, audience, scopes/claims
aprobados, política MFA, expiraciones y logout. No reutilizar la cuenta local fuera de desarrollo.
