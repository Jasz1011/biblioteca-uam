# Registro de cambios

## 2026-10-15 — Cambios locales pendientes de aprobación

- Se añadió estado visible de sesión y cierre de sesión en la cabecera.
- Los enlaces a bases suscritas ya no evitan la autorización: pasan por una ruta permitida que
  exige sesión OIDC y comprueba `portal:access` en la API antes de redirigir al proveedor.
- Se incorporaron estados explícitos para falta de permiso, proveedor desconocido y servicio de
  autorización no disponible.

## 2026-10-15 — Alineación definitiva con la tesis

- Se adoptó `THESIS_SCOPE.md` como fuente normativa y se conservó exactamente el diseño público
  aprobado.
- Se retiraron backoffice editorial, Centro de Operaciones, visitas, actividad digital,
  estadísticas operativas, solicitudes, dispositivos, kiosco Flutter, OCR, worker y migrador.
- Se eliminaron MinIO, Mailpit, roles administrativos y adaptadores experimentales no necesarios.
- Se añadió una migración nueva que retira las tablas y enums operativos sin alterar migraciones
  históricas ya aplicadas.
- Los fixtures restantes son borradores no publicables; las consultas públicas exigen
  `PUBLISHED` e `isDevelopmentSeed=false`.
- La búsqueda API cubre páginas, servicios, recursos, tesis, noticias, eventos y preguntas, valida
  consultas de 2 a 120 caracteres y devuelve destinos navegables.
- Los listados públicos de servicios, recursos, tesis, noticias, eventos y preguntas consumen sus
  endpoints filtrados y conservan el inventario institucional verificado como punto de acceso.
- OIDC conserva PKCE, `state`, `nonce`, issuer, audience y sesión del lado servidor. La API autoriza
  mediante el scope explícito `portal:access`, sin roles institucionales inventados.
- Se redujeron Compose, CI, README, arquitectura, roadmap, seguridad y runbook al alcance evaluable.

## Línea visual

El frontend público aprobado el 15 de octubre de 2026 permanece sin rediseños en portada, colores,
imágenes, navegación, tipografía, responsive ni animaciones.
