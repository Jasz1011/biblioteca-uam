# Contratos de integración

Los puertos viven en `packages/integrations` y nunca exponen formatos externos al
dominio: identidad, directorio estudiantil, catálogo, tesis, revistas, analítica de
préstamos de solo lectura, notificaciones, objetos y embeddings.

Cada adaptador productivo debe añadir timeout, reintentos solo en operaciones seguras,
degradación/circuit breaker, métricas, errores normalizados y pruebas de contrato. La API
rechaza el arranque productivo si catálogo, tesis o revistas siguen en `development`.

Variables:

- `*_PROVIDER`: `development` o `http`.
- `*_BASE_URL`: endpoint institucional autorizado.
- `OIDC_ISSUER`, `OIDC_INTERNAL_ISSUER`, `OIDC_API_AUDIENCE`: identidad.
- `REDIS_URL`: colas y estado distribuido.

No se han recibido tokens, credenciales ni ambientes UAM.
