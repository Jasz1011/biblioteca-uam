# Modelo de amenazas

## Activos

Contenido público, sesión OIDC, permisos, configuración, disponibilidad y metadatos académicos.

| Amenaza                  | Mitigación                                                   |
| ------------------------ | ------------------------------------------------------------ |
| Suplantación             | PKCE, `state`, `nonce`, issuer, audience, firma y expiración |
| Escalada de privilegios  | Scope explícito y autorización comprobada en API             |
| Inyección                | DTO estrictos, whitelist y consultas Prisma parametrizadas   |
| XSS                      | Escape de React, CSP y headers de seguridad                  |
| Abuso                    | Limitador global de solicitudes                              |
| Exposición de borradores | Filtro `PUBLISHED` e `isDevelopmentSeed=false`               |
| Fuga de credenciales     | Tokens en Redis, cookie opaca HttpOnly y redacción de logs   |
| Enlace externo engañoso  | Destino identificado antes de abandonar el portal            |

## Pendientes

Pentest, WAF, gestor de secretos, TLS, retención, respuesta a incidentes y configuración del IdP
requieren infraestructura y políticas aprobadas por la UAM.
