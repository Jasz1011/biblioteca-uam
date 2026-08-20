# Resumen del proyecto

## Problema

La experiencia de biblioteca está repartida entre portal, catálogo, repositorio,
revistas y formularios externos. Esto dificulta descubrir recursos, mantiene recorridos
inconsistentes y no ofrece una consola editorial unificada.

## Usuarios

- Estudiantes, docentes, investigadores y público general.
- Personal bibliotecario y editores de contenido.
- Personal de recepción en un hito posterior.
- Equipos institucionales de identidad, datos, infraestructura y seguridad.

## Alcance del Hito 1

Portal público accesible, API y persistencia, sistema de diseño, búsqueda inicial,
OIDC local, backoffice editorial, adaptadores de desarrollo aislados, observabilidad,
pruebas y bases compilables de worker, kiosco y migrator.

## Exclusiones

Circulación y préstamos, reconocimiento facial, OCR productivo, migración de sistemas
reales, analítica completa y conexión con servicios no contratados por la UAM.

## Métricas iniciales

- Cero rutas públicas bloqueadas por autenticación.
- WCAG 2.2 AA en recorridos principales.
- Builds reproducibles y verificaciones automatizadas verdes.
- Errores de integración visibles, medibles y degradados sin romper el portal.
- Trazabilidad de todas las mutaciones editoriales.
