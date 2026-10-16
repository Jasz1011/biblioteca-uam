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

| Caso                                     | Respuesta actual                                    | Recuperación esperada                                    |
| ---------------------------------------- | --------------------------------------------------- | -------------------------------------------------------- |
| Variables inválidas                      | Zod detiene el arranque                             | Corregir entorno; no relajar el esquema                  |
| Proveedor de desarrollo en producción    | Arranque rechazado                                  | Configurar adaptador real y contrato                     |
| Token ausente, inválido o expirado       | API 401                                             | Renovar la sesión; revisar issuer/audience si persiste   |
| Rol sin permiso                          | API 403                                             | Corregir asignación en IdP; no ocultar el problema en UI |
| DTO o campo desconocido                  | API 400                                             | Corregir el cliente o contrato                           |
| Tipo/recurso inexistente                 | API 404                                             | Verificar ruta e identificador                           |
| Versión editorial obsoleta               | API 409                                             | Recargar, comparar y volver a aplicar el cambio          |
| Fecha requerida ausente                  | API 400                                             | Completar la fecha del evento                            |
| Redis de sesión falla                    | La web falla cerrada y trata la sesión como ausente | Restaurar Redis e iniciar sesión otra vez                |
| Dependencia de API caída                 | `ready` falla; `live` puede continuar en `ok`       | Revisar base/Redis y no enrutar tráfico nuevo            |
| Proveedor no configurado                 | `ProviderResult` con `not-configured`               | Mostrar estado pendiente; no sustituir datos             |
| Proveedor excede plazo                   | Error normalizado previsto como `timeout`           | Reintento limitado solo en lectura segura                |
| Render de Next.js falla                  | Límite global con acción “Intentar de nuevo”        | Reintentar y consultar logs por correlación              |
| BFF administrativo no conecta/excede 8 s | JSON estable 502/504 con correlación                | Revisar API/red mediante `X-Correlation-Id`              |
| Job BullMQ falla                         | Log estructurado con cola, job y mensaje            | Investigar antes de reencolar                            |
| Migración insegura                       | CLI se detiene con código de error                  | Corregir opciones/aprobación; no eludir el guard         |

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
- `502`: el BFF administrativo no puede alcanzar la API; también corresponde a una respuesta
  inválida de un futuro proveedor externo.
- `503`: dependencia requerida no disponible, por normalizar donde aún aplique.
- `504`: timeout del BFF administrativo; los futuros adaptadores deben conservar la misma
  semántica estable.

No devolver `200` con un error oculto. No convertir una caída externa en resultados
ficticios o vacíos indistinguibles de una búsqueda válida.

## Trazabilidad y datos sensibles

La API acepta únicamente correlaciones de 8 a 80 caracteres con letras, números,
punto, guion o guion bajo; de lo contrario genera un UUID. El valor se devuelve en
`X-Correlation-Id` y se registra en la auditoría editorial.

El BFF administrativo aplica la misma validación, propaga la correlación hacia NestJS y la devuelve
en éxitos y fallos. Una API inalcanzable responde 502 y el timeout de ocho segundos responde 504;
ambos cuerpos incluyen `correlationId`. Esta normalización está resuelta en el BFF, aunque los
adaptadores institucionales futuros todavía deberán implementar su propio mapeo de proveedor.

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

### E21 — Texto auxiliar del carrusel no cumple contraste

- Síntoma: Axe reporta una relación de 3.36:1 en el contador y los nombres inactivos del índice
  sobre el fondo turquesa profundo.
- Causa: blanco con opacidad de `0.62` produce un color compuesto demasiado tenue para texto
  pequeño, aunque el token de origen sea blanco.
- Solución: usar blanco sólido en todo texto funcional; reservar la transparencia para líneas y
  barras decorativas que no comunican información por sí solas.
- Prevención: validar el color calculado en escritorio y móvil; no usar opacidad para diferenciar
  estados de texto pequeño sobre fondos de marca.

### E22 — El índice activo salta una tarjeta en escritorio

- Síntoma: al pulsar “siguiente” desde el estado inicial, el nombre activo puede pasar de vLex a
  eLibro en vez de DIGITALIA, mientras móvil funciona correctamente.
- Causa: seleccionar la tarjeta cuyo centro queda más próximo al centro del viewport durante cada
  evento de un scroll suave puede adelantar el estado mientras la animación todavía atraviesa otra
  tarjeta; los extremos tampoco pueden centrarse fuera del rango desplazable.
- Solución: calcular para cada tarjeta un destino centrado, limitarlo entre `0` y `maxScroll` y usar
  una animación breve controlada por `requestAnimationFrame`. Una orden nueva cancela la anterior,
  los eventos de scroll no reescriben el índice durante la transición y puntero/rueda devuelven el
  control al gesto manual. Así los extremos tienen posiciones únicas y las tarjetas intermedias
  quedan centradas.
- Prevención: probar estado inicial, doble orden rápida, siguiente, selección directa y Fin tanto en
  escritorio como en móvil; usar una única función de destino para puntero, teclado y gesto táctil.

### E23 — La prueba visual rápida no puede reutilizar Playwright

- Síntoma: la sesión restringida devuelve `EPERM` al reemplazar `.last-run.json` o informa que el
  ejecutable de Chromium no existe en el perfil de usuario, aunque la matriz completa haya corrido
  antes en el contexto autorizado.
- Causa: resultados previos bloqueados y navegador almacenado fuera del workspace visible para la
  sesión rápida; no es un fallo del carrusel ni del paquete web.
- Solución: usar una carpeta `--output` nueva para preservar las trazas existentes. Si Chromium
  continúa sin estar disponible, declarar `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` con un Chrome ya
  instalado. Si el workspace no permite crear la carpeta de resultados, usar un target nuevo y
  validado dentro del directorio temporal permitido; no borrar ni sobrescribir resultados previos.
- Prevención: usar `PLAYWRIGHT_BASE_URL` con hot reload, no borrar resultados bloqueados ni instalar
  navegadores duplicados durante cada cambio visual.

### E24 — Un archivo grande queda contaminado con texto de truncamiento

- Síntoma: PostCSS responde `Unknown word` y el archivo contiene texto literal como
  `… tokens truncated …` en medio de una regla válida.
- Causa: se utilizó la salida visible y recortada de `git show` o una lectura extensa como fuente
  para reescribir el archivo. La herramienta limitó el resultado antes de que el parche lo usara.
- Solución: recuperar o reconstruir el bloque en fragmentos acotados, aplicar cambios con
  `apply_patch`, ejecutar Prettier y verificar que no existan marcadores de truncamiento antes de
  volver a cargar la página.
- Prevención: nunca escribir un archivo grande a partir de una salida posiblemente truncada. Leer
  por rangos pequeños, validar sus límites y comparar sintaxis/diff después de cada reconstrucción.

### E25 — Next muestra errores de `eval()` solo en desarrollo

- Síntoma: la portada funciona, pero el indicador de Next muestra `eval() is not supported in this
environment` y React no puede reconstruir callstacks de desarrollo.
- Causa: la CSP compartida bloqueaba `unsafe-eval` también bajo `next dev`, aunque React lo requiere
  para ciertas herramientas de depuración; no era una ejecución de la aplicación en producción.
- Solución: añadir `unsafe-eval` a `script-src` únicamente cuando `NODE_ENV` no sea `production`.
  Conservar la política de producción sin esa fuente.
- Prevención: probar los headers efectivos tanto en desarrollo como en build; nunca relajar la CSP
  productiva para silenciar un aviso exclusivo del entorno de desarrollo.

### E26 — Sección y carrusel tienen el mismo nombre accesible

- Síntoma: Axe reporta `landmark-unique` y Playwright resuelve dos regiones al buscar “Bases de
  datos por suscripción”.
- Causa: la `section` obtiene ese nombre desde su `h2` y el carrusel interior repetía exactamente el
  mismo `aria-label`.
- Solución: conservar el nombre institucional de la sección y nombrar el control interno “Carrusel
  de bases de datos por suscripción”.
- Prevención: ejecutar Axe sin limitarlo solo a tags WCAG —las reglas de buenas prácticas también
  detectan ambigüedad semántica— y exigir localizadores estrictos en E2E.

### E27 — Next bloquea `.next/trace` al alternar dev y build

- Síntoma: `next build` o el reinicio de `next dev` termina con `EPERM` al abrir `.next/trace` o
  `.next/trace-build`, aunque la compilación de código todavía no haya comenzado.
- Causa: otro proceso padre/hijo de Next conserva handles sobre la salida compartida; en sesiones
  restringidas, un proceso hijo también puede carecer de permiso para crear una salida nueva.
- Solución: configurar `NEXT_DIST_DIR` con destinos distintos y validados, por ejemplo
  `.next/dev-v4` para HMR y `.next/build-v4` para producción. Ejecutar la compilación final una sola
  vez en el contexto autorizado si el sandbox impide escribir artefactos generados.
- Prevención: no ejecutar dev y build sobre el mismo `distDir`, no borrar `.next` mientras haya un
  proceso vivo y comprobar HTTP después de cualquier reinicio. Los artefactos permanecen ignorados
  por Git.

### E28 — La búsqueda E2E cae al ejecutar diez workers contra HMR

- Síntoma: la prueba espera “No encontramos resultados”, pero la interfaz muestra correctamente
  “No pudimos cargar esta información”; la misma URL responde 200 al repetirla fuera de la ráfaga.
- Causa: diez workers locales compilan y solicitan rutas dinámicas simultáneamente contra `next
dev`, provocando una caída transitoria del fetch al API. No es válido disfrazarla como resultado
  vacío.
- Solución: limitar Playwright local a cuatro workers y conservar el estado de error explícito. CI
  mantiene sus retries y concurrencia administrada; la aceptación final puede ejecutarse contra el
  build de producción cuando esté servido.
- Prevención: no aumentar paralelismo local por encima de la capacidad del servidor HMR; distinguir
  siempre “sin resultados” de “proveedor no disponible”.

### E29 — Seeds de desarrollo aparecen como contenido institucional

- Síntoma: noticias, eventos, tesis, preguntas frecuentes y servicios ficticios se muestran en
  rutas públicas y pueden recibir metadata indexable, aunque cada registro contiene
  `isDevelopmentSeed: true`.
- Causa: el seed combinaba `status: "PUBLISHED"` con la marca de desarrollo y el controlador
  público filtraba únicamente por estado. La interfaz ocultaba algunas advertencias, por lo que el
  contenido demostrativo podía parecer real.
- Solución: crear los seeds como `DRAFT`, excluir siempre `isDevelopmentSeed: true` en todas las
  consultas públicas y hacer que las páginas visibles utilicen contenido institucional verificado
  o gateways honestos hacia los sistemas oficiales. Los slugs demostrativos no deben resolver una
  página pública.
- Prevención: tratar `isDevelopmentSeed` como una barrera de publicación independiente del estado,
  probar que la API nunca devuelve esos registros y evitar que metadata, sitemap o búsqueda local
  enlacen datos sintéticos.

### E30 — La página carga, pero los controles no responden en `127.0.0.1`

- Síntoma: el HTML y el CSS responden 200, pero pestañas, buscador y carrusel no cambian de estado.
  La consola del navegador muestra 403 para varios `/_next/static/chunks/*` y el WebSocket de HMR
  no logra conectarse.
- Causa: Next valida el origen de los recursos durante desarrollo. El servidor se abrió como
  `localhost`, mientras Playwright solicitó la interfaz desde `127.0.0.1`; sin una autorización
  explícita, los módulos de cliente quedaron bloqueados y React no pudo hidratar la página.
- Solución: declarar `allowedDevOrigins: ["127.0.0.1", "localhost"]` en `next.config.ts` y repetir
  la prueba con el mismo origen desde el que se navega. No desactivar CSP ni convertir el fallo en
  una espera más larga.
- Prevención: probar al menos una interacción de cliente, revisar errores de consola y comprobar
  un chunk con encabezado `Origin` antes de diagnosticar el problema como estado de React o
  temporización de E2E.

### E31 — Axe inspecciona el esqueleto de carga antes del contenido final

- Síntoma: la auditoría móvil informa que falta un `h1` y que `aria-label` está prohibido en
  `.ui-skeleton`, aunque la ruta final sí contiene un encabezado principal.
- Causa: una navegación cliente aún mostraba el estado de carga cuando comenzó Axe; además, el
  esqueleto tenía nombre accesible pero ningún rol que lo admitiera.
- Solución: declarar el esqueleto como `role="status"` y esperar un `h1` visible antes de auditar
  la página terminada. La auditoría del estado de carga sigue siendo válida de forma separada.
- Prevención: dar semántica completa a todos los estados transitorios y sincronizar pruebas de
  página con una señal de contenido real, no solo con la resolución de `page.goto`.

### E32 — Next no encuentra `app/` al iniciar 3001 desde la raíz del monorepo

- Síntoma: `next dev -p 3001` muestra primero `Ready` y después termina con `Couldn't find any
pages or app directory`, aunque `apps/web/app` sí existe.
- Causa: invocar `apps/web/node_modules/.bin/next.CMD` no cambia el directorio de trabajo. Next
  siguió tomando la raíz del monorepo como raíz de la aplicación.
- Solución: entrar primero a `apps/web` —preferiblemente con `Push-Location apps/web`—, definir
  allí `NEXT_DIST_DIR=.next/dev-v4` y ejecutar `./node_modules/.bin/next.CMD dev -p 3001`.
- Prevención: todo comando operativo debe declarar tanto el ejecutable como el directorio desde el
  que se ejecuta; probar las instrucciones desde la ubicación que el documento indica al usuario.

### E33 — Docker transfiere 1.7 GB para construir solamente la web

- Síntoma: `docker compose build web` permanece más de un minuto en `load build context` y envía
  aproximadamente 1.7 GB aunque el código fuente es mucho menor.
- Causa: `.dockerignore` excluía `.next`, `node_modules` y reportes solo en el nivel raíz o en rutas
  puntuales; las salidas anidadas de las aplicaciones podían entrar al contexto.
- Solución: añadir patrones recursivos para `**/.next`, `**/node_modules`, `**/.turbo`, `**/dist`,
  `**/coverage`, `**/playwright-report` y `**/test-results`.
- Prevención: observar el tamaño de `load build context` en cada cambio de Docker y mantener fuera
  del contexto cualquier artefacto reproducible; no borrar esas carpetas para reducir el envío.

### E34 — La comprobación del login imprime la cookie OIDC temporal

- Síntoma: verificar la redirección con `curl -I` muestra `Set-Cookie` completo en la terminal o en
  una traza, aunque solo se necesitaban el estado HTTP y el destino.
- Causa: la ruta de login crea correctamente estado y nonce antes del 307; volcar todas las
  cabeceras expone ese material efímero sin aportar evidencia adicional.
- Solución: usar `curl.exe -sS -o NUL -w "%{http_code}" --max-redirs 0` y no conservar un cookie
  jar durante la comprobación.
- Prevención: seleccionar de antemano los campos mínimos de diagnóstico y nunca imprimir cookies,
  tokens, `Authorization` ni parámetros sensibles completos, incluso en entornos locales.

### E35 — Prisma no puede reemplazar el cliente generado en una sesión restringida

- Síntoma: `prisma generate` termina con `EPERM` al intentar eliminar o reemplazar
  `packages/database/src/generated/prisma/enums.ts` —u otro archivo vecino— en Windows.
- Causa: la sesión restringida no tenía autorización para la operación de reemplazo dentro del
  workspace. No era un handle retenido por la API ni corrupción del esquema o del cliente.
- Solución: repetir exactamente `db:generate` en el contexto autorizado para escribir el
  workspace; la generación completó sin borrar `generated`, detener servicios ni reinstalar
  dependencias.
- Prevención: distinguir un `EPERM` del sandbox de un bloqueo real antes de cerrar procesos. No
  eliminar el cliente generado ni ampliar permisos de forma permanente; solicitar solo la
  ejecución autorizada del comando de generación y volver a la matriz normal.

## Brechas conocidas antes de producción

- Añadir filtro global de excepciones y formato uniforme para errores 5xx.
- Extender el contrato 502/504 y la correlación ya resueltos en el BFF a cada adaptador
  institucional cuando existan respuestas y timeouts reales.
- Implementar circuit breaker y retry con jitter únicamente al existir adaptadores reales.
- Definir intentos, backoff y dead-letter queues para trabajos con efectos reales.
- Añadir E2E a CI con un IdP efímero y conservar trazas solo en fallo.
- Conectar métricas, tracing, alertas y un sistema autorizado de error tracking.
- Aprobar runbooks de respaldo, restauración, secretos y respuesta a incidentes.

Estas brechas no deben “resolverse” con proveedores ficticios o políticas inventadas.
