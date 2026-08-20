# Registro de cambios

Este archivo conserva cambios funcionales y operativos relevantes. Toda sesión que altere
arquitectura, seguridad, contratos, datos, despliegue o estado de hitos debe actualizarlo.

## Sin publicar

- Se reemplazó desde cero la dirección visual rechazada por el concepto “Biblioteca viva”.
- Tras la revisión visual del responsable se retiraron la franja y el pie negros, el amarillo y
  el copy promocional; la dirección vigente usa blanco, gris institucional y turquesas UAM.
- La portada se alineó con los nombres y contenidos del sitio original: bases por suscripción,
  material bibliográfico, inducciones, Catálogo de IA, horario, reserva, asesorías, sugerencias,
  calendario, noticias y Club de Lectura.
- La tercera iteración convirtió la portada en una experiencia editorial de descubrimiento:
  hero en capas, búsqueda unificada de gran formato con atajo `/`, tres ámbitos seleccionables,
  accesos principales asimétricos y ritmos visuales distintos por sección.
- El selector de servicios se convirtió en un patrón de pestañas accesible, navegable con
  flechas, Inicio y Fin; el detalle activo conserva el horario y los procesos oficiales.
- Las bases por suscripción se presentan en un rail manual con `scroll-snap` y controles; no
  existe carrusel automático ni dependencia de miniaturas oficiales de baja resolución.
- Se incorporaron el logotipo y fotografías públicas oficiales de la Biblioteca UAM, con
  inventario de origen en `apps/web/public/images/uam-library/README.md`.
- Las fotografías de portada y Club de Lectura se sustituyeron por originales de 8207 × 5471 y
  2048 × 1365; se muestran sin `cover`, zoom ni recorte.
- Se reconstruyeron portada, cabecera, navegación responsive, búsqueda, accesos directos,
  servicios, recursos, Club de Lectura, actualidad, agenda, visita y pie institucional.
- Se extendieron tipografía, paleta, jerarquía editorial y componentes al conjunto de rutas
  públicas; se retiró lenguaje técnico de integración de la experiencia de usuario.
- Se añadieron `docs/ux/DESIGN_SYSTEM.md` y cuatro planes ejecutados en `plans/` para conservar
  tokens, curvas, accesibilidad y verificaciones de movimiento.
- Se corrigieron los roles del rail y el contraste de números/monogramas detectados por Axe;
  la portada volvió a cero violaciones en escritorio y móvil.
- El portal reconstruido aprobó lint, TypeScript, unitarias, build de producción, build Docker y
  10/10 E2E en Chromium desktop/móvil, incluido Axe, búsqueda, pestañas, teclado y
  OIDC/backoffice.

## 2026-08-20 — Hito 1

### Añadido

- Monorepo pnpm/Turborepo con portal Next.js, API NestJS, worker BullMQ, kiosco Flutter y
  migrador.
- PostgreSQL/Prisma con migración inicial, seed sintético, auditoría, mapeos externos y
  búsqueda en español.
- Portal público completo, sistema visual, accesibilidad y backoffice editorial.
- OIDC local Authorization Code + PKCE, sesiones server-side en Redis y autorización por
  permisos en API.
- Puertos de integración para identidad, catálogo, tesis, revistas, analítica,
  notificaciones, objetos y embeddings.
- Compose con PostgreSQL, Redis, Keycloak, MinIO, Mailpit y aplicaciones.
- CI de calidad, Flutter y construcción de contenedores; pruebas unitarias y E2E.
- ADRs, descubrimiento, arquitectura, seguridad, migración, operación y continuidad.

### Corregido durante la validación

- Imports ESM del cliente Prisma generado.
- Resolución de dependencias pnpm dentro de imágenes Docker.
- Tamaño y expiración de la cookie de sesión OIDC.
- Uso correcto de access token para audience y roles.
- Origen público de redirects/CSRF y política `Secure` por `APP_ENV`.
- Puerto PostgreSQL local y patrón wildcard de NestJS 11.

### Pendiente

- Integraciones y credenciales institucionales, staging, contenido y marca aprobados.
- Normalización completa de fallos externos, observabilidad remota y E2E en CI.
