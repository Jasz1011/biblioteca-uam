# Plan mínimo de validación y evidencia

Este plan evita repetir auditorías generales. Cada ejecución se realiza una sola vez sobre una
versión identificada por commit y conserva resultado, fecha, ambiente y responsable.

## 1. Puerta de construcción

```powershell
corepack pnpm@11.22.0 typecheck
corepack pnpm@11.22.0 build
```

Son las comprobaciones ordinarias. Las pruebas siguientes se ejecutan solo al cerrar el requisito
relacionado o cuando cambie su flujo.

## 2. Casos funcionales focalizados

| Grupo    | Casos mínimos                                                                    | Requisitos          |
| -------- | -------------------------------------------------------------------------------- | ------------------- |
| Público  | Abrir cada sección sin sesión; comprobar que borradores y seeds no aparecen      | RF-01–RF-10         |
| Búsqueda | Consulta conocida, sin coincidencias, vacía, un carácter y más de 120 caracteres | RF-09, RF-10, RF-14 |
| OIDC     | Inicio PKCE, callback válido e inválido, retorno original y cierre de sesión     | RF-11, RF-12        |
| Permisos | 401 sin token, 403 sin `portal:access`, acceso autorizado y caída de API/IdP     | RF-13               |
| Destinos | Ruta interna, enlace público y recurso suscrito identificados correctamente      | RF-02, RNF-10       |

No se usa una contraseña institucional en estas pruebas. Las credenciales locales permanecen en
`.env`, fuera del repositorio.

## 3. Evidencia no funcional

- **Rendimiento y fiabilidad:** cargar al menos 1,000 registros sintéticos no publicables en un
  ambiente aislado; ejecutar 20 usuarios virtuales durante 10 minutos sobre catálogo y búsqueda;
  conservar p50, p95, máximo, solicitudes y porcentaje 5xx.
- **Accesibilidad:** analizar automáticamente los recorridos representativos y completar una matriz
  manual WCAG 2.2 A/AA con teclado, foco, estructura, nombres accesibles, contraste, zoom y estados.
- **Secretos:** analizar historial vigente, archivos e imágenes; registrar herramienta, versión y
  cero hallazgos activos. Los falsos positivos deben justificarse sin copiar el valor detectado.
- **Enlaces:** comprobar todas las rutas internas y todos los destinos del inventario desde la red
  objetivo; registrar redirecciones, autenticación esperada y propietario.
- **TLS y recuperación:** ejecutar solamente en infraestructura autorizada. Conservar configuración
  TLS, bitácora de respaldos, retención y acta del ejercicio de restauración.

## 4. Validación con usuarios

La validación técnica no reemplaza la evaluación con usuarios. Antes de ejecutarla se deben aprobar
la muestra, consentimiento, tareas y tratamiento de resultados. Las tareas mínimas son encontrar un
servicio, localizar contenido mediante búsqueda, abrir una fuente pública y solicitar un recurso
suscrito. Se registran finalización, tiempo, errores, observaciones y percepción; no contraseñas,
tokens ni datos innecesarios.

## 5. Criterio de entrega

- Todos los P0 tienen evidencia o una desviación institucional firmada.
- No existen defectos críticos abiertos ni contenido demostrativo presentado como institucional.
- Los resultados se vinculan con `REQUIREMENTS_TRACEABILITY.md` y con el commit evaluado.
- Las afirmaciones de la tesis reflejan los resultados observados, sin extrapolaciones.
