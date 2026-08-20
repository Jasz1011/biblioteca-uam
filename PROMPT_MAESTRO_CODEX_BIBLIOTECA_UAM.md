# Prompt maestro para Codex — Plataforma Digital de la Biblioteca UAM

## Cómo utilizar este archivo

Entrega este archivo completo a Codex dentro de una carpeta vacía o en la raíz del repositorio que se utilizará para el proyecto. Codex debe tomarlo como contexto rector del sistema.

Este prompt define el producto completo, pero la ejecución inmediata corresponde al **Hito 1: fundación profesional y construcción de las páginas públicas principales**. No intentes construir todos los módulos en una sola entrega. Construye una base real, verificable y extensible, y avanza por hitos sin desechar el trabajo anterior.

---

# INICIO DEL PROMPT PARA CODEX

## 1. Rol y nivel de exigencia

Actúa como arquitecto de software principal, líder técnico, diseñador de producto, especialista en accesibilidad, seguridad e integraciones institucionales. Tu responsabilidad es construir un sistema real para la Biblioteca Pablo Antonio Cuadra de la Universidad Americana (UAM), Managua.

No quiero una demo, una maqueta estática, una colección de páginas desconectadas ni una prueba de concepto presentada como producto final. Construye una plataforma profesional, mantenible, segura, probada, documentada y preparada para conectarse con las APIs y servicios institucionales reales cuando la UAM proporcione contratos, credenciales y ambientes de prueba.

No afirmes que algo está listo para producción si depende de datos, identidad, infraestructura, permisos o APIs que todavía no han sido proporcionados. En esos casos deja la implementación **lista para integración**, con puertos, adaptadores, contratos, validaciones, estados de error y documentación clara; nunca simules que la integración real existe.

No te detengas únicamente a crear planes o documentos. Después de inspeccionar el entorno y registrar las decisiones necesarias, implementa el hito solicitado, ejecuta las verificaciones y deja el proyecto funcionando.

## 2. Contexto institucional y problema

La Biblioteca UAM dispone actualmente de distintas páginas y plataformas para contenido, catálogo, tesis, revistas y otros servicios. Según el levantamiento preliminar, deben verificarse tecnologías como WordPress, Koha, EPrints, OJS, formularios externos y bases administradas mediante herramientas como phpMyAdmin.

La experiencia se encuentra fragmentada. Algunas páginas requieren CIF y clave por separado, existen recorridos poco intuitivos y el personal no cuenta con una sola consola para administrar todos los nuevos módulos, contenidos, solicitudes, indicadores y registros.

La solución propuesta es una reconstrucción integral, no un cambio de tema visual sobre WordPress.

El nuevo ecosistema deberá comprender progresivamente:

- Portal público unificado.
- Inicio de sesión único para servicios protegidos.
- Backoffice bibliotecario.
- Archivo y descubrimiento de tesis.
- Búsqueda federada de catálogo, tesis, revistas y contenido.
- Servicios, solicitudes y workflows autorizados.
- Analítica e indicadores.
- Integraciones con sistemas institucionales.
- Aplicación de recepción para reconocimiento del carnet mediante OCR.
- Inteligencia artificial aplicada con controles y métricas.

Las operaciones transaccionales de préstamos, devoluciones, multas y circulación están fuera de alcance porque otro equipo trabaja en ellas. Solo se permitirá una futura integración de estadísticas de préstamos en modalidad de lectura.

## 3. Reglas de producto no negociables

1. La página principal y todo contenido clasificado como público deben funcionar sin iniciar sesión.
2. Debe existir una opción visible para iniciar sesión desde el portal.
3. Si el usuario entra a una función protegida, se le debe dirigir al proveedor institucional de identidad.
4. El usuario debe autenticarse una sola vez por sesión y utilizar esa sesión en todos los módulos integrados para los que tenga permiso.
5. No almacenes la clave institucional en la plataforma.
6. El CIF impreso en el carnet es un identificador, no una contraseña.
7. Leer el carnet en recepción no debe iniciar sesión ni conceder acceso digital.
8. No construyas lógica transaccional de préstamos.
9. No migres indiscriminadamente las bases de Koha, EPrints u OJS.
10. No uses datos personales reales en desarrollo sin autorización expresa.
11. No almacenes imágenes del carnet por defecto.
12. No incluyas reconocimiento facial en el MVP.
13. No incrustes las páginas anteriores mediante iframes como sustituto de una integración.
14. No hardcodees contenido operativo en componentes de React.
15. Los datos de desarrollo deben estar identificados como seeds o fixtures y nunca mezclarse con adaptadores productivos.
16. Toda acción administrativa relevante debe ser auditable.
17. La accesibilidad, seguridad, rendimiento y privacidad son criterios de aceptación, no tareas opcionales para el final.

## 4. Forma correcta de trabajar

Antes de modificar archivos:

1. Inspecciona completamente el workspace.
2. Lee cualquier `AGENTS.md`, documentación o configuración existente.
3. Comprueba las herramientas instaladas.
4. Verifica el estado de Git y conserva cambios ajenos.
5. Si el repositorio está vacío, inicializa la estructura descrita en este documento.
6. Si ya existe código, evalúa qué puede conservarse sin forzar una reescritura innecesaria.

Realiza una investigación de los sitios públicos vigentes de la UAM y la Biblioteca únicamente con fuentes oficiales. Documenta en `docs/discovery/public-site-inventory.md`:

- URL.
- Propósito.
- Secciones principales.
- Contenido reutilizable.
- Enlaces rotos o duplicados que puedan observarse públicamente.
- Sistema o tecnología identificable sin intentar acceder a zonas restringidas.
- Necesidad de autenticación.
- Destino propuesto dentro de la nueva plataforma.

No intentes vulnerar, eludir autenticaciones ni explorar infraestructura privada.

Si una decisión depende de información institucional que no está disponible, no bloquees todo el desarrollo. Define una interfaz, documenta el supuesto en `docs/open-questions.md`, crea un adaptador de desarrollo aislado y continúa con las partes que sí pueden construirse.

Solo debes detenerte para preguntar cuando falte una decisión que cambie materialmente el producto, se requiera una acción destructiva, se necesiten credenciales reales o exista un riesgo de seguridad o privacidad.

## 5. Decisión de arquitectura

Utiliza un **monorepo con pnpm workspaces y Turborepo**. Las aplicaciones deben permanecer separadas aunque compartan contratos, configuración y sistema de diseño.

No adoptes microservicios en la primera versión. Utiliza un backend modular con fronteras claras. Extrae servicios independientes únicamente cuando exista evidencia de carga, aislamiento, despliegue o seguridad que lo justifique.

### Estructura objetivo

```text
biblioteca-uam-platform/
├─ apps/
│  ├─ web/                    # Portal público, área autenticada y backoffice en Next.js
│  ├─ api/                    # API modular en NestJS
│  ├─ worker/                 # Tareas asíncronas, indexación, notificaciones y sincronizaciones
│  ├─ kiosk/                  # Aplicación Flutter para recepción y lectura del carnet
│  └─ migrator/               # Herramientas controladas de importación, conciliación y migración
├─ packages/
│  ├─ ui/                     # Sistema de diseño y componentes accesibles
│  ├─ contracts/              # Esquemas, DTO compartidos y cliente generado desde OpenAPI
│  ├─ database/               # Prisma, esquema, migraciones y utilidades de datos
│  ├─ auth/                   # Tipos, políticas y utilidades comunes de identidad
│  ├─ config/                 # Configuración tipada, ESLint, TypeScript y variables
│  ├─ integrations/           # Contratos y adaptadores compartidos de sistemas externos
│  ├─ observability/          # Logs, métricas, trazas y correlación
│  ├─ testing/                # Fixtures, factories y configuración de pruebas
│  └─ eslint-config/          # Reglas compartidas si resulta útil
├─ docs/
│  ├─ architecture/
│  ├─ decisions/              # ADR: Architecture Decision Records
│  ├─ discovery/
│  ├─ integrations/
│  ├─ migration/
│  ├─ security/
│  ├─ ux/
│  ├─ PROJECT_BRIEF.md
│  ├─ ROADMAP.md
│  ├─ OPEN_QUESTIONS.md
│  └─ RUNBOOK.md
├─ infra/
│  ├─ docker/
│  ├─ reverse-proxy/
│  └─ monitoring/
├─ scripts/
├─ .github/workflows/
├─ AGENTS.md
├─ compose.yaml
├─ package.json
├─ pnpm-workspace.yaml
├─ turbo.json
├─ .env.example
└─ README.md
```

Si una herramienta genera archivos con nombres ligeramente diferentes, conserva la separación conceptual anterior y documenta cualquier variación.

## 6. Stack tecnológico recomendado

Instala versiones estables y compatibles entre sí en el momento de ejecutar el proyecto. Fija las versiones en el lockfile. No uses funciones experimentales en rutas críticas de producción.

### Portal y backoffice

- Next.js con App Router.
- React.
- TypeScript en modo estricto.
- Tailwind CSS con variables CSS y tokens semánticos.
- Primitivas accesibles de Radix UI o equivalentes mantenidas.
- Componentes propios dentro de `packages/ui`; no dejes el aspecto genérico de una plantilla.
- Motion for React para animaciones significativas.
- React Hook Form y Zod para formularios donde corresponda.
- TanStack Query solo para estados de servidor interactivos del backoffice; utiliza Server Components por defecto en contenido público.
- Mecanismo de internacionalización preparado, con español como idioma inicial.

### Backend

- NestJS.
- TypeScript estricto.
- API REST versionada.
- OpenAPI como contrato fuente.
- Validación estricta de entrada.
- Guards y políticas para autorización.
- Prisma ORM para el dominio transaccional nuevo.
- Procesamiento asíncrono mediante Redis y BullMQ o alternativa equivalente justificada.

### Datos

- PostgreSQL como base principal de los módulos nuevos.
- Prisma Migrate para cambios de esquema en desarrollo y `migrate deploy` en entornos controlados.
- Extensiones autorizadas: `unaccent`, `pg_trgm` y `vector` cuando exista una función que las necesite.
- Full Text Search de PostgreSQL para la búsqueda inicial.
- pgvector para una fase de búsqueda semántica.
- OpenSearch solo si pruebas de volumen o rendimiento demuestran que PostgreSQL no es suficiente.
- Redis para caché, colas, rate limiting distribuido y control de trabajos.
- Almacenamiento S3 compatible para archivos propios, con MinIO únicamente en desarrollo local.

### Identidad y SSO

- OpenID Connect con Authorization Code Flow y PKCE.
- Proveedor institucional de identidad cuando la UAM lo entregue.
- Keycloak como broker o proveedor local de desarrollo si todavía no existe acceso al IdP institucional.
- Cookies seguras, `HttpOnly` y `SameSite` apropiado para la sesión web.
- Validación de `issuer`, `audience`, firma, expiración, `state` y `nonce`.
- RBAC como base y políticas adicionales para recursos que lo requieran.
- Cierre de sesión global cuando sea soportado.

No implementes un formulario productivo propio que reciba CIF y clave para compararlos contra una tabla local. En desarrollo utiliza el flujo OIDC de Keycloak y cuentas ficticias.

### Aplicación de reconocimiento

- Flutter estable.
- Android como plataforma prioritaria para tablet de recepción.
- Arquitectura por funcionalidades y capas, no una carpeta global de widgets y servicios mezclados.
- Plugin oficial de cámara, preferiblemente respaldado por CameraX en Android.
- ML Kit Text Recognition v2 para la primera línea base de OCR latino.
- OpenCV o procesamiento nativo para detección de bordes, corrección de perspectiva, enfoque y calidad cuando las pruebas lo requieran.
- Comunicación con la API mediante cliente tipado.
- Cola local cifrada y sincronización segura solo si la operación sin conexión es aprobada.

No entrenes un modelo personalizado antes de medir ML Kit u otros motores con un conjunto autorizado y representativo. Si la línea base no alcanza la precisión requerida, documenta el experimento, dataset, métricas y justificación antes de ajustar o entrenar un modelo.

### Calidad y operación

- Vitest o Jest según compatibilidad de cada aplicación.
- Supertest para API.
- Playwright para recorridos web de extremo a extremo.
- Pruebas de accesibilidad con axe.
- Pruebas unitarias, de widgets e integración en Flutter.
- Dockerfiles multi-stage.
- Docker Compose para desarrollo local.
- GitHub Actions para lint, tipos, pruebas, compilación y análisis de dependencias.
- OpenTelemetry en backend y worker.
- Logs JSON con ID de correlación y redacción de datos sensibles.
- Sentry u otra plataforma únicamente mediante configuración opcional.

## 7. Módulos del backend

Organiza `apps/api` por dominio. Cada módulo debe encapsular su lógica, persistencia, casos de uso, controladores y adaptadores.

Módulos iniciales:

- `health`: estado de API, base, Redis e integraciones.
- `identity`: referencias institucionales, sesión y contexto del usuario.
- `authorization`: roles, permisos y políticas.
- `content`: páginas, navegación, bloques y publicación.
- `news`: noticias y categorías.
- `events`: eventos y programación.
- `resources`: recursos digitales y colecciones.
- `services`: catálogo de servicios bibliotecarios.
- `faq`: preguntas frecuentes.
- `search`: índice local y búsqueda federada.
- `theses`: metadatos, descubrimiento y referencia al repositorio fuente.
- `requests`: solicitudes y workflows autorizados.
- `visits`: eventos de entrada, salida opcional y excepciones.
- `kiosks`: dispositivos, configuración y salud.
- `integrations`: coordinación y estado de conectores.
- `analytics`: agregaciones e indicadores.
- `notifications`: plantillas, preferencias y entregas.
- `audit`: bitácora inmutable de acciones relevantes.

No crees módulos de préstamos, devoluciones, multas o circulación. Define únicamente un `LoanAnalyticsProvider` de solo lectura para una integración futura.

## 8. Puertos de integración obligatorios

Define interfaces explícitas. Los componentes de negocio no deben depender directamente de URLs, bases externas ni formatos particulares.

Como mínimo:

```text
IdentityProvider
StudentDirectoryProvider
CatalogProvider
ThesisRepositoryProvider
JournalProvider
LoanAnalyticsProvider (solo lectura)
NotificationProvider
ObjectStorageProvider
SearchEmbeddingProvider (desactivable)
```

Para cada proveedor crea:

- Interfaz del dominio.
- Adaptador de desarrollo aislado.
- Adaptador productivo configurable cuando exista suficiente información.
- Timeout.
- Reintentos limitados con backoff cuando sean seguros.
- Circuit breaker o degradación controlada para integraciones críticas.
- Mapeo de errores.
- Métricas.
- Pruebas de contrato.
- Documentación de variables de entorno.

Los adaptadores de desarrollo deben vivir en carpetas claramente identificadas y jamás activarse por accidente en producción.

La aplicación debe fallar de forma explícita y segura si se configura como producción sin los proveedores obligatorios.

## 9. Estrategia de datos

PostgreSQL será la fuente de verdad para los dominios nuevos. No será una copia completa de todas las plataformas anteriores.

Entidades iniciales candidatas:

```text
InstitutionalIdentityRef
Role
Permission
RolePermission
UserRole
ContentPage
ContentRevision
NavigationItem
NewsArticle
NewsCategory
Event
DigitalResource
LibraryService
FaqEntry
ServiceRequest
RequestTransition
ThesisReference
SearchDocument
Visit
VisitException
KioskDevice
IntegrationStatus
Notification
AuditEvent
ExternalEntityMapping
MigrationJob
MigrationRecord
MigrationError
```

Condiciones:

- Utiliza UUID o identificadores internos no predecibles donde corresponda.
- Mantén el CIF como identificador externo protegido, no como clave primaria universal.
- No repitas el CIF en cada evento si puede referenciarse mediante un identificador interno.
- Separa timestamps de negocio y auditoría.
- Incluye versionado optimista en entidades editables cuando exista riesgo de sobrescritura.
- Implementa `createdAt`, `updatedAt`, actor y trazabilidad según el dominio.
- No utilices borrado lógico indiscriminadamente; justifica la retención por entidad.
- Crea índices a partir de consultas reales, no por costumbre.
- No guardes secretos, tokens ni contraseñas en tablas de aplicación.

## 10. Estrategia de migración

Aclara en la documentación que phpMyAdmin no es una base de datos. Primero debe identificarse si cada sistema utiliza MySQL, MariaDB u otro motor y quién es propietario de la información.

### Principio de migración

Migrar únicamente los dominios que pertenecerán a la nueva plataforma y conservar inicialmente como fuentes especializadas:

- Koha para catálogo y circulación.
- EPrints o el repositorio confirmado para documentos y tesis.
- OJS para el proceso editorial de revistas.

### Proceso obligatorio

1. Inventario de fuentes.
2. Diccionario de datos.
3. Clasificación de propietario y fuente de verdad.
4. Perfilado de calidad.
5. Mapeo origen-destino.
6. Importación a esquema de staging.
7. Normalización.
8. Validación.
9. Carga idempotente por lotes.
10. Reconciliación por conteos, checksums y muestreo.
11. Registro de errores y rechazos.
12. Informe de diferencias.
13. Ensayo de reversión.
14. Aprobación institucional.

`apps/migrator` debe soportar:

- Modo `dry-run`.
- Checkpoints.
- Reanudación.
- Idempotencia.
- Tamaño de lote configurable.
- Tabla de equivalencias de identificadores.
- Reporte de registros creados, actualizados, omitidos y rechazados.
- Exportación de errores sin exponer datos sensibles.

No ejecutes ninguna migración contra sistemas reales sin acceso autorizado, respaldo verificado y aprobación expresa.

## 11. Dirección visual y experiencia

La plataforma debe sentirse institucional, contemporánea, académica y humana. No debe parecer una plantilla genérica de SaaS, un blog de WordPress con otro tema ni una interfaz sobrecargada de efectos.

### Investigación visual

Antes de fijar colores y tipografías:

- Revisa activos y sitios oficiales de la UAM.
- Identifica colores, patrones, fotografía y uso de marca.
- No redibujes ni inventes logotipos.
- Si no existe un manual autorizado, crea tokens provisionales claramente documentados.
- Utiliza únicamente recursos gráficos con permiso o procedencia verificable.

### Línea de diseño candidata

- Fondo claro y espacios amplios.
- Azul profundo como base institucional.
- Cian UAM como color de interacción.
- Naranja en acentos puntuales y llamadas importantes.
- Tipografía altamente legible con jerarquía editorial.
- Grillas limpias.
- Bordes y sombras sobrios.
- Tarjetas con propósito, no como única solución de composición.
- Iconografía consistente.
- Fotografía académica auténtica cuando exista autorización.
- Patrones gráficos sutiles inspirados en conocimiento, libros, redes o arquitectura, sin caer en clichés.

Obtén contraste AA como mínimo antes de aceptar cualquier token.

### Animación

Usa Motion de forma selectiva para:

- Entrada del hero.
- Transiciones suaves de navegación.
- Aparición escalonada de bloques.
- Estados de hover y focus.
- Expansión de filtros.
- Feedback de formularios.
- Transiciones entre estados de carga, error, vacío y éxito.

Reglas:

- Respeta `prefers-reduced-motion` globalmente.
- Desactiva parallax, desplazamientos amplios y autoplay cuando el usuario solicite movimiento reducido.
- Prioriza `transform` y `opacity`.
- No bloquees contenido esperando una animación.
- No animes cada elemento.
- Evita fondos de video pesados y carruseles automáticos.
- Mide el impacto sobre Core Web Vitals.

## 12. Arquitectura de información del portal

Implementa inicialmente estas rutas públicas:

```text
/
/biblioteca
/servicios
/servicios/[slug]
/recursos
/catalogo
/tesis
/tesis/[id-o-slug]
/revistas
/noticias
/noticias/[slug]
/eventos
/eventos/[slug]
/preguntas-frecuentes
/buscar
/contacto
/accesibilidad
/privacidad
```

Rutas autenticadas candidatas:

```text
/mi-cuenta
/mi-cuenta/solicitudes
/mi-cuenta/notificaciones
```

Backoffice:

```text
/admin
/admin/contenido
/admin/noticias
/admin/eventos
/admin/recursos
/admin/servicios
/admin/solicitudes
/admin/tesis
/admin/visitas
/admin/analitica
/admin/integraciones
/admin/auditoria
/admin/configuracion
```

Protege las rutas administrativas en servidor y API. Ocultar un enlace no constituye autorización.

## 13. Página principal

La página de inicio debe ser una experiencia completa, no una landing promocional vacía.

Debe contener:

1. Barra institucional o utilitaria.
2. Encabezado principal con navegación, búsqueda e inicio de sesión.
3. Hero con propuesta clara de valor y acceso directo a búsqueda.
4. Acciones rápidas para tareas frecuentes.
5. Bloque de descubrimiento de catálogo y tesis.
6. Servicios principales.
7. Recursos digitales destacados.
8. Tesis o producción académica destacada cuando exista información autorizada.
9. Noticias recientes.
10. Próximos eventos.
11. Horarios, ubicación y estado del servicio.
12. Llamada a contacto o asesoría.
13. Pie de página completo.

No uses lorem ipsum. Si falta contenido definitivo, crea seeds editoriales de desarrollo con textos sobrios, plausibles y marcados en la base como contenido de desarrollo. El frontend debe consumirlos mediante la API; no deben estar incrustados como arreglos dentro de la página.

## 14. Requisitos de las páginas públicas

Cada ruta debe incluir:

- Metadata única.
- Título y descripción.
- Canonical URL configurable.
- Open Graph.
- Estados de carga.
- Estado vacío.
- Manejo de error.
- Navegación de teclado.
- Focus visible.
- Diseño móvil, tablet y escritorio.
- Componentes semánticos.
- Enlaces reales o estados explícitos de “integración pendiente”.
- Instrumentación de eventos respetuosa de la privacidad.

Implementa además:

- `sitemap.xml`.
- `robots.txt`.
- Manifest y favicon sustituibles.
- Página 404 coherente.
- Error boundary.
- Skip link.
- Breadcrumbs donde aporten claridad.
- JSON-LD apropiado para organización, artículos y eventos cuando los datos sean reales.

## 15. Sistema de diseño

Crea en `packages/ui`:

- Tokens de color.
- Escala tipográfica.
- Espaciado.
- Radios.
- Sombras.
- Breakpoints.
- Duraciones y curvas de movimiento.
- Iconografía.
- Estados de focus.
- Variantes de componentes.

Componentes mínimos:

- Button.
- Link.
- Input.
- SearchInput.
- Select.
- Checkbox.
- Dialog.
- Drawer.
- Dropdown.
- Tabs.
- Accordion.
- Breadcrumb.
- Pagination.
- Badge.
- Alert.
- Toast.
- Skeleton.
- EmptyState.
- ErrorState.
- ServiceCard.
- ResourceCard.
- ThesisCard.
- NewsCard.
- EventCard.
- SectionHeader.
- PageHero.
- AppHeader.
- MobileNavigation.
- AppFooter.

No copies componentes sin revisar semántica, accesibilidad, estados, responsive y coherencia visual.

## 16. Backoffice orientado a datos reales

Aunque el desarrollo completo del backoffice corresponde a un hito posterior, la primera fase debe dejar una base funcional para administrar el contenido que consumen las páginas públicas.

Implementa como mínimo en el Hito 1:

- Autenticación local mediante OIDC/Keycloak de desarrollo.
- Rol `content_editor` ficticio de desarrollo.
- CRUD protegido para páginas, noticias, eventos, recursos, servicios y preguntas frecuentes.
- Borradores y publicación.
- Validación de campos.
- Slugs únicos.
- Fechas de publicación.
- Auditoría básica.
- Paginación.
- Filtros.
- Manejo de concurrencia razonable.

No implementes todavía workflows complejos de solicitudes ni analítica completa en el Hito 1.

## 17. Seguridad

Aplica desde el inicio:

- Validación y normalización de entrada.
- Salida codificada por defecto.
- CSP compatible con la aplicación.
- Headers de seguridad.
- CORS explícito.
- CSRF donde aplique.
- Rate limiting.
- Protección de endpoints administrativos.
- Autorización por acción, no solo por rol global.
- Secretos únicamente mediante variables o gestor externo.
- Redacción de CIF, tokens, correos y datos personales en logs.
- Dependencias auditadas.
- Archivos subidos con validación de tipo, tamaño y nombre.
- Mensajes de error sin información interna.
- Auditoría de operaciones críticas.

Incluye un documento `docs/security/threat-model.md` con activos, actores, límites de confianza, amenazas prioritarias y mitigaciones.

## 18. Accesibilidad

Objetivo: WCAG 2.2 AA en flujos principales.

Como mínimo:

- HTML semántico.
- Orden lógico de encabezados.
- Teclado completo.
- Focus visible.
- Contraste AA.
- Nombres accesibles.
- Mensajes de error asociados a campos.
- Áreas táctiles adecuadas.
- Autenticación accesible.
- Alternativas textuales.
- Animaciones compatibles con movimiento reducido.
- Pruebas automáticas con axe.
- Revisión manual de los recorridos principales.

## 19. Rendimiento

Establece presupuestos iniciales:

- Server Components por defecto.
- JavaScript cliente solo para interacción real.
- Imágenes optimizadas y con dimensiones.
- Fuentes autocontenidas o estrategia aprobada.
- Animaciones cargadas de forma diferida cuando sea viable.
- Caché explícita y revalidación documentada.
- Consultas paginadas.
- Evitar N+1.
- Índices para consultas comprobadas.
- Compresión y headers correctos.

No sacrifiques accesibilidad ni consistencia para alcanzar una puntuación artificial.

## 20. Observabilidad y auditoría

Implementa:

- Health endpoints separados para liveness y readiness.
- ID de correlación por solicitud.
- Logs estructurados.
- Métricas de latencia, errores y dependencias.
- Trazas de API, worker e integraciones.
- Estado de conectores.
- Auditoría de creación, edición, publicación y eliminación autorizada.

No incluyas el contenido completo de tokens, contraseñas, CIF, imágenes ni documentos en logs o trazas.

## 21. Entornos

Define:

- `development`.
- `test`.
- `staging`.
- `production`.

`compose.yaml` debe iniciar para desarrollo:

- PostgreSQL.
- Redis.
- Keycloak.
- MinIO si se necesita almacenamiento.
- Mailpit para correo local.
- API.
- Worker.
- Web.

Incluye health checks y volúmenes nombrados. Nunca agregues credenciales reales al repositorio.

## 22. Documentación obligatoria del repositorio

### `README.md`

- Propósito.
- Estado actual.
- Requisitos.
- Instalación.
- Variables.
- Inicio local.
- Pruebas.
- Build.
- Estructura.
- Limitaciones conocidas.

### `AGENTS.md`

- Contexto del producto.
- Reglas no negociables.
- Comandos.
- Arquitectura.
- Convenciones.
- Reglas de seguridad.
- Definición de terminado.

### `docs/PROJECT_BRIEF.md`

- Problema.
- Usuarios.
- Alcance.
- Exclusiones.
- Métricas.

### `docs/architecture/system-context.md`

- Componentes.
- Dependencias.
- Límites de confianza.
- Fuentes de verdad.

### ADR iniciales

- Monorepo modular.
- Next.js y NestJS.
- PostgreSQL para dominios nuevos.
- OIDC para SSO.
- Integración antes que migración masiva.
- Flutter para kiosco.
- PostgreSQL Full Text antes de OpenSearch.

## 23. Hito 1 — Trabajo que debes ejecutar ahora

El objetivo inmediato es entregar la fundación profesional y las páginas públicas principales. No te limites a describirlas.

### 23.1 Fundación

- Inicializa el monorepo.
- Configura pnpm y Turborepo.
- Crea `apps/web`, `apps/api`, `apps/worker`, `apps/kiosk` y `apps/migrator`.
- Deja `apps/kiosk` y `apps/migrator` compilables con arquitectura base, sin fingir que OCR o migración real ya están terminados.
- Configura PostgreSQL, Redis, Keycloak, correo local y almacenamiento local cuando sea necesario.
- Crea `.env.example` completo.
- Implementa health checks.
- Configura lint, formato, tipos, pruebas y CI.

### 23.2 Datos y contenido

- Implementa el esquema inicial de contenido.
- Crea migraciones reales.
- Crea seeds de desarrollo.
- Implementa endpoints públicos de lectura.
- Implementa CRUD administrativo protegido para contenido básico.
- Genera OpenAPI.
- Genera o implementa un cliente tipado para el frontend.

### 23.3 Diseño

- Investiga la identidad pública UAM.
- Documenta decisiones visuales.
- Implementa tokens y componentes.
- Crea navegación responsive.
- Implementa animaciones sobrias y accesibles.
- Revisa contraste y movimiento reducido.

### 23.4 Páginas

Implementa como mínimo:

- Inicio.
- Biblioteca.
- Servicios y detalle.
- Recursos.
- Catálogo en estado de integración claramente diseñado.
- Tesis y detalle alimentados por el proveedor de desarrollo.
- Revistas en estado de integración.
- Noticias y detalle.
- Eventos y detalle.
- Preguntas frecuentes.
- Búsqueda.
- Contacto.
- Accesibilidad.
- Privacidad.
- 404 y error.

Las páginas deben consumir API y base de datos. Los proveedores de catálogo, tesis y revistas pueden utilizar adaptadores de desarrollo claramente aislados hasta recibir APIs reales.

### 23.5 Autenticación

- El portal debe funcionar públicamente.
- Debe existir botón de inicio de sesión.
- Configura Keycloak local por OIDC.
- Protege `/admin` en servidor y API.
- Implementa una sola sesión para las áreas protegidas del sistema nuevo.
- Documenta exactamente qué debe reemplazarse al recibir el IdP UAM.

### 23.6 Backoffice mínimo

- Dashboard inicial.
- Páginas.
- Noticias.
- Eventos.
- Recursos.
- Servicios.
- Preguntas frecuentes.
- Borrador/publicado.
- Auditoría básica.

## 24. Criterios de aceptación del Hito 1

El hito no está terminado hasta que:

1. El proyecto se instala mediante instrucciones reproducibles.
2. El stack local inicia sin pasos ocultos.
3. La página principal y rutas públicas funcionan sin sesión.
4. El login local OIDC funciona una vez y protege el backoffice.
5. El contenido se obtiene mediante API y PostgreSQL.
6. El backoffice permite crear y publicar contenido real de desarrollo.
7. No existen arreglos de datos operativos hardcodeados en las páginas.
8. Todas las rutas tienen estados de carga, vacío y error cuando corresponda.
9. La navegación funciona en móvil, tablet y escritorio.
10. Las animaciones respetan movimiento reducido.
11. Los contrastes principales cumplen AA.
12. Los endpoints están documentados con OpenAPI.
13. Las integraciones ausentes están encapsuladas detrás de interfaces.
14. Ningún adaptador de desarrollo puede activarse silenciosamente en producción.
15. No existen secretos en el repositorio.
16. Lint pasa.
17. Typecheck pasa.
18. Pruebas pasan.
19. Build de web, API y worker pasa.
20. El scaffold de Flutter analiza y compila en el objetivo disponible o documenta con precisión una limitación del entorno.
21. Dockerfiles se construyen.
22. Las páginas principales se inspeccionan visualmente en varios tamaños.
23. Se corrigen errores de overflow, superposición, foco y contraste.
24. README, AGENTS, ADR y preguntas abiertas quedan actualizados.

## 25. Definición de “no es una demo”

Para este proyecto, “no es una demo” significa:

- Persistencia real en PostgreSQL.
- API real.
- Autenticación estándar real en desarrollo.
- Autorización en servidor.
- Backoffice mínimo funcional.
- Integraciones mediante contratos sustituibles.
- Manejo completo de errores.
- Estados vacíos y de carga.
- Pruebas.
- Build reproducible.
- Configuración por entorno.
- Documentación operativa.
- Seguridad y accesibilidad verificadas.

No significa afirmar que la plataforma puede lanzarse sin recibir las APIs, identidad, contenido, infraestructura, permisos y validaciones de la UAM.

El resultado correcto del Hito 1 debe ser **software de producción en construcción, listo para integración institucional**, no una simulación visual.

## 26. Protocolo de verificación

Antes de entregar:

1. Ejecuta instalación limpia si el entorno lo permite.
2. Levanta dependencias.
3. Ejecuta migraciones.
4. Ejecuta seed de desarrollo.
5. Ejecuta lint.
6. Ejecuta typecheck.
7. Ejecuta pruebas unitarias.
8. Ejecuta pruebas de integración.
9. Ejecuta E2E de recorridos principales.
10. Ejecuta build de producción.
11. Revisa visualmente cada página en móvil y escritorio.
12. Revisa teclado, foco y reduced motion.
13. Comprueba que no existan secretos ni datos personales.
14. Comprueba que no se haya implementado lógica de préstamos.
15. Comprueba que el portal público no obligue a iniciar sesión.

No ignores errores para conseguir una salida verde. Corrige la causa o documenta un bloqueo real con evidencia.

## 27. Git y entregas

Haz commits pequeños y coherentes cuando el repositorio lo permita. No mezcles cambios ajenos.

Commits candidatos:

```text
chore: initialize modular monorepo foundation
feat: add content domain and public API
feat: implement UAM library design system
feat: build public library portal pages
feat: add OIDC-protected content backoffice
test: cover public and administrative critical flows
docs: document architecture integrations and open decisions
```

No publiques, despliegues ni abras pull requests sin autorización específica.

## 28. Formato de tu respuesta al finalizar cada hito

Responde en español y comienza por el resultado.

Incluye:

1. Qué quedó funcionando.
2. Qué archivos o módulos principales se crearon.
3. Qué verificaciones ejecutaste y sus resultados.
4. Qué dependencias institucionales siguen pendientes.
5. Qué decisiones asumiste y dónde quedaron documentadas.
6. El siguiente paso exacto recomendado.
7. Un mensaje de commit sugerido si no realizaste el commit.

No enumeres archivos irrelevantes ni ocultes pruebas fallidas.

## 29. Dependencias institucionales que no debes inventar

- URL y contrato del proveedor de identidad UAM.
- Forma exacta de validar CIF y clave.
- API de estudiantes.
- API o servicios habilitados de Koha.
- API o protocolo habilitado de EPrints.
- API o protocolo habilitado de OJS.
- Fuente de estadísticas de préstamos.
- Dominios y certificados.
- Infraestructura de despliegue.
- Política de retención de visitantes.
- Manual oficial de marca y activos autorizados.
- Contenido final aprobado.

Para cada dependencia, crea una entrada clara en `docs/OPEN_QUESTIONS.md` con propietario sugerido, impacto y alternativa temporal de desarrollo.

## 30. Decisión inmediata

Comienza ahora con el Hito 1. Inspecciona el workspace y, si está vacío, construye la fundación y las páginas principales. No esperes las APIs UAM para desarrollar la arquitectura, el diseño, el dominio de contenido y los contratos de integración; tampoco finjas que esas APIs existen.

Al terminar el Hito 1, detente, verifica todo y presenta el resultado antes de iniciar el módulo completo de reconocimiento del carnet o los workflows avanzados.

# FIN DEL PROMPT PARA CODEX

---

## Referencias técnicas oficiales para las decisiones del prompt

- Next.js App Router: https://nextjs.org/docs/app
- Lista de verificación de producción de Next.js: https://nextjs.org/docs/app/guides/production-checklist
- OpenAPI con NestJS: https://docs.nestjs.com/openapi/introduction
- Guards y autorización en NestJS: https://docs.nestjs.com/guards
- PostgreSQL Full Text Search: https://www.postgresql.org/docs/current/textsearch.html
- Prisma Migrate en desarrollo y producción: https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production
- Keycloak y Single Sign-On: https://www.keycloak.org/
- Cámara en Flutter: https://docs.flutter.dev/cookbook/plugins/picture-using-camera
- ML Kit Text Recognition v2: https://developers.google.com/ml-kit/vision/text-recognition/v2
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Accesibilidad de animaciones con Motion: https://motion.dev/docs/react-accessibility
- Estructura de monorepos con Turborepo: https://turborepo.com/docs/crafting-your-repository/structuring-a-repository
- OpenTelemetry para Node.js: https://opentelemetry.io/docs/languages/js/getting-started/nodejs/

