# Identidad y política de acceso

## Responsabilidades

- **IdP:** valida credenciales y entrega identidad. Keycloak es únicamente el proveedor local.
- **Web:** conserva una referencia cifrada HttpOnly; tokens y transacciones permanecen en Redis.
  El callback consume una transacción una sola vez, valida identidad y audiencia y no prolonga la
  sesión más allá de los tokens. No hay registro local ni copia de contraseñas.
- **API:** verifica firma, issuer, audiencia, expiración y sujeto; comprueba el permiso explícito
  de cada operación. El perfil exige identidad válida, no permiso para colecciones.
- **PostgreSQL:** conserva contenido y su política de publicación/acceso; no una segunda base
  de identidad. Redis mantiene la información mínima de sesión con expiración.

| Superficie                                                  | Regla                                                                   |
| ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| Portal, búsqueda, fichas y metadatos públicos               | Sin login; solo publicados y no seeds                                   |
| Perfil                                                      | Sesión comprobada con la API; solo datos propios confirmados por el IdP |
| Bases suscritas, salida al repositorio y documento de tesis | Sesión y permiso API portal:access                                      |
| Recurso digital PUBLIC                                      | Destino público directo                                                 |
| Recurso digital INSTITUTIONAL                               | Destino omitido en API pública; resolución API autorizada               |
| Cierre de sesión                                            | POST de mismo origen, revocación en Redis y salida hacia el IdP         |

Los recursos existentes conservan la clasificación pública con la que fueron implementados;
la migración nueva exige revisar la política de los nuevos recursos, que nacen restringidos.
La clasificación definitiva del inventario depende de Biblioteca.

El espacio local `/gestion/tesis` es exclusivo del personal autorizado: antes de renderizarlo,
la web verifica GET `/api/v1/access/thesis-inventory`. La API exige identidad OIDC y el permiso
explícito `theses:inventory:read`. `portal:access` no lo sustituye. La cuenta de personal local
es independiente de la estudiantil; no hay permisos deducidos de atributos ni scopes de
inventario asignados por defecto a todos. El contrato productivo con UAM continúa pendiente.
La protección del gateway no impide abrir una URL pública directamente en el proveedor externo:
para restringir el documento allí hacen falta controles equivalentes en ese proveedor.

Para un PDF propio de R2, GET /api/v1/access/theses/:slug valida identidad y portal:access
antes de consultar la tesis publicada/no seed y comprobar el objeto. La clave documentKey
es interna y no aparece en metadatos ni búsqueda. El enlace de descarga dura 60 segundos,
con respuesta privada/no-store: puede compartirse durante ese intervalo y no impide
guardar el PDF. Mantener el bucket sin r2.dev ni dominios públicos.

La colección de muestra usa una ruta distinta (/access/preview-theses/:slug). Exige los mismos
guards y la habilitación de desarrollo explícita; no elimina filtros de publicación del API
institucional ni expone seeds. En NODE_ENV=production responde 404 aunque el flag esté activo.

No se infieren roles ni permisos del CIF, nombre, dominio de correo o carrera. El perfil no inventa
atributos faltantes ni permite editarlos fuera del proveedor de identidad.

## Comprobaciones locales del 26 de noviembre de 2026

- Migración 20261126000100_resource_access_policy aplicada a PostgreSQL local sin reescribir
  migraciones anteriores; también se aplicó la migración pendiente de publicación segura de tesis.
- En Edge local: página pública sin login, login CIF, retorno a perfil, sesión sin token en la
  respuesta al navegador, salida autorizada a Acervo y denegación con identidad sin scope.
- GET de logout no elimina sesión; POST ajeno responde 403; POST propio revoca la sesión local.
- Pruebas focalizadas cubren expiración, retorno interno, consumo único, autorización,
  coincidencia de sujeto y validación de destinos.
- Resultado final: 40 pruebas web y 2 pruebas de permisos API aprobadas; typecheck y build
  aprobados. Perfil comprobado a 320 y 1440 px, sin desborde, y respuesta de sesión no-store.

Son comprobaciones locales de desarrollo, no una certificación de seguridad ni evidencia de
despliegue institucional. El cierre productivo requiere IdP/claims y permisos aprobados, TLS,
secretos gestionados, inventario revisado y controles equivalentes en el repositorio externo.
