# Plataforma Digital de la Biblioteca UAM

Plataforma web integrada para centralizar el acceso a los servicios digitales seleccionados de la Biblioteca Pablo Antonio Cuadra de la Universidad Americana (UAM), Managua. La versión evaluable comprende el portal público, la API modular, PostgreSQL, búsqueda pública y autenticación OIDC.

## Estado

Hito 1 implementado y frontend vigente aprobado por el responsable del proyecto el 15 de octubre
de 2026. Los datos locales son fixtures editoriales identificados como desarrollo. Catálogo,
repositorio, revistas e identidad institucional están detrás de contratos sustituibles; no se
afirma una integración productiva con la UAM ni una validación formal de marca institucional.

El estado construido, la evidencia de aceptación y el punto exacto para continuar están
en [`docs/HITO_1_HANDOFF.md`](docs/HITO_1_HANDOFF.md). Consultarlo antes de rehacer o
reemplazar componentes del Hito 1.

## Alcance de la versión de predefensa

La fuente de verdad resumida para el código está en [`docs/THESIS_SCOPE.md`](docs/THESIS_SCOPE.md).

La versión presentada se ajusta a los objetivos, alcances y requisitos de los capítulos I y IV.
Incluye acceso centralizado, contenidos públicos, búsqueda, autenticación OIDC, validación y
control de permisos. No presenta como funciones terminadas la gestión editorial, el Centro de
Operaciones, las visitas, la actividad digital, los kioscos, OCR, Koha ni otras integraciones
institucionales no confirmadas. El código experimental de esas líneas permanece aislado para no
perder trabajo, pero sus rutas no forman parte de la versión evaluable.

## Requisitos

- Node.js 22 o 24.
- pnpm 11.22 mediante Corepack.
- Docker Desktop con Compose.
- Flutter estable y Android SDK solo para validar `apps/kiosk`.

## Inicio local

```powershell
Copy-Item .env.example .env
corepack pnpm install
docker compose up -d postgres redis keycloak minio mailpit
corepack pnpm db:generate
corepack pnpm db:migrate
corepack pnpm db:seed
corepack pnpm dev
```

Servicios principales:

- Portal: `http://localhost:3000`
- API y OpenAPI: `http://localhost:4000/api/docs`
- Keycloak: `http://localhost:8080`
- Mailpit: `http://localhost:8025`
- MinIO: `http://localhost:9001`

La cuenta ficticia del realm local se documenta en
`docs/integrations/local-oidc.md`. No debe existir en staging o producción.

## Verificación

```powershell
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
Push-Location apps/kiosk
flutter analyze
flutter test
flutter build apk --debug
Pop-Location
corepack pnpm e2e
```

Para levantar también las aplicaciones como contenedores:

```powershell
docker compose --profile app up --build
```

## Estructura

- `apps/web`: Next.js App Router, portal y backoffice.
- `apps/api`: API REST NestJS y OpenAPI.
- `apps/worker`: trabajos BullMQ.
- `apps/kiosk`: Flutter con capas UI, ViewModel, repositorio y servicio.
- `apps/migrator`: CLI idempotente con modo `dry-run`.
- `packages/database`: Prisma, migraciones y seeds.
- `packages/ui`: tokens y componentes accesibles.
- `packages/contracts`: contratos y cliente HTTP tipado.
- `packages/integrations`: puertos y adaptadores aislados.
- `docs`: arquitectura, decisiones, seguridad, descubrimiento y operación.

## Variables y limitaciones

`.env.example` describe todas las variables. Los valores marcados como desarrollo no son
válidos fuera del entorno local. Las APIs UAM, el IdP institucional, la infraestructura,
el manual de marca y el contenido aprobado siguen pendientes; ver `docs/OPEN_QUESTIONS.md`.
No hay lógica de préstamos, devoluciones, multas ni circulación.

## Documentación para continuar

- `docs/HITO_1_HANDOFF.md`: estado as-built, verificación, pendientes y puerta del Hito 2.
- `docs/ERROR_HANDLING.md`: manejo de fallos, incidentes resueltos y brechas conocidas.
- `docs/RUNBOOK.md`: arranque, preflight, diagnóstico y recuperación segura.
- `docs/CHANGELOG.md`: cambios funcionales y operativos por sesión.
- `docs/OPEN_QUESTIONS.md`: decisiones que requieren propietario institucional.
- `docs/ux/REDESIGN_PROPOSAL.md`: investigación y propuesta que originaron el rediseño.
- `docs/ux/DESIGN_SYSTEM.md`: paleta, tipografía, composición, componentes y autocrítica del
  sistema “Biblioteca viva”.
- `plans/`: auditoría y planes ejecutados para movimiento, interacción y accesibilidad.
- `docs/decisions`: decisiones arquitectónicas vigentes.

Ante un fallo, conservar la evidencia y consultar primero el registro de incidentes. No
borrar volúmenes, regenerar el proyecto ni sustituir una integración con datos ficticios
como acción de diagnóstico.
