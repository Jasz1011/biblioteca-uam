# Manejo de errores y registro de incidentes

Este documento define cómo se representan, diagnostican, recuperan y documentan los
fallos. Incluye los incidentes encontrados durante el Hito 1 para no repetirlos.

## Principios

1. Fallar de forma cerrada ante identidad, permisos o configuración insegura.
2. Degradar de forma explícita ante una integración no disponible; nunca inventar datos.
3. Mantener el portal público utilizable cuando falle una función no esencial.
4. No reintentar mutaciones automáticamente. Reintentar solo operaciones idempotentes y
   con límite, backoff y observabilidad.
5. Propagar un `X-Correlation-Id` válido o generar uno nuevo.
6. Mostrar mensajes accionables sin exponer tokens, datos personales, stack traces ni
   detalles de infraestructura.
7. No borrar datos, volúmenes o cachés como primera acción de recuperación.

## Comportamiento implementado

| Caso                                  | Respuesta actual                                    | Recuperación esperada                                    |
| ------------------------------------- | --------------------------------------------------- | -------------------------------------------------------- |
| Variables inválidas                   | Zod detiene el arranque                             | Corregir entorno; no relajar el esquema                  |
| Proveedor de desarrollo en producción | Arranque rechazado                                  | Configurar adaptador real y contrato                     |
| Token ausente, inválido o expirado    | API 401                                             | Renovar la sesión; revisar issuer/audience si persiste   |
| Rol sin permiso                       | API 403                                             | Corregir asignación en IdP; no ocultar el problema en UI |
| DTO o campo desconocido               | API 400                                             | Corregir el cliente o contrato                           |
| Tipo/recurso inexistente              | API 404                                             | Verificar ruta e identificador                           |
| Versión editorial obsoleta            | API 409                                             | Recargar, comparar y volver a aplicar el cambio          |
| Fecha requerida ausente               | API 400                                             | Completar la fecha del evento                            |
| Redis de sesión falla                 | La web falla cerrada y trata la sesión como ausente | Restaurar Redis e iniciar sesión otra vez                |
| Dependencia de API caída              | `ready` falla; `live` puede continuar en `ok`       | Revisar base/Redis y no enrutar tráfico nuevo            |
| Proveedor no configurado              | `ProviderResult` con `not-configured`               | Mostrar estado pendiente; no sustituir datos             |
| Proveedor excede plazo                | Error normalizado previsto como `timeout`           | Reintento limitado solo en lectura segura                |
| Render de Next.js falla               | Límite global con acción “Intentar de nuevo”        | Reintentar y consultar logs por correlación              |
| Proxy administrativo excede 8 s       | La solicitud se aborta                              | Revisar API/red; falta normalizarla a 504                |
| Job BullMQ falla                      | Log estructurado con cola, job y mensaje            | Investigar antes de reencolar                            |
| Migración insegura                    | CLI se detiene con código de error                  | Corregir opciones/aprobación; no eludir el guard         |

Los errores de proveedor usan los códigos `timeout`, `unavailable`, `invalid-response` y
`not-configured`, junto con `retryable`, duración y origen cuando existe. Este contrato
debe conservarse al implementar adaptadores reales.

## Semántica HTTP

- `400`: entrada inválida o precondición funcional ausente.
- `401`: autenticación ausente o token no verificable.
- `403`: identidad válida sin permiso o mutación desde origen no permitido.
- `404`: ruta, tipo o entidad no encontrada.
- `409`: conflicto de versión optimista.
- `429`: límite de solicitudes excedido.
- `500`: defecto no clasificado; registrar correlación y corregir la causa.
- `502`: respuesta inválida de proveedor externo, por implementar con adaptadores reales.
- `503`: dependencia requerida no disponible, por normalizar donde aún aplique.
- `504`: timeout de proveedor/proxy, pendiente de normalización uniforme.

No devolver `200` con un error oculto. No convertir una caída externa en resultados
ficticios o vacíos indistinguibles de una búsqueda válida.

## Trazabilidad y datos sensibles

La API acepta únicamente correlaciones de 8 a 80 caracteres con letras, números,
punto, guion o guion bajo; de lo contrario genera un UUID. El valor se devuelve en
`X-Correlation-Id` y se registra en la auditoría editorial.

Pino redacta autorización, cookies, tokens, CIF y correo. Todo código nuevo debe añadir
al redactor cualquier dato sensible adicional. Los mensajes dirigidos al usuario no
deben incluir excepciones originales de proveedores.

## Procedimiento ante un fallo nuevo

1. Conservar el síntoma: hora, comando o ruta, status, correlación y logs mínimos.
2. Clasificar el fallo: entorno, build, datos, identidad, autorización, integración,
   interfaz, worker o infraestructura.
3. Confirmar el alcance con comprobaciones de solo lectura. No borrar ni reinstalar aún.
4. Reproducir con el caso más pequeño y consultar primero este registro.
5. Corregir la causa, no solo el síntoma; añadir una prueba de regresión cuando sea
   automatizable.
6. Ejecutar la matriz proporcional de `docs/RUNBOOK.md`.
7. Añadir una fila al registro con causa, solución y prevención; actualizar el handoff si
   cambia el estado del sistema.

Para un incidente productivo futuro: contener, preservar evidencia, comunicar al
propietario, recuperar desde procedimiento aprobado y realizar postmortem. No aplicar
comandos destructivos sin respaldo verificado y autorización.

## Registro de incidentes del Hito 1

### E01 — Colisión de PostgreSQL local

- Síntoma: el puerto `5432` ya estaba ocupado; `55432` también pertenecía a otro proyecto.
- Causa: instalaciones y contenedores preexistentes en la máquina.
- Solución: publicar PostgreSQL en `55433` y conservar `5432` dentro de Compose.
- Prevención: usar `POSTGRES_HOST_PORT`; comprobar el puerto antes de modificar Compose.

### E02 — Prisma generado incompatible con ESM

- Síntoma: la API compilaba, pero el contenedor fallaba al resolver imports generados.
- Causa: el cliente Prisma generado omitía la extensión requerida por ESM en runtime.
- Solución: configurar `importFileExtension = "js"` en el generador Prisma y regenerar.
- Prevención: probar siempre el artefacto compilado, no solo `tsc`.

### E03 — Dependencias pnpm ausentes en imágenes Docker

- Síntoma: el runner no resolvía paquetes del workspace pese a un build correcto.
- Causa: los enlaces de pnpm dependen del almacén y de la estructura raíz del monorepo.
- Solución: conservar la estructura del workspace y copiar `node_modules` raíz y los
  módulos de la aplicación desde la etapa builder.
- Prevención: construir y arrancar las tres imágenes en CI después de cambios al Dockerfile.

### E04 — Cookie OIDC demasiado grande

- Síntoma: el navegador rechazaba o truncaba la sesión al guardar tokens completos.
- Causa: access, ID y refresh tokens excedían el tamaño práctico de una cookie.
- Solución: guardar tokens en Redis con TTL y usar una referencia opaca cifrada HttpOnly.
- Prevención: no volver a serializar tokens o perfiles completos en cookies.

### E05 — Expiración inmediata de la sesión JWE

- Síntoma: una cookie recién creada no podía descifrarse como sesión vigente.
- Causa: JOSE interpreta un número como fecha Unix absoluta, no como segundos relativos.
- Solución: convertir TTL numérico a la cadena relativa `` `${seconds}s` ``.
- Prevención: conservar la prueba unitaria de expiración numérica.

### E06 — Editor autenticado sin rol efectivo

- Síntoma: el login completaba, pero la API respondía 403 al backoffice.
- Causa: la identidad se tomaba del ID token mientras los roles de realm estaban en el
  access token.
- Solución: validar el ID token para identidad y el access token para audience y roles.
- Prevención: probar claims reales del IdP y mantener separado el propósito de cada token.

### E07 — Redirecciones con hostname interno y CSRF inconsistente

- Síntoma: el flujo OIDC podía redirigir a un nombre de contenedor o rechazar el origen.
- Causa: se derivaba el origen público desde el request visto dentro de Docker.
- Solución: usar `NEXT_PUBLIC_SITE_URL` como origen canónico para redirects y CSRF.
- Prevención: distinguir siempre URL pública de URL interna entre contenedores.

### E08 — Cookie `Secure` ligada al entorno de compilación

- Síntoma: la web compilada como producción podía emitir una cookie `Secure` sobre HTTP
  local y perder la sesión.
- Causa: la política dependía de `NODE_ENV`, aunque el entorno funcional era desarrollo.
- Solución: basarla en `APP_ENV`; solo staging/production exigen `Secure`.
- Prevención: no usar `NODE_ENV` como sustituto del ambiente de despliegue.

### E09 — Wildcard obsoleto en NestJS 11

- Síntoma: `LegacyRouteConverter` advertía sobre el patrón `*` del middleware.
- Causa: cambio de sintaxis en el router de NestJS 11.
- Solución: usar `forRoutes("{*splat}")`.
- Prevención: revisar warnings después de actualizar frameworks y tratarlos antes del cierre.

### E10 — `pnpm` o caché de Corepack inaccesibles

- Síntoma: `pnpm` no aparecía en `PATH` o Corepack devolvía `EPERM` al leer su caché de
  usuario desde una sesión restringida.
- Causa: entorno de shell distinto o permisos fuera del workspace; no era una falla del
  lockfile.
- Solución: usar `corepack pnpm@11.22.0` en una sesión con acceso a Corepack. En CI,
  `pnpm/action-setup` instala exactamente 11.22.0.
- Prevención: no depender de que una sesión anterior haya modificado `PATH`; no borrar el
  lockfile ni reinstalar Node ante este síntoma.

### E11 — Docker Desktop inaccesible desde sesión restringida

- Síntoma: acceso denegado a `.docker/config.json` o `buildx/instances`.
- Causa: la herramienta de ejecución no tenía permiso sobre el perfil de Docker del usuario.
- Solución: ejecutar Docker con el permiso correspondiente al contexto existente.
- Prevención: no cambiar Dockerfiles, ownership o datos del proyecto por un error de acceso
  al cliente Docker.

### E12 — Nombre de contenedor hardcodeado

- Síntoma: una espera de salud agotó el tiempo aunque el API ya estaba atendiendo.
- Causa: se consultó `biblioteca-uam-api`; Compose había creado
  `biblioteca-uam-api-1`.
- Solución: consultar por servicio con `docker compose ps`, `docker compose logs api` o
  `docker compose ps -q api`.
- Prevención: nunca depender del nombre concreto generado por Compose.

### E13 — Navegador integrado no disponible

- Síntoma: el controlador visual no encontró una pestaña de navegador adjunta.
- Causa: el entorno no había expuesto una instancia controlable.
- Solución: registrar la limitación y ejecutar la suite Playwright propia del proyecto.
- Prevención: verificar la disponibilidad del navegador al inicio si se requieren capturas;
  Playwright sigue siendo la regresión automatizada.

### E14 — Enumeración recursiva lenta

- Síntoma: buscar todos los Markdown con `Get-ChildItem -Recurse` agotó el timeout.
- Causa: recorría también `node_modules`, `.next`, builds y resultados.
- Solución: usar `rg --files` cuando esté disponible o limitar PowerShell a raíces concretas.
- Prevención: excluir dependencias y artefactos antes de recorrer, no después.

### E15 — Variables reservadas de PowerShell

- Síntoma: asignar a `$home` produjo “Cannot overwrite variable HOME”.
- Causa: PowerShell no distingue mayúsculas y `$HOME` es una variable automática.
- Solución: usar nombres específicos como `$webResponse`.
- Prevención: no reutilizar `$HOME`, `$PID`, `$Error` u otras variables automáticas.

### E16 — Pipeline directo después de `foreach` en PowerShell

- Síntoma: `ParserError: An empty pipe element is not allowed` al intentar
  `foreach (...) { ... } | Format-Table`.
- Causa: esa construcción no se canaliza directamente en el contexto usado por la shell.
- Solución: asignar primero el resultado, por ejemplo
  `$rows = foreach (...) { ... }`, y luego ejecutar `$rows | Format-Table`.
- Prevención: separar la producción y el consumo de resultados en scripts de diagnóstico.

### E17 — Turbo no encuentra pnpm desde el wrapper raíz

- Síntoma: `pnpm verify` falla con `Unable to find package manager binary` o queda sin
  devolver salida, aunque los comandos de cada paquete funcionan.
- Causa: la shell no expuso `C:\biblioteca_UAM\.corepack` en `PATH`; Turbo intenta resolver
  el package manager declarado por el workspace y no encuentra el binario hijo.
- Solución: añadir la carpeta local de Corepack a `PATH` para esa sesión. Si el wrapper sigue
  retenido, validar directamente el alcance modificado con `pnpm --filter` y conservar sus
  resultados separados de lint, TypeScript, pruebas y build.
- Prevención: comprobar `pnpm --version` dentro de la misma shell antes de `pnpm verify`; no
  reinstalar dependencias ni cambiar el lockfile por este síntoma.

### E18 — Primer acceso OIDC se reinicia tras recrear la web

- Síntoma: los recorridos públicos pasan, pero las dos pruebas concurrentes de `/admin`
  reciben `net::ERR_CONNECTION_RESET` inmediatamente después de `docker compose up --build`.
- Causa: ventana transitoria de inicialización/redirección en el contenedor web recién
  recreado; web, Redis y Keycloak permanecen sanos y no hay excepción en logs.
- Solución: comprobar primero `200` en `/`, `307` en `/admin` y `307` desde
  `/api/auth/login` hacia Keycloak. Repetir E2E solo cuando esas tres respuestas sean estables.
- Prevención: incluir un prewarm de la ruta OIDC en la espera de salud de pruebas locales y no
  diagnosticar el reset inicial como un fallo de credenciales o del diseño.

### E19 — Roles y contraste regresan al enriquecer componentes

- Síntoma: Axe reportó `aria-allowed-role` en los enlaces del rail y contraste insuficiente en
  el número de la pestaña activa y los monogramas sobre turquesa suave.
- Causa: se asignó `role="listitem"` directamente a enlaces y se usó opacidad/color decorativo
  sin validar el color compuesto contra cada fondo.
- Solución: convertir el rail en una región navegable con nombre accesible, conservar la
  semántica nativa de los enlaces, usar opacidad completa en la pestaña activa y turquesa profundo
  en los monogramas.
- Prevención: ejecutar Axe en escritorio y móvil después de cualquier cambio visual; comprobar
  el color calculado, no solo el token de origen, y preferir HTML nativo a roles añadidos.

### E20 — La prueba del atajo se adelanta a la hidratación

- Síntoma: Playwright enviaba `/` inmediatamente después de `page.goto` y el campo no recibía
  foco, aunque el listener funcionaba después de hidratar React.
- Causa: `load` puede completarse antes de que el efecto cliente registre el listener global.
- Solución: hacer primero una interacción cliente verificable —cambiar el ámbito de búsqueda— y
  probar el atajo después.
- Prevención: las E2E de efectos cliente deben esperar una señal de hidratación o completar una
  interacción real; no resolver carreras agregando esperas temporales arbitrarias.

## Brechas conocidas antes de producción

- Normalizar timeouts del proxy y proveedores a 504 con cuerpo estable y correlación.
- Añadir filtro global de excepciones y formato uniforme para errores 5xx.
- Implementar circuit breaker y retry con jitter únicamente al existir adaptadores reales.
- Definir intentos, backoff y dead-letter queues para trabajos con efectos reales.
- Añadir E2E a CI con un IdP efímero y conservar trazas solo en fallo.
- Conectar métricas, tracing, alertas y un sistema autorizado de error tracking.
- Aprobar runbooks de respaldo, restauración, secretos y respuesta a incidentes.

Estas brechas no deben “resolverse” con proveedores ficticios o políticas inventadas.
