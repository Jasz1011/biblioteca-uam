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
$env:APP_ENV = "development"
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

## Migración y seed del centro de operaciones

La carga local de esta extensión exige declarar explícitamente desarrollo. No ejecutar el seed
operativo con `APP_ENV` ausente ni reutilizarlo para staging o producción:

```powershell
$env:APP_ENV = "development"
corepack pnpm@11.22.0 db:generate
corepack pnpm@11.22.0 db:migrate
corepack pnpm@11.22.0 db:seed
Invoke-RestMethod http://localhost:4000/api/v1/health/ready
```

La migración crea referencias institucionales minimizadas, kioscos, visitas y eventos digitales.
El seed es idempotente y vuelve a distribuir la actividad sintética dentro del día actual de
Managua: 24 referencias ficticias, 4 kioscos, 37 visitas y 49 eventos digitales. Todos llevan
`isDevelopmentSeed=true`; no contienen CIF, correo, contraseña, token, IP, consulta ni imagen de
carnet. Nunca usar estos conteos como evidencia institucional.

Si `prisma generate` devuelve `EPERM` al reemplazar un archivo bajo
`packages/database/src/generated/prisma`, consultar E35. No borrar el cliente generado ni detener
servicios por suposición: repetir la generación en una sesión autorizada para escribir el
workspace.

## Acceso local al backoffice operativo

Los endpoints `/api/v1/admin/operations/*` requieren `operations:read` en la API. El realm local
declara el rol ficticio `library_operator` y una importación nueva lo asigna a
`editor@biblioteca.local` junto con `content_editor`. Un realm que ya existía antes del cambio no
se actualiza al modificar `realm-export.json`: comprobar la asignación del rol cuando el API
responda 403; no relajar el guard ni concederlo fuera de desarrollo.

Las vistas de revisión son `/admin`, `/admin/visitas`, `/admin/actividad-digital`,
`/admin/solicitudes` y `/admin/dispositivos`. Todas deben indicar si la respuesta es
`development-seed`, `mixed` o `live`. “Solicitudes” permanece vacía y muestra Koha
`not-configured`; no existe una acción local para aprobar o rechazar.

## Direcciones locales

| Servicio                | Dirección                        |
| ----------------------- | -------------------------------- |
| Portal estable / Docker | `http://localhost:3000`          |
| Portal de diseño / HMR  | `http://localhost:3001`          |
| API / OpenAPI           | `http://localhost:4000/api/docs` |
| Keycloak                | `http://localhost:8080`          |
| Mailpit                 | `http://localhost:8025`          |
| MinIO                   | `http://localhost:9001`          |
| PostgreSQL              | `localhost:55433`                |

### Regla de promoción visual

`localhost:3000` es la referencia estable y `localhost:3001` es el servidor de revisión con HMR.
No reconstruir, copiar ni reiniciar el primero mientras una propuesta esté pendiente de aprobación.
Antes de promover 3001, comprobar como mínimo portada, calendario, búsqueda, servicios, recursos,
modelo y reglamento, material bibliográfico, BiblioDrive, boletines, FAQ, contacto y las vistas
responsive. La aprobación visual no se infiere de que typecheck, lint o E2E estén verdes.

La portada vigente fue promovida a 3000 con autorización explícita el 21 de agosto de 2026. El
responsable aprobó el frontend público y administrativo vigente el 15 de octubre de 2026. Esta
aprobación permite conservar y publicar el código, pero no sustituye la validación formal de marca
por Comunicación UAM ni autoriza integraciones productivas.

Para una promoción autorizada, construir únicamente la web, iniciarla sin reconstruir dependencias
y verificar el login sin imprimir cabeceras ni cookies:

```powershell
docker compose --profile app build web
docker compose --profile app up -d --no-build web
Invoke-WebRequest -UseBasicParsing http://localhost:3000
curl.exe -sS -o NUL -w "%{http_code}" --max-redirs 0 http://localhost:3000/api/auth/login
```

El resultado esperado es `200` para la portada y `307` para iniciar el flujo OIDC. No volcar todas
las cabeceras con `curl -I`: la respuesta establece estado OIDC temporal en una cookie.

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

### Iteración visual sin reconstruir Docker

Durante una ronda de diseño, `3000` permanece como referencia estable y `3001` sirve el working
tree con hot reload. No copiar manualmente cada cambio entre dos proyectos: ambos consumen este
repositorio en estados de ejecución distintos. Conservar API y dependencias existentes y levantar
la web en el puerto alterno:

```powershell
Push-Location apps/web
$env:NEXT_DIST_DIR = ".next/dev-v4"
$env:APP_ENV = "development"
$env:NEXT_PUBLIC_SITE_URL = "http://localhost:3001"
$env:API_INTERNAL_URL = "http://localhost:4000/api/v1"
$env:OIDC_ISSUER = "http://localhost:8080/realms/biblioteca-uam"
$env:OIDC_INTERNAL_ISSUER = "http://localhost:8080/realms/biblioteca-uam"
$env:OIDC_REDIRECT_URI = "http://localhost:3001/api/auth/callback"
$env:REDIS_URL = "redis://localhost:6379"
$env:SESSION_SECRET = "local-development-session-secret-change-before-staging"
.\node_modules\.bin\next.CMD dev -p 3001
Pop-Location
```

Abrir `http://localhost:3001`. Los cambios de React y CSS se aplican al guardar; no ejecutar build
ni reconstruir imágenes por cada ajuste. Un cambio en `next.config.ts` es una excepción y puede
reiniciar el servidor de desarrollo automáticamente. Usar las herramientas ya instaladas para
verificaciones rápidas que no requieren Corepack:

La revisión actual del centro de operaciones se realiza exclusivamente en `localhost:3001`. No
reconstruir ni promover `localhost:3000` hasta recibir aprobación explícita. El realm ficticio
autoriza exactamente los callbacks locales de 3000 y 3001; no usar comodines ni desactivar la
validación. Si 3001 ya estaba activo con el comando anterior, detenerlo normalmente con
`Ctrl+C` y volverlo a iniciar con estas variables. La cookie de sesión sigue siendo una referencia
opaca y la API comprueba `operations:read`.

```powershell
.\node_modules\.bin\prettier.cmd --check apps/web
.\node_modules\.bin\tsc.cmd --noEmit -p apps/web/tsconfig.json
```

Para validar producción sin competir con HMR:

```powershell
Push-Location apps/web
$env:NEXT_DIST_DIR = ".next/build-v4"
.\node_modules\.bin\next.CMD build
Pop-Location
```

No usar el mismo `NEXT_DIST_DIR` para ambos procesos ni eliminar `.next` mientras alguno siga vivo.

`playwright.config.ts` acepta `PLAYWRIGHT_BASE_URL` y omite sus `webServer` al recibirla. Ejecutar
la prueba focalizada con una carpeta de resultados nueva si una corrida anterior está bloqueada:

```powershell
$env:PLAYWRIGHT_BASE_URL = "http://127.0.0.1:3001"
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
.\apps\web\node_modules\.bin\playwright.CMD test --grep "database carousel" --output $env:TEMP\biblioteca-uam-playwright-nuevo
```

`next.config.ts` debe conservar `127.0.0.1` y `localhost` en `allowedDevOrigins`; de lo contrario,
el documento puede cargar mientras los chunks de cliente reciben 403 y ninguna interacción se
hidrata. Ante controles inertes, revisar primero la consola y un recurso `/_next/static/chunks/*`.

Antes de usar un `--output`, resolver su ruta absoluta, confirmar que sea un directorio nuevo bajo
el workspace o el temporal permitido y no apuntar a resultados anteriores. Reservar lint completo,
build, Docker y toda la matriz E2E para el cierre de una ronda aprobada. Si ningún navegador ya
instalado es visible desde una sesión restringida, no descargar una copia ni borrar artefactos:
ejecutar la matriz final una sola vez en el contexto autorizado.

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
