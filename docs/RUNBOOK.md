# Runbook local

## Preflight

```powershell
node --version
corepack pnpm@11.22.0 --version
git status
docker compose --profile app config --services
docker compose --profile app ps
```

## Primer arranque

```powershell
Copy-Item .env.example .env
corepack pnpm@11.22.0 install --frozen-lockfile
docker compose up -d postgres redis keycloak
docker compose run --rm keycloak-fixture
$env:APP_ENV = "development"
corepack pnpm@11.22.0 db:generate
corepack pnpm@11.22.0 db:migrate
corepack pnpm@11.22.0 db:seed
corepack pnpm@11.22.0 dev
```

Los fixtures son borradores no publicables. PostgreSQL usa `localhost:55433`; Redis, `6379`;
Keycloak, `8080`; el portal, `3000`; y la API, `4000`.

El usuario OIDC local se aprovisiona desde `LOCAL_AUTH_CIF` y `LOCAL_AUTH_PASSWORD` en `.env`.
Estos valores no se documentan ni se versionan. Si Keycloak se recrea, repetí el comando
`keycloak-fixture` antes de probar el acceso.

Para revisar el inventario como personal local, configurar LOCAL_LIBRARY_USERNAME y
LOCAL_LIBRARY_PASSWORD en `.env` (cuenta distinta del estudiante y contraseña de al menos
16 caracteres), y ejecutar `corepack pnpm auth:library:setup`. Solo opera con Keycloak local
en desarrollo. Después iniciar una sesión nueva con esa cuenta; el estudiante no tiene
`theses:inventory:read`. No otorga permisos productivos ni de escritura.

## Verificación requerida

### Colección de muestra local

El usuario pidió 64 fichas ficticias con el mismo PDF de R2. Se habilitaron en los archivos locales,
no en .env.example. Requieren APP_ENV=development y THESIS_PREVIEW_ENABLED=true en web/API;
NODE_ENV=production siempre bloquea la muestra. THESIS_PREVIEW_DOCUMENT_KEY apunta al único
PDF en theses/preview/. No se insertan registros ficticios en PostgreSQL.
Para desactivar, poner THESIS_PREVIEW_ENABLED=false en .env y apps/web/.env.local y reiniciar
ambos procesos. No borrar buckets ni archivos como forma de desactivación.

```powershell
corepack pnpm@11.22.0 typecheck
corepack pnpm@11.22.0 build
```

## Comprobaciones rápidas

```powershell
Invoke-RestMethod http://localhost:4000/api/v1/health/live
Invoke-RestMethod http://localhost:4000/api/v1/health/ready
Invoke-WebRequest -UseBasicParsing http://localhost:3000
```

La búsqueda válida usa `/api/v1/search?q=tesis`. Consultas vacías o de un carácter deben responder 400. `/api/v1/access/session` exige token OIDC válido y scope `portal:access`.

## Fallos comunes

- Si PostgreSQL falla, comprobar `docker compose ps postgres` y el puerto `55433`.
- Si la sesión desaparece, comprobar Redis; no mover tokens al navegador.
- Si OIDC responde 401, revisar issuer/audience/firma/expiración.
- Si responde 403, revisar el scope autorizado; no agregar roles ad hoc.
- No borrar volúmenes ni editar migraciones aplicadas como acción de diagnóstico.

## Detención

```powershell
docker compose --profile app down
```

No usar `--volumes` salvo autorización explícita y respaldo verificado.
