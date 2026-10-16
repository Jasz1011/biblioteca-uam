# Guía para agentes

## Contexto

Esta plataforma unifica la experiencia digital de la Biblioteca Pablo Antonio Cuadra de
la UAM. El software debe permanecer listo para integración institucional sin presentar
adaptadores ficticios como servicios reales.

## Reglas no negociables

- El contenido público nunca requiere sesión.
- No almacenar claves institucionales ni usar el CIF como contraseña.
- No implementar préstamos, devoluciones, multas o circulación.
- No usar datos personales reales ni conservar imágenes de carnets por defecto.
- No activar proveedores `development` cuando `APP_ENV=production`.
- Toda autorización administrativa se comprueba en API, no solo en la interfaz.
- Todo cambio editorial relevante genera auditoría.

## Arquitectura

Monorepo pnpm/Turborepo. Next.js consume la API NestJS; PostgreSQL es fuente de verdad
para dominios nuevos. Los sistemas externos se acceden únicamente mediante puertos en
`packages/integrations`. Prisma vive en `packages/database`.

El kiosco aplica MVVM y Repository: las vistas no acceden a cámara, HTTP o persistencia
directamente. El migrator siempre inicia en `dry-run` salvo confirmación explícita.

## Comandos

```text
corepack pnpm dev
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm db:migrate
corepack pnpm db:seed
```

## Protocolo de continuidad

Antes de cambiar el sistema:

1. Leer `PROMPT_MAESTRO_CODEX_BIBLIOTECA_UAM.md`, `docs/HITO_1_HANDOFF.md`,
   `docs/ERROR_HANDLING.md` y `docs/OPEN_QUESTIONS.md`.
2. Ejecutar el preflight de `docs/RUNBOOK.md` y partir de la línea base existente. No
   reconstruir un componente que ya está aceptado salvo evidencia de regresión.
3. Consultar el registro E01–E16 antes de diagnosticar un error conocido.
4. Si se descubre un fallo nuevo, conservar síntoma y correlación, corregir la causa,
   añadir prueba de regresión y documentar prevención.
5. Al cerrar una sesión material, actualizar `docs/CHANGELOG.md`, el handoff y la
   evidencia de verificación afectada.

No asumir que los contenedores siguen activos ni hardcodear sus nombres. Consultar por
servicio mediante Docker Compose.

La dirección visual vigente fue aprobada por el responsable del proyecto el 15 de octubre de 2026. Para cualquier trabajo de interfaz, leer `docs/ux/REDESIGN_PROPOSAL.md`, usar activos reales
de la Biblioteca y conservar la línea aprobada salvo una nueva solicitud explícita. La validación
formal de marca por Comunicación UAM continúa pendiente. No reintroducir la paleta azul/naranja,
el falso logo, el hero oscuro ni las tarjetas genéricas descartadas.

## Convenciones y seguridad

- TypeScript estricto, ESM y DTO con validación explícita.
- Componentes públicos semánticos, teclado completo, foco visible y contraste AA.
- Logs JSON con correlación; nunca registrar tokens, CIF, correos completos o documentos.
- Secretos por entorno. Los valores del realm local son fixtures, no credenciales reales.
- Conservar las fronteras de dominio y evitar imports directos desde adaptadores externos.

## Definición de terminado

El trabajo termina solo con lint, tipos, pruebas y build verdes, migración reproducible,
revisión de rutas públicas y administrativas, documentación actualizada y dependencias
institucionales declaradas con honestidad.
