# Plataforma Digital de la Biblioteca UAM

Plataforma web integrada para centralizar el acceso a los servicios digitales seleccionados de la
Biblioteca Pablo Antonio Cuadra de la Universidad Americana (UAM), Managua.

## Alcance definitivo

La fuente normativa es [`docs/THESIS_SCOPE.md`](docs/THESIS_SCOPE.md). La versión evaluable incluye:

- Portal público con el diseño aprobado.
- Páginas informativas, servicios, recursos, tesis, noticias, eventos y preguntas frecuentes.
- Búsqueda de contenido público mediante la API.
- Autenticación OIDC Authorization Code + PKCE.
- Validación de entradas, rate limiting y permisos comprobados por la API.

La cobertura y evidencia de cada requisito se registra en
[`docs/REQUIREMENTS_TRACEABILITY.md`](docs/REQUIREMENTS_TRACEABILITY.md); las comprobaciones mínimas
están definidas en [`docs/VALIDATION_PLAN.md`](docs/VALIDATION_PLAN.md).

No incluye gestión editorial, operaciones bibliotecarias, estadísticas administrativas, visitas,
circulación, dispositivos, OCR ni integraciones productivas con sistemas institucionales.

## Requisitos

- Node.js 22 o 24.
- pnpm 11.22 mediante Corepack.
- Docker Desktop con Compose para PostgreSQL, Redis y Keycloak local.

## Inicio local

```powershell
Copy-Item .env.example .env
corepack pnpm install --frozen-lockfile
docker compose up -d postgres redis keycloak
docker compose run --rm keycloak-fixture
$env:APP_ENV = "development"
corepack pnpm db:generate
corepack pnpm db:migrate
corepack pnpm db:seed
corepack pnpm dev
```

Servicios:

- Portal: `http://localhost:3000`
- API y OpenAPI: `http://localhost:4000/api/docs`
- Keycloak local: `http://localhost:8080`

Los fixtures son `DRAFT`, llevan `isDevelopmentSeed=true` y la API pública siempre los excluye.

## Verificación

```powershell
corepack pnpm typecheck
corepack pnpm build
```

## Estructura

- `apps/web`: portal público y flujo OIDC en Next.js.
- `apps/api`: contenido público, búsqueda, acceso protegido y health checks en NestJS.
- `packages/database`: Prisma, migraciones y fixtures no publicables.
- `packages/auth`: permisos explícitos obtenidos del token OIDC.
- `packages/contracts`: cliente y contratos HTTP compartidos.
- `packages/ui`: componentes del diseño público aprobado.
- `docs`: alcance, arquitectura, operación, seguridad y continuidad.

## Dependencias institucionales

El IdP UAM, los contratos y credenciales de proveedores, el contenido institucional definitivo,
los dominios y la validación formal de marca siguen pendientes. Los enlaces públicos verificados
continúan abriéndose como fuentes externas; no se presentan como integraciones API.
