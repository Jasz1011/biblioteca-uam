# Guía para agentes

## Fuente de verdad

Leer primero `docs/THESIS_SCOPE.md`. Ante cualquier contradicción con documentación histórica,
prevalece ese archivo. El objetivo es una plataforma web integrada para acceder a servicios
digitales seleccionados de la Biblioteca UAM, no una transformación administrativa integral.

## Reglas no negociables

- Conservar exactamente el diseño público aprobado salvo solicitud explícita.
- El contenido público nunca requiere sesión.
- No exponer registros `DRAFT` ni `isDevelopmentSeed=true`.
- No almacenar contraseñas institucionales ni inferir permisos desde nombre, CIF o correo.
- Validar identidad, entradas y permisos en la API.
- No implementar backoffice, operaciones, circulación, visitas, kioscos, OCR ni integraciones
  institucionales sin contrato y autorización.
- Los enlaces externos deben identificar su destino antes de abandonar el portal.

## Arquitectura vigente

Monorepo pnpm/Turborepo con `apps/web` (Next.js), `apps/api` (NestJS), PostgreSQL/Prisma,
Redis para sesiones OIDC y Keycloak exclusivamente como proveedor local de prueba.

## Continuidad

Antes de cambiar el sistema:

1. Leer `docs/THESIS_SCOPE.md`, `docs/HITO_1_HANDOFF.md`, `docs/ERROR_HANDLING.md` y
   `docs/OPEN_QUESTIONS.md`.
2. Ejecutar el preflight de `docs/RUNBOOK.md` y conservar la línea visual aprobada.
3. No editar migraciones aplicadas; crear una migración nueva.
4. Actualizar `docs/CHANGELOG.md` y el handoff al cerrar una sesión material.

## Verificación

```text
corepack pnpm typecheck
corepack pnpm build
```

Ejecutar pruebas focalizadas solo cuando el cambio lo requiera.
