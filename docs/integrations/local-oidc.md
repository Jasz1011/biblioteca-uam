# OIDC local

Keycloak importa `infra/keycloak/realm-export.json` con un cliente público que exige PKCE
y un audience dedicado para la API. Es una simulación estándar del IdP, no su reemplazo.
El fixture admite únicamente los callbacks exactos `localhost:3000` (estable) y
`localhost:3001` (revisión con HMR); no utiliza comodines para el inicio de sesión.

Cuenta ficticia: `editor@biblioteca.local` / `Biblioteca-Desarrollo-2026`. En un realm importado
desde cero recibe `content_editor` y `library_operator`; este último habilita `operations:read`
para revisar el centro de operaciones. Los realms locales ya creados no se actualizan solo por
editar el JSON: comprobar la asignación antes de diagnosticar un 403. El realm y la
cuenta deben eliminarse fuera de desarrollo. La web conserva los tokens exclusivamente
en Redis y entrega al navegador una referencia de sesión cifrada en cookie HttpOnly; la
API valida el access token independientemente. Esto evita exponer tokens y exceder el
límite de tamaño de las cookies.

Para conectar el IdP UAM se requieren issuer, client ID, redirect URIs, audience, claims
de roles, política de MFA, expiraciones y endpoint de cierre global.
