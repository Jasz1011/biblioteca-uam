# Entrega y continuidad del Hito 1

Última verificación: 20 de agosto de 2026.

Este documento es la fuente de continuidad del Hito 1. Describe el estado construido,
la evidencia de aceptación y el punto desde el que debe comenzar el siguiente trabajo.
No sustituye el prompt maestro ni convierte supuestos institucionales en requisitos
confirmados.

## Estado ejecutivo

El Hito 1 está implementado y validado técnicamente en local. Incluye portal público, API,
persistencia, autenticación OIDC local, backoffice editorial, auditoría, worker,
kiosco Flutter, migrador seguro, infraestructura reproducible, pruebas y documentación.

La dirección visual provisional original fue rechazada y reemplazada por el rediseño
“Biblioteca viva” el 20 de agosto de 2026. La nueva implementación conserva marca, textos y
activos públicos oficiales, pero todavía requiere validación visual final del responsable y
confirmación formal de Comunicación UAM. Consultar `docs/ux/DESIGN_SYSTEM.md`,
`docs/ux/REDESIGN_PROPOSAL.md` y `plans/` antes de modificar la interfaz pública.

La revisión vigente utiliza exclusivamente blanco, gris institucional y turquesas UAM en la
interfaz pública. No reintroducir franja o footer negros, amarillo decorativo, copy de campaña ni
fotografías forzadas con zoom/`cover`. La portada muestra originales de alta resolución con su
proporción conservada y replica los nombres de servicio observados en el sitio oficial.
La jerarquía vigente corresponde a la tercera iteración: búsqueda protagonista con atajo `/` y
ámbitos, accesos asimétricos, pestañas de servicio navegables por teclado y rail manual de bases.
No volver a aplanar estas áreas en cuadrículas de tarjetas idénticas.

El portal no está conectado a sistemas productivos de la UAM. Catálogo, tesis, revistas,
identidad, infraestructura, contenido final y marca oficial siguen sujetos a confirmación.
Los adaptadores `development` expresan “no configurado” y no inventan disponibilidad.

## Inventario construido

| Área          | Implementación                                                                           | Ubicación principal                                |
| ------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Portal        | Next.js App Router, renderizado público, estados de carga/error/404, SEO y accesibilidad | `apps/web`                                         |
| Backoffice    | Sesión OIDC, autorización editorial, CRUD y auditoría                                    | `apps/web/app/admin`, `apps/api/src/modules/admin` |
| API           | NestJS, OpenAPI, DTO estrictos, CORS, headers, rate limit, correlación y health checks   | `apps/api`                                         |
| Datos         | PostgreSQL, Prisma, migración inicial, seed sintético y búsqueda FTS/trigram en español  | `packages/database`                                |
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

## Arquitectura y fuentes de verdad

```text
Navegador
   |
Next.js web -- OIDC/PKCE -- IdP institucional futuro
   |                         Keycloak solo en desarrollo
NestJS API
   |-- PostgreSQL: contenido nuevo, auditoría y mapeos
   |-- Redis: sesiones y colas
   |-- worker / MinIO / Mailpit
   +-- puertos tipados: Koha / EPrints / OJS / directorio / analítica
```

Koha debe seguir siendo fuente de verdad de catálogo y circulación; EPrints, de los
documentos del repositorio; OJS, del proceso editorial. PostgreSQL conserva únicamente
los dominios nuevos y referencias necesarias. No existe lógica de préstamos,
devoluciones, multas ni circulación en este hito.

## Controles de seguridad ya presentes

- El contenido público no requiere autenticación.
- La web aplica Authorization Code + PKCE, `state`, `nonce` y cookie HttpOnly cifrada.
- Los tokens permanecen en Redis; el navegador recibe una referencia opaca de sesión.
- La API vuelve a verificar firma, issuer y audience del access token.
- Los roles se extraen del access token y los permisos se validan en la API.
- Las mutaciones administrativas comprueban origen y tienen un timeout de ocho segundos.
- Los DTO rechazan campos desconocidos y transformaciones inválidas.
- La configuración impide proveedores `development` con `APP_ENV=production`.
- Los logs redactan tokens, cookies, cabeceras de autorización, CIF y correo.
- El migrador no ejecuta sin `--execute --approved` y rechaza fuentes reales aún no
  contratadas.

Las brechas y el comportamiento exacto ante fallos están en `docs/ERROR_HANDLING.md`.

## Evidencia de aceptación

La última pasada local obtuvo:

| Comprobación    | Resultado                                                                 |
| --------------- | ------------------------------------------------------------------------- |
| Prettier        | Sin diferencias                                                           |
| ESLint          | 19 tareas del workspace aprobadas                                         |
| TypeScript      | 19 tareas aprobadas                                                       |
| Unitarias       | 11 pruebas aprobadas                                                      |
| Builds JS/TS    | 12 builds aprobados                                                       |
| Playwright      | 10 de 10 en Chromium desktop y Pixel 7                                    |
| Accesibilidad   | Axe sin violaciones en el recorrido público probado; skip link verificado |
| OIDC/backoffice | Login PKCE, rol, autorización y CRUD con limpieza aprobados               |
| Flutter         | `analyze`, 1 prueba y APK debug aprobados                                 |
| Infraestructura | 8 servicios de Compose levantados                                         |
| API             | `live=ok`; `ready=ready`; base y Redis en `ok`                            |
| HTTP            | Portal y Swagger respondieron 200                                         |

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
| Portal          | `http://localhost:3000`                     |
| API / Swagger   | `http://localhost:4000/api/docs`            |
| Liveness        | `http://localhost:4000/api/v1/health/live`  |
| Readiness       | `http://localhost:4000/api/v1/health/ready` |
| Keycloak        | `http://localhost:8080`                     |
| Mailpit         | `http://localhost:8025`                     |
| MinIO           | `http://localhost:9001`                     |
| PostgreSQL host | `localhost:55433`                           |

La cuenta `editor@biblioteca.local` y su clave documentada en
`docs/integrations/local-oidc.md` son datos ficticios exclusivos de desarrollo.

## Pendientes deliberados

1. IdP UAM: issuer, clientes, claims, audiencia, MFA, expiraciones y logout.
2. Contratos autorizados y ambientes para Koha, EPrints y OJS.
3. API de estudiantes, reglas del CIF y política para recepción.
4. Dominios, certificados, secretos, red, respaldos, monitoreo y despliegue de staging.
5. Confirmación formal de Comunicación UAM para los activos públicos seleccionados y el sistema
   visual implementado.
6. Validación editorial final de horarios, servicios, responsables, noticias y agenda; el horario
   visible corresponde a la pieza pública consultada el 20 de agosto de 2026.
7. Política de archivos, antivirus, retención, privacidad y respuesta a incidentes.
8. E2E en CI, observabilidad remota, alertas, reintentos y dead-letter queues.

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

La siguiente actividad razonable es preparar staging y sustituir un único proveedor de
desarrollo después de recibir su contrato real. No se debe empezar por recepción, OCR o
analítica de préstamos sin las aprobaciones indicadas.
