# Entrega y continuidad del Hito 1

Última actualización: 15 de octubre de 2026.

Este documento es la fuente de continuidad del Hito 1. Describe el estado construido,
la evidencia de aceptación y el punto desde el que debe comenzar el siguiente trabajo.
No sustituye el prompt maestro ni convierte supuestos institucionales en requisitos
confirmados.

## Estado ejecutivo

El Hito 1 está implementado y validado técnicamente en local. Incluye portal público, API,
persistencia, autenticación OIDC local, backoffice editorial, auditoría, worker,
kiosco Flutter, migrador seguro, infraestructura reproducible, pruebas y documentación.

Sobre esa línea base, el working tree incorpora una extensión del backoffice como “Centro de
operaciones”: resumen, visitas físicas registradas, actividad digital observable y salud de
kioscos alimentados por PostgreSQL. La extensión usa únicamente seeds sintéticos explícitos. El
frontend público y administrativo vigente recibió aprobación del responsable del proyecto el 15
de octubre de 2026 y queda autorizado para publicación en el repositorio. La revisión funcional
autenticada en navegador deberá repetirse cuando el entorno integrado esté disponible.

La dirección visual provisional original fue rechazada y reemplazada por el rediseño
“Biblioteca viva” el 20 de agosto de 2026. La cuarta iteración recuperó la composición aprobada,
eliminó una variante posterior con nomenclatura ficticia y añadió identidad humana específica de
UAM mediante fotografías y piezas públicas oficiales. La portada recibió aprobación explícita y
fue promovida a `localhost:3000` el 21 de agosto de 2026. El conjunto de páginas interiores y la
interfaz administrativa vigente recibieron aprobación explícita del responsable el 15 de octubre
de 2026. Continúa pendiente la confirmación formal de Comunicación UAM. Consultar
`docs/ux/DESIGN_SYSTEM.md`, `docs/ux/REDESIGN_PROPOSAL.md` y `plans/` antes de modificar la
interfaz pública.

La revisión vigente utiliza exclusivamente blanco, gris institucional y turquesas UAM en la
interfaz pública. No reintroducir franja o footer negros, amarillo decorativo, copy de campaña ni
fotografías forzadas con zoom/`cover`. La portada muestra originales de alta resolución con su
proporción conservada y replica los nombres de servicio observados en el sitio oficial.
La jerarquía vigente corresponde a la cuarta iteración: búsqueda protagonista con atajo `/` y
ámbitos, accesos asimétricos, pestañas de servicio navegables por teclado y carrusel horizontal de
bases con autoplay pausables y tratamiento de marca uniforme.
No volver a aplanar estas áreas en cuadrículas de tarjetas idénticas.

`localhost:3000` es el build Docker estable; `localhost:3001` es el servidor Next de hot reload
sobre el working tree. No son dos implementaciones que deban mantenerse a mano. Los cambios de
React/CSS aparecen en `3001` al guardar; configuración de Next y builds de producción sí pueden
requerir un reinicio puntual. El servidor de revisión debe iniciarse desde `apps/web`; apuntar al
binario de Next desde la raíz no cambia automáticamente el directorio de la aplicación.

El portal no está conectado a sistemas productivos de la UAM. Catálogo, tesis, revistas,
identidad, infraestructura, contenido final y marca oficial siguen sujetos a confirmación.
Los adaptadores `development` expresan “no configurado” y no inventan disponibilidad.

El encabezado público conserva un acceso visible de “Iniciar sesión” en escritorio y móvil. En
local inicia Authorization Code + PKCE contra el realm ficticio de Keycloak; en la implementación
institucional deberá sustituirse la configuración por el IdP UAM para autorizar recursos en línea.
La plataforma no recibe ni almacena la contraseña institucional y nunca trata el CIF como clave.

## Inventario construido

| Área          | Implementación                                                                           | Ubicación principal                                |
| ------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Portal        | Next.js App Router, renderizado público, estados de carga/error/404, SEO y accesibilidad | `apps/web`                                         |
| Backoffice    | Sesión OIDC, centro operativo de lectura, CRUD editorial y auditoría                     | `apps/web/app/admin`, módulos `operations`/`admin` |
| API           | NestJS, OpenAPI, DTO estrictos, CORS, headers, rate limit, correlación y health checks   | `apps/api`                                         |
| Datos         | PostgreSQL, Prisma, migraciones, seeds sintéticos identificados y búsqueda FTS/trigram   | `packages/database`                                |
| Identidad     | Authorization Code + PKCE con Keycloak local y audiencia separada para la API            | `apps/web/lib/auth.ts`, `infra/keycloak`           |
| Integraciones | Puertos tipados y resultados de error explícitos                                         | `packages/integrations`                            |
| Asíncrono     | Colas BullMQ de indexación, sincronización y notificaciones                              | `apps/worker`                                      |
| Kiosco        | Base Flutter por capas UI, ViewModel, Repository y Service                               | `apps/kiosk`                                       |
| Migración     | CLI en `dry-run`, lotes, checkpoint y bloqueo de fuentes reales                          | `apps/migrator`                                    |
| Operación     | Compose, Dockerfiles, CI, ADRs, threat model y runbook                                   | `compose.yaml`, `.github`, `docs`                  |

## Recorridos disponibles

El portal expone inicio, biblioteca, servicios y detalle, recursos, catálogo, tesis y
detalle, revistas, noticias y detalle, eventos y detalle, preguntas frecuentes,
búsqueda, contacto, accesibilidad y privacidad. Catálogo, repositorio y revistas dirigen a
sus fuentes oficiales sin exponer detalles técnicos de integración a la persona usuaria.

El backoffice permite consultar y mutar páginas, noticias, eventos, recursos, servicios
y preguntas frecuentes según permisos. Cada mutación registra actor, acción, entidad y
correlación. Las actualizaciones requieren `version` y responden con conflicto si otra
sesión modificó el contenido.

La extensión operativa añade `/admin/visitas`, `/admin/actividad-digital`,
`/admin/solicitudes` y `/admin/dispositivos`. Sus lecturas llegan por
`/api/v1/admin/operations/*`, requieren `operations:read` en NestJS y declaran el origen de datos
como `development-seed`, `mixed` o `live`. Las estadísticas describen registros observables; no
afirman ocupación, duración ni uso confirmado dentro de un proveedor externo.

## Arquitectura y fuentes de verdad

```text
Navegador
   |
Next.js web -- OIDC/PKCE -- IdP institucional futuro
   |                         Keycloak solo en desarrollo
NestJS API
   |-- PostgreSQL: contenido, auditoría, visitas, accesos observables, kioscos y mapeos
   |-- Redis: sesiones y colas
   |-- worker / MinIO / Mailpit
   +-- puertos tipados: Koha / EPrints / OJS / directorio / analítica
```

Koha debe seguir siendo fuente de verdad de catálogo y circulación; EPrints, de los
documentos del repositorio; OJS, del proceso editorial. PostgreSQL conserva únicamente
los dominios nuevos y referencias necesarias. No existe lógica de préstamos,
devoluciones, multas ni circulación en este hito.

En particular, “Solicitudes” no contiene una réplica sintética de Koha: responde
`not-configured`, sin filas y con conteos nulos. Una futura consulta o decisión requerirá contrato,
autorización y confirmación del sistema fuente; no se materializará como motor de circulación
local. Consultar `docs/decisions/0008-operational-backoffice.md`.

## Controles de seguridad ya presentes

- El contenido público no requiere autenticación.
- La web aplica Authorization Code + PKCE, `state`, `nonce` y cookie HttpOnly cifrada.
- Los tokens permanecen en Redis; el navegador recibe una referencia opaca de sesión.
- La API vuelve a verificar firma, issuer y audience del access token.
- Los roles se extraen del access token y los permisos se validan en la API.
- El centro de operaciones exige `operations:read`; el rol `library_operator` existe únicamente
  como fixture del realm local hasta que UAM apruebe su matriz RBAC.
- Los eventos sintéticos no contienen CIF, correos, tokens, IP, consultas ni imágenes de carnet;
  todos llevan `isDevelopmentSeed=true` y se excluyen fuera de desarrollo o pruebas.
- Las mutaciones administrativas comprueban origen y tienen un timeout de ocho segundos.
- El BFF administrativo responde 502/504 con cuerpo estable y correlación sin exponer la excepción
  original.
- Los DTO rechazan campos desconocidos y transformaciones inválidas.
- La configuración impide proveedores `development` con `APP_ENV=production`.
- Los logs redactan tokens, cookies, cabeceras de autorización, CIF y correo.
- El migrador no ejecuta sin `--execute --approved` y rechaza fuentes reales aún no
  contratadas.

Las brechas y el comportamiento exacto ante fallos están en `docs/ERROR_HANDLING.md`.

## Evidencia de aceptación

La última pasada local obtuvo:

| Comprobación    | Resultado                                                                  |
| --------------- | -------------------------------------------------------------------------- |
| Prettier        | Sin diferencias                                                            |
| ESLint          | 19 tareas del workspace aprobadas                                          |
| TypeScript      | 19 tareas aprobadas                                                        |
| Unitarias       | 11 pruebas aprobadas                                                       |
| Builds JS/TS    | 12 builds aprobados                                                        |
| Playwright      | 18 de 18 en Chromium desktop y Pixel 7                                     |
| Accesibilidad   | Axe sin violaciones en las secciones representativas; skip link verificado |
| OIDC/backoffice | Login PKCE, rol, autorización y CRUD con limpieza aprobados                |
| Flutter         | `analyze`, 1 prueba y APK debug aprobados                                  |
| Infraestructura | 8 servicios de Compose levantados                                          |
| API             | `live=ok`; `ready=ready`; base y Redis en `ok`                             |
| HTTP            | Portal y Swagger respondieron 200                                          |

La ronda visual v4 volvió a aprobar Prettier, ESLint del portal, TypeScript, la prueba unitaria,
10/10 recorridos públicos E2E en Chrome escritorio/móvil, Axe completo sin violaciones, teclado,
autoplay/pausa y movimiento reducido. La autenticación/backoffice no se mutó ni se repitió durante
esta ronda; su evidencia histórica permanece en la tabla.

La extensión del rediseño a páginas internas aprobó además build de producción y 18/18 recorridos
públicos en 3001, incluida una auditoría Axe representativa en escritorio y móvil. La portada y el
acceso institucional se promovieron después a 3000 por aprobación explícita. El responsable aprobó
el frontend público y administrativo vigente el 15 de octubre de 2026; futuros cambios visuales
deben partir de esta línea base aceptada.

### Evidencia de la extensión operativa

| Comprobación                            | Evidencia de esta entrega                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `db:generate`, migración y seed         | Cliente Prisma generado; 2 migraciones al día; seed ejecutado y conteos 24/4/37/49 confirmados                                 |
| Readiness de PostgreSQL y Redis         | API `ready`; ambos checks en `ok`                                                                                              |
| ESLint y formato del alcance modificado | 19 tareas de lint y Prettier completo aprobados                                                                                |
| TypeScript de base, API, auth y web     | 19 tareas de typecheck aprobadas                                                                                               |
| Unitarias API/auth/web                  | 19 tareas del workspace aprobadas; suites focales API/auth/web verdes                                                          |
| Build de API y web                      | 12 tareas aprobadas; Next compiló 38 rutas y la imagen API fue reconstruida                                                    |
| Rutas operativas y autorización 401/403 | 401 real sin token; permiso `operations:read` y separación de roles cubiertos por pruebas unitarias; 403 autenticado pendiente |
| Aprobación visual del frontend          | Aprobado por el responsable el 15 de octubre de 2026; validación formal de marca UAM pendiente                                 |

La aprobación visual no sustituye una repetición futura del recorrido funcional autenticado ni la
validación institucional de marca.

Artefacto Flutter generado en
`apps/kiosk/build/app/outputs/flutter-apk/app-debug.apk`. Los resultados son evidencia
técnica local, no aprobación visual ni certificación productiva. Deben repetirse después
de cambios relevantes.

## Estado operativo al cerrar

Los servicios quedaron activos en la máquina de desarrollo después del rediseño. Esta
condición no debe asumirse en una sesión futura: confirmar siempre con
`docker compose --profile app ps`.

| Servicio        | Dirección local                             |
| --------------- | ------------------------------------------- |
| Portal estable  | `http://localhost:3000`                     |
| Revisión/HMR    | `http://localhost:3001`                     |
| API / Swagger   | `http://localhost:4000/api/docs`            |
| Liveness        | `http://localhost:4000/api/v1/health/live`  |
| Readiness       | `http://localhost:4000/api/v1/health/ready` |
| Keycloak        | `http://localhost:8080`                     |
| Mailpit         | `http://localhost:8025`                     |
| MinIO           | `http://localhost:9001`                     |
| PostgreSQL host | `localhost:55433`                           |

La cuenta `editor@biblioteca.local` y su clave documentada en
`docs/integrations/local-oidc.md` son datos ficticios exclusivos de desarrollo.
Una importación nueva del realm le asigna `content_editor` y `library_operator`; este último
concede `operations:read`. Los realms ya existentes deben comprobar esa asignación porque editar
el JSON no los reimporta. No trasladar esta combinación de roles a producción sin aprobación.

El contenido sembrado para desarrollo también es exclusivamente interno: se crea como `DRAFT` y
la API pública exige `isDevelopmentSeed: false`. Las rutas públicas visibles usan contenido
institucional verificable o explican que la consulta continúa en el sistema oficial. No publicar
un seed cambiando solamente su estado; primero debe sustituirse por contenido aprobado y retirarse
la marca de desarrollo.

El seed operativo sigue una barrera equivalente: crea 24 referencias ficticias, 4 kioscos, 37
visitas y 49 eventos digitales con `isDevelopmentSeed=true`. Se muestra solo en el backoffice
protegido y nunca representa personas o actividad real. La vista de solicitudes no se llena con
seeds porque sus estados pertenecen a Koha.

## Pendientes deliberados

1. IdP UAM: issuer, clientes, claims, audiencia, MFA, expiraciones y logout.
2. Contratos autorizados y ambientes para Koha, incluida la lectura de solicitudes y cualquier
   decisión que deba ejecutarse y confirmarse en el sistema fuente; EPrints y OJS.
3. Contrato de `StudentDirectoryProvider`, reglas del CIF, finalidad, atributos mínimos y política
   para recepción.
4. Dominios, certificados, secretos, red, respaldos, monitoreo y despliegue de staging.
5. Nueva iteración visual de las páginas públicas interiores; no registrar la promoción técnica
   actual como aprobación estética.
6. Confirmación formal de Comunicación UAM para los activos públicos seleccionados y el sistema
   visual implementado.
7. Validación editorial final de horarios, servicios, responsables, noticias y agenda; el horario
   visible corresponde a la pieza pública consultada el 20 de agosto de 2026.
8. Política de archivos, antivirus, retención de visitas/actividad digital, acceso nominal,
   privacidad y respuesta a incidentes.
9. E2E en CI, observabilidad remota, alertas, reintentos y dead-letter queues.

La tabla de propietarios e impacto está en `docs/OPEN_QUESTIONS.md`.

## Protocolo para continuar

Antes de implementar el Hito 2:

1. Leer el prompt maestro, este documento, `docs/OPEN_QUESTIONS.md`,
   `docs/ERROR_HANDLING.md` y los ADRs relacionados con el cambio.
2. Ejecutar el preflight de `docs/RUNBOOK.md`; no reconstruir el Hito 1 si la línea base
   está verde.
3. Elegir una dependencia institucional confirmada, identificar propietario y guardar
   evidencia del contrato o decisión.
4. Actualizar o crear un ADR antes de alterar una frontera, fuente de verdad o control de
   seguridad.
5. Implementar detrás del puerto existente, con timeout, error normalizado y prueba de
   contrato. No importar formatos externos en el dominio.
6. Actualizar este handoff, `docs/CHANGELOG.md`, el registro de errores y la evidencia de
   verificación al terminar.

La siguiente actividad inmediata es revisar visualmente y con teclado el centro de operaciones en
`localhost:3001`, sin promoverlo. Después de su aprobación, la siguiente actividad
institucional razonable es preparar staging y sustituir un único proveedor de desarrollo cuando
exista contrato real. No se debe empezar por OCR productivo, solicitudes Koha ni analítica de
préstamos sin las aprobaciones indicadas.
