# OIDC local

Keycloak importa `infra/keycloak/realm-export.json` con un cliente público que exige PKCE
y un audience dedicado para la API. Es una simulación estándar del IdP, no su reemplazo.

Cuenta ficticia: `editor@biblioteca.local` / `Biblioteca-Desarrollo-2026`. El realm y la
cuenta deben eliminarse fuera de desarrollo. La web conserva los tokens exclusivamente
en Redis y entrega al navegador una referencia de sesión cifrada en cookie HttpOnly; la
API valida el access token independientemente. Esto evita exponer tokens y exceder el
límite de tamaño de las cookies.

Para conectar el IdP UAM se requieren issuer, client ID, redirect URIs, audience, claims
de roles, política de MFA, expiraciones y endpoint de cierre global.
