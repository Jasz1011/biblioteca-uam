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
$env:APP_ENV = "development"
corepack pnpm@11.22.0 db:generate
corepack pnpm@11.22.0 db:migrate
corepack pnpm@11.22.0 db:seed
corepack pnpm@11.22.0 dev
```

Los fixtures son borradores no publicables. PostgreSQL usa `localhost:55433`; Redis, `6379`;
Keycloak, `8080`; el portal, `3000`; y la API, `4000`.

## Verificación requerida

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

La búsqueda válida usa `/api/v1/search?q=tesis`. Consultas vacías o de un carácter deben responder
400. `/api/v1/access/session` exige token OIDC válido y scope `portal:access`.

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
