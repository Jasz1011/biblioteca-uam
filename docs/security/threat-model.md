# Modelo de amenazas del Hito 1

## Activos y actores

Contenido publicado, sesión OIDC, permisos, auditoría, configuración, disponibilidad y
metadatos académicos. Actores: público, editor autorizado, administrador de plataforma,
proveedores externos y atacante remoto.

## Amenazas prioritarias y mitigaciones

| Amenaza                          | Mitigación inicial                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| Suplantación de editor           | Authorization Code + PKCE, state, nonce, issuer/audience/firma y cookies cifradas  |
| Escalada por UI                  | Guards de API y permiso por acción; ocultar enlaces no autoriza                    |
| XSS / inyección                  | React escapa salida, DTO estrictos, Prisma parametriza, CSP y headers              |
| CSRF                             | SameSite, comprobación de origen en proxy administrativo y métodos no idempotentes |
| Fuerza bruta / abuso             | Throttling, métricas y mensajes no reveladores                                     |
| Fuga en logs                     | Redacción estructural de tokens, CIF, correo y cabeceras sensibles                 |
| Dependencia externa caída        | Timeout, estado explícito, caché futura y degradación sin datos inventados         |
| Adaptador ficticio en producción | Validación de arranque que rechaza `development`                                   |
| Sobrescritura editorial          | Campo `version` y actualización optimista                                          |
| Repudio                          | Auditoría append-only de actor, acción, entidad y correlación                      |

## Riesgos pendientes

Pentest, política CSP final, retención, WAF, antivirus de archivos, gestor de secretos,
topología y respuesta a incidentes requieren infraestructura y políticas de la UAM.
