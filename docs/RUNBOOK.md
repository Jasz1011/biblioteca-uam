# Runbook local

## Reglas operativas

- Confirmar el estado; no asumir que una sesión anterior dejó procesos activos.
- Operar por nombre de servicio (`api`, `web`, `postgres`), no por nombre generado de
  contenedor.
- No eliminar volúmenes, lockfiles, migraciones o cachés como primera respuesta a un fallo.
- Los valores de `.env.example` y el realm importado son exclusivamente locales.
- Consultar `ERROR_HANDLING.md` antes de repetir el diagnóstico de un incidente conocido.

## Preflight de una sesión existente

```powershell
node --version
corepack pnpm@11.22.0 --version
docker compose --profile app config --services
docker compose --profile app ps
```

Versiones esperadas: Node 22 o 24 y pnpm 11.22.0. Si `pnpm` no está en `PATH`, usar
`corepack pnpm@11.22.0`; no depende de modificaciones previas de la shell.

Si los servicios ya están activos, comprobar antes de reconstruir:

```powershell
Invoke-RestMethod http://localhost:4000/api/v1/health/live
Invoke-RestMethod http://localhost:4000/api/v1/health/ready
Invoke-WebRequest -UseBasicParsing http://localhost:3000
Invoke-WebRequest -UseBasicParsing http://localhost:4000/api/docs
```

La línea base es válida cuando `live.status=ok`, `ready.status=ready`, los checks de base
y Redis están en `ok`, y portal/Swagger responden HTTP 200.

## Primer arranque híbrido

Usar dependencias en contenedores y aplicaciones desde el workspace:

```powershell
Copy-Item .env.example .env
corepack pnpm@11.22.0 install --frozen-lockfile
docker compose up -d postgres redis keycloak minio mailpit
corepack pnpm@11.22.0 db:generate
corepack pnpm@11.22.0 db:migrate
corepack pnpm@11.22.0 db:seed
corepack pnpm@11.22.0 dev
```

PostgreSQL se publica en `localhost:55433` para evitar colisiones; dentro de Compose usa
`5432`. La aplicación local debe usar el `DATABASE_URL` de `.env` con `55433`.

## Arranque completamente contenerizado

```powershell
Copy-Item .env.example .env
docker compose --profile app up --build -d
docker compose --profile app ps
```

Las aplicaciones dentro de Compose usan `postgres:5432`, `redis:6379`, `api:4000` y
`keycloak:8080`. Las redirecciones del navegador conservan las URLs públicas de
`localhost` mediante `NEXT_PUBLIC_SITE_URL` y `OIDC_ISSUER`.

Si la base está vacía, ejecutar generación, migración y seed desde el workspace antes de
usar el portal. `db:migrate` es idempotente para migraciones ya aplicadas; el seed contiene
solo fixtures de desarrollo identificados.

## Direcciones locales

| Servicio      | Dirección                        |
| ------------- | -------------------------------- |
| Portal        | `http://localhost:3000`          |
| API / OpenAPI | `http://localhost:4000/api/docs` |
| Keycloak      | `http://localhost:8080`          |
| Mailpit       | `http://localhost:8025`          |
| MinIO         | `http://localhost:9001`          |
| PostgreSQL    | `localhost:55433`                |

## Matriz de verificación

Para cambios TypeScript/JavaScript o transversales:

```powershell
corepack pnpm@11.22.0 format:check
corepack pnpm@11.22.0 verify
```

Para autenticación, API, navegación o interfaz pública, con servicios activos:

```powershell
corepack pnpm@11.22.0 e2e
```

Para kiosco:

```powershell
Push-Location apps/kiosk
flutter analyze
flutter test
flutter build apk --debug
Pop-Location
```

Para Dockerfiles, dependencias o configuración de runtime:

```powershell
docker compose --profile app build api web worker
docker compose --profile app up -d api web worker
docker compose --profile app ps
docker compose --profile app logs --tail 100 api web worker
```

Después de cambios de datos, ejecutar `db:generate`, `db:migrate`, `db:seed` y una consulta
de readiness. En staging/producción, usar `migrate deploy` únicamente con respaldo
verificado, plan de reversión y ventana aprobada.

## Diagnóstico por síntoma

### `ready` falla en PostgreSQL

```powershell
docker compose ps postgres
docker compose logs --tail 100 postgres
```

Confirmar que el host usa `55433` y los contenedores `5432`. No cambiar el puerto sin
comprobar antes una colisión. Revisar `DATABASE_URL` sin imprimir credenciales reales.

### `ready` falla en Redis o la sesión desaparece

```powershell
docker compose ps redis
docker compose logs --tail 100 redis
```

La sesión falla cerrada si Redis no responde. Restaurar Redis y volver a iniciar sesión;
no mover tokens a cookies para sortear la dependencia.

### El login vuelve al inicio, responde 401 o 403

1. Confirmar Keycloak healthy y que el issuer público responde en `localhost:8080`.
2. Verificar coincidencia exacta de issuer, client ID, redirect URI y audience.
3. Para 401, renovar la sesión y revisar firma/issuer/audience.
4. Para 403, comprobar roles en `realm_access` del access token y el permiso requerido.
5. Confirmar `NEXT_PUBLIC_SITE_URL=http://localhost:3000` y `APP_ENV=development` local.

No registrar ni pegar tokens completos en tickets o logs.

### API o web no arranca en Docker

```powershell
docker compose --profile app ps
docker compose --profile app logs --tail 150 api
docker compose --profile app logs --tail 150 web
```

No usar un nombre hardcodeado como `biblioteca-uam-api-1`. Si se necesita el identificador:

```powershell
docker compose --profile app ps -q api
```

Si el fallo apareció tras cambiar dependencias, reconstruir únicamente el servicio
afectado. Los errores ESM de Prisma y enlaces pnpm ya están documentados como E02/E03.

### Proveedor institucional degradado

Consultar `/api/v1/integrations/status` y el código normalizado. `not-configured` no es un
resultado vacío: debe mostrarse como integración pendiente. Reintentar solo lecturas
marcadas `retryable`; no habilitar adaptadores ficticios en producción.

### Build o herramientas no disponibles

- `pnpm` ausente: usar `corepack pnpm@11.22.0`.
- `rg` ausente: limitar `Get-ChildItem` a raíces concretas y excluir artefactos.
- Docker devuelve acceso denegado a `.docker`: resolver permiso del contexto de Docker;
  no modificar el proyecto.
- En PowerShell, no asignar `$HOME` ni otras variables automáticas.

## Logs y correlación

```powershell
docker compose --profile app logs --since 10m api web worker
```

Usar el `X-Correlation-Id` de la respuesta para vincular API y auditoría. Compartir solo
el fragmento mínimo y verificar que no contenga secretos o datos personales. Los logs
deben seguir siendo JSON y conservar la redacción centralizada.

## Detención segura

Detener aplicaciones y dependencias sin borrar volúmenes:

```powershell
docker compose --profile app down
```

No añadir `--volumes` salvo solicitud explícita, confirmación de que son datos locales
desechables y revisión de los targets. Un fallo de migración o autenticación no justifica
eliminar datos.

## Escalamiento

Detener el trabajo y solicitar decisión institucional cuando la solución requiera nuevas
credenciales, contratos, datos personales, cambios de fuente de verdad, retención,
infraestructura productiva o relajación de un control de seguridad. Registrar la cuestión
en `OPEN_QUESTIONS.md` y el cambio autorizado en `CHANGELOG.md`.
