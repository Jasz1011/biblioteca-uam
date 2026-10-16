# Entrega y continuidad

Última actualización: 15 de octubre de 2026.

## Estado

La versión evaluable está alineada con `THESIS_SCOPE.md`: portal público aprobado, API de contenido,
búsqueda pública, PostgreSQL, OIDC y autorización explícita. La visión administrativa anterior fue
retirada del código y no debe recuperarse sin un cambio formal de alcance.

## Inventario vigente

| Área         | Implementación                                                  |
| ------------ | --------------------------------------------------------------- |
| Portal       | Next.js App Router, diseño aprobado, responsive y accesibilidad |
| API          | NestJS, REST versionado, OpenAPI, validación y rate limiting    |
| Datos        | Prisma/PostgreSQL para contenido público seleccionado           |
| Identidad    | Authorization Code + PKCE; Keycloak solo local                  |
| Sesión       | Redis del lado servidor y cookie HttpOnly cifrada               |
| Autorización | Scope `portal:access` comprobado en API                         |

## Cambios locales pendientes de aprobación

- La cabecera refleja sesión autenticada y permite cerrarla sin exponer credenciales ni tokens.
- Los destinos por suscripción pasan por un redirector con lista permitida que exige sesión OIDC
  y validación API de `portal:access` antes de abandonar el portal.
- El recorrido sin sesión fue comprobado: redirige al login. La prueba OIDC completa requiere
  Keycloak y Redis activos; el proveedor local estaba detenido al cerrar esta sesión.

## Reglas de continuidad

- No mostrar `DRAFT` ni `isDevelopmentSeed=true`.
- No convertir enlaces externos en integraciones simuladas.
- No reintroducir rutas `/admin` ni aplicaciones eliminadas.
- Crear migraciones nuevas; nunca reescribir las ya aplicadas.
- Mantener los recorridos públicos y el diseño aprobado.

## Pendientes externos

Configuración del IdP UAM, claims y permisos aprobados, contenido definitivo, manual de marca,
dominios/TLS, política de privacidad y contratos de cualquier integración futura.
