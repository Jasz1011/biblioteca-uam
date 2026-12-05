# Registro de cambios

## 2026-12-04 — BiblioUAM: catálogo de registros publicados

- Se retiraron el catálogo ilustrativo, sus datos de arranque y la ruta de su PDF.
  BiblioUAM solo utiliza metadatos publicados de PostgreSQL.
- La gestión editorial permite publicar la carrera y un enlace a la ficha oficial de Acervo UAM.
  Se verificaron cinco fichas reales de tesis en la instalación local, sin duplicar sus PDF.

## 2026-12-04 — Gestión editorial persistente de BiblioUAM

- Se reemplazó la demostración en memoria por expedientes, archivos privados e historial
  persistentes en PostgreSQL, con permisos comprobados por la API.
- El flujo permite crear, editar, revisar, publicar y retirar fichas. Las correcciones
  preservan la versión pública hasta aprobar y publicar el reemplazo.

## 2026-12-04 — Fase 3 de BiblioUAM: propuesta de revisión y publicación

- Se documentaron las transiciones por versión, la separación de permisos, la auditoría y los
  casos de aceptación de publicación y retirada. No se habilitaron acciones editoriales.

## 2026-12-04 — Fase 2 de BiblioUAM: propuesta de fichas y carga privada

- Se documentaron los campos por tipo, las reglas propuestas de duplicados y las condiciones
  para un piloto de carga privada. No se agregaron funcionalidades de escritura.

## 2026-12-04 — Revisión del inventario BiblioUAM

- El inventario local de solo lectura filtra fichas publicadas por PDF vinculado y por
  faltantes básicos de metadatos. Cada fila identifica los campos que requieren revisión.
- Las estadísticas de publicados enlazan a las fichas correspondientes por tipo, año, área,
  PDF o metadatos. Los borradores siguen visibles solo como totales agregados.

## 2026-12-03 — Endurecimiento de dependencias y configuración previo a publicación del repositorio

- Se actualizó `next` (`16.3.1` → `16.5.0`) y `zod` (`^4.1.13` → `^4.6.7`), y se añadieron
  `overrides` de parches compatibles en `pnpm-workspace.yaml` (`body-parser`, `cross-spawn`,
  `deepmerge-ts`, `effect`, `fast-uri`, `js-yaml`, `multer`, `mysql2`, `proxy-addr`, `qs`,
  `sharp`, `source-map-js`), reduciendo `pnpm audit --prod` de 51 avisos (7 críticos, 20 altos) a
  **0 vulnerabilidades conocidas**.
- Se restringió la exposición de Swagger (`/api/docs`) en `apps/api/src/main.ts` a entornos
  distintos de `production` y se retiró la IP local heredada `192.168.56.1` de `allowedDevOrigins`
  en `apps/web/next.config.ts`.

## 2026-12-03 — Cierre de calidad CI previo a defensa (Prettier y ESLint)

- Se corrigió el formato Prettier en los 21 archivos señalados por GitHub Actions (más el final de
  línea LF en `apps/api/src/app.module.ts`) sin alterar diseño visual, textos aprobados ni alcance
  funcional.
- Se resolvieron 21 errores de ESLint (`@typescript-eslint/no-unsafe-*` y
  `@typescript-eslint/no-unnecessary-type-assertion`) en
  `apps/api/src/modules/access/thesis-document.test.ts` (17),
  `apps/web/components/database-rail.test.tsx` (2),
  `apps/web/components/home-news-events.tsx` (1) y `apps/web/lib/thesis-workbench.ts` (1),
  conservando intactas todas las pruebas y aserciones.

## 2026-12-02 — Colección BiblioUAM e inventario conectado

- BiblioUAM distingue tesis, libros y revistas. La migración conserva las fichas anteriores
  como tesis; el catálogo filtra y pagina en PostgreSQL sin incluir borradores ni semillas.
- El inventario local de solo lectura consulta la API con permiso bibliotecario explícito.
  Sus estadísticas muestran fichas por tipo y estado, publicados por área y año y cobertura
  de PDF vinculado. Los borradores solo se cuentan; no se muestran sus fichas.

## 2026-12-02 — Preparación diferida de «BiblioGuía UAM» (deshabilitada por defecto para próxima entrega)

- Se reservó la implementación del asistente `BiblioGuía UAM` como funcionalidad diferida para una
  entrega posterior:
  - En `apps/api` (`AssistantModule`) y en `apps/web` (`/api/assistant/*`), los endpoints quedan
    deshabilitados por defecto mediante `ASSISTANT_ENABLED=false` (responden `404` mientras el flag
    no esté activo).
  - Se retiraron de la interfaz pública todos los botones y activadores visibles (botón de cabecera,
    opción móvil, lengüeta lateral, panel y atajo `Ctrl+K`), conservando exactamente el diseño
    público aprobado.
  - Se sincronizó `AssistantService` con el nuevo campo `materialType` (`THESIS`, `BOOK`, `JOURNAL`)
    y `keywords` del catálogo unificado BiblioUAM para cuando se habilite en el futuro.
  - Se añadieron pruebas unitarias en `apps/api/src/modules/assistant/assistant-knowledge.test.ts` y
    variables documentadas en `.env.example` y `compose.yaml`.

## 2026-12-02 — Tipografía institucional UAM en el titular de portada

- Se retiraron el estilo cursivo, el degradado de texto y el arco decorativo en `CampusHero`,
  sustituyéndolos por un bloque tipográfico recto en Montserrat alineado a la identidad visual
  UAM (`BIENVENIDO A LA` con filetes finos, `Biblioteca UAM` en contraste de tinta profunda y
  turquesa institucional, y subtítulo `PABLO ANTONIO CUADRA`).

## 2026-12-02 — Rediseño interactivo de Noticias y eventos UAM en portada y `/noticias`

- En la portada (`/`), se reemplazó la caja estática de cuadros vacíos y la lista sin fotos por
  `HomeNewsEvents`: un calendario mensual real e interactivo (navegación de meses, selección de
  días, indicador real de hoy en horario de Managua y enlace a `/eventos`) acompañado de una
  vitrina editorial interactiva con las 5 fotografías reales de las noticias oficiales de
  Biblioteca UAM y sus enlaces a `uam.edu.ni`.
- También se renovó `/noticias` con portada editorial, filtro instantáneo, fotografías reales y
  soporte intacto para publicaciones de API (RF-06).

## 2026-12-02 — Cabecera alineada a los cinco ítems del sitio original

- Se retiraron `Noticias` y `Eventos` de la barra de navegación superior de `SiteHeader` para
  conservar exactamente los cinco bloques del menú oficial (`Nosotros ▾`, `Búsqueda ▾`,
  `Boletines y estadísticas`, `Repositorio institucional ↗` y `Catálogo bibliográfico ↗`).
  Las rutas `/noticias` y `/eventos` permanecen activas y accesibles desde la portada (RF-06/RF-07).

## 2026-12-01 — Acceso público directo a Acervo UAM

- Por confirmación explícita del responsable, los enlaces a **Acervo UAM** (`Repositorio` en
  cabecera, tarjeta de portada, pie de página y sección inferior de `/bibliouam`) abren
  directamente `https://acervo.uam.edu.ni/` como destino externo público identificado sin exigir
  sesión. Las bases por suscripción y los PDFs de tesis en R2 mantienen autenticación OIDC y
  comprobación API de `portal:access`.

## 2026-12-01 — Rediseño visual e interactivo de Boletines y estadísticas (`/boletines-y-estadisticas`)

- Se incorporaron las 9 portadas oficiales de los boletines bibliográficos (2022–2024), se
  corrigieron los rótulos de las ediciones de 2024 según sus portadas reales (`II trimestre 2024`
  con su PDF oficial y `III trimestre 2024` con su portada en archivo) y se indicó el tamaño real
  de cada PDF antes de abrir el enlace externo.
- Se integraron localmente las 11 infografías reales de estadísticas (enero–junio 2026 y
  julio–noviembre 2025) en un pabellón oscuro de exposición con selector por semestre, modo
  «Exhibición» en coverflow de tres láminas sin scroll atrapado, modo «Mosaico» de afiches,
  lightbox a pantalla completa con zoom (`100 %`, `145 %`, `190 %`), teclado y descarga directa.

## 2026-12-01 — Unificación de BiblioDrive y Tesis en BiblioUAM (`/bibliouam`)

- Se consolidaron el antiguo apartado de `BiblioDrive` y el catálogo de `Tesis` bajo el nombre
  unificado **BiblioUAM** en `/bibliouam` y `/bibliouam/[slug]`, conservando exactamente el diseño
  aprobado de libros por facultad, paginación y control de acceso a documentos sin rediseñar la vista.
- `/bibliodrive`, `/tesis` y `/tesis/[slug]` redirigen permanentemente a `/bibliouam` (y su ficha
  correspondiente). Se actualizaron cabecera (dejando exactamente los 2 desplegables `Nosotros` y
  `Búsqueda` con `BiblioUAM`, y `Repositorio` directo a Acervo UAM), portada, pie, sitemap y
  búsqueda pública.

## 2026-12-01 — Rediseño interactivo de Bases de datos en acceso abierto (`/busqueda`)

- Se rediseñó `/busqueda` conservando literalmente el texto introductorio oficial y las nueve
  áreas del conocimiento de `https://biblioteca.uam.edu.ni/busqueda/`, incorporando los 41
  recursos externos reales con sus 41 logos oficiales locales en `public/images/uam-library/open-access/`
  y su dominio externo visible (corrigiendo el espacio `%20` en SpringerOpen y Biblioteca Virtual
  Miguel de Cervantes).
- Se incorporó un pabellón en turquesa UAM con vitrina cinética de doble carril de logos reales,
  buscador integrado (atajo `/`), mosaico de las 9 disciplinas con vista previa de logos reales,
  tarjetas con iluminación reactiva al puntero, cambio rápido entre áreas y vista completa,
  respetando `prefers-reduced-motion` y WCAG 2.2 AA.

## 2026-12-01 — Submenús desplegables en cabecera y textos completos de Nosotros

- Se incorporaron los textos institucionales íntegros de Misión y Visión en `/biblioteca`,
  sustituyendo los fragmentos recortados y conservando la composición aprobada de «Entre estantes».
- Se actualizaron la barra de navegación superior y el menú móvil en `SiteHeader` con submenús
  desplegables accesibles por puntero, toque y teclado (`Nosotros`, `Búsqueda` y `Repositorio`),
  además de los accesos directos a `Boletines`, `Catálogo` (destino externo identificado),
  `Noticias` y `Eventos`.

## 2026-12-01 — Corrección de contenido en Nosotros

- Se retiraron las paráfrasis de Misión y Visión. Ahora aparecen fragmentos literales
  identificados, con enlaces al texto íntegro de cada declaración en Biblioteca UAM.
- Se cotejaron los datos del equipo con la ficha publicada y se corrigieron las denominaciones
  de formación. Sin cambios en la composición ni en las interacciones.

## 2026-12-01 — Entre estantes en la ruta pública de Nosotros

- Se activó el diseño aprobado en `/biblioteca`, con sus animaciones, fotos y fichas del equipo.
  La URL anterior de la vista previa redirige a la página pública en todos los entornos.
- Misión y Visión conservan las síntesis identificadas y los enlaces a los textos oficiales.
  Los párrafos literales quedan pendientes de contar con el material institucional para reutilizar.

## 2026-12-01 — Entre estantes: vista previa de Nosotros

- Vista local separada con apertura fotográfica al desplazarse, lectura visual de Misión,
  fotografía de Visión y fichas del equipo seleccionables con toque, clic o teclado.
- La vista comparte los contenidos de `/biblioteca`, no sustituye su diseño y no se indexa.
  En producción su URL lleva a la página oficial del portal.

## 2026-11-30 — Refinamiento visual de Nosotros

- Portada panorámica con el título superpuesto, Misión y Visión sin tarjetas y directorio
  en filas con retratos y contacto. Se mantienen los textos, destinos y fichas desplegables.
- Los cambios se limitan a `/biblioteca` y no añaden dependencias.

## 2026-11-30 — Nosotros: diseño editorial y equipo bibliotecario

- `/biblioteca` combina fotografía institucional, índice de secciones y un directorio con
  retratos, cargos, correos, extensiones y formación tomada de la ficha pública.
- Misión y Visión desarrollan las ideas de la página original en síntesis identificadas,
  con acceso al texto íntegro de cada declaración en Biblioteca UAM.
- Verificada en escritorio y móvil, con teclado y movimiento reducido. Portal restante intacto.

## 2026-11-30 — Vista previa de Modelo y Reglamento

- `/modelo-y-reglamento` presenta los dos documentos oficiales en una estantería. La vista
  previa usa los PDF originales, permite hojear, elegir página y ampliar, y conserva la
  descarga y el enlace a Biblioteca UAM. No requiere sesión. Sin cambios al resto del portal.
- PDF.js se carga al abrir el lector. Se verificaron las páginas escaneadas del Modelo,
  la lectura en móvil y escritorio, la descarga y la recuperación ante indisponibilidad.

## 2026-11-30 — Contenido de las fuentes públicas de Biblioteca

- Portada y Noticias comparten las cinco entradas del archivo, con sus destinos originales.
  Material bibliográfico recupera los tres tutoriales de UAM y los nombres de sus siete guías.
- Boletines enlaza las once infografías y las nueve fichas. BiblioDrive muestra las secciones
  de libros y tesis, sin copiar archivos ni conceder permisos sobre Google Drive.
- Nosotros incorpora datos de la ficha pública del equipo y fragmentos con enlaces a Misión
  y Visión. Se mantiene la primera presentación de elementos con movimiento reducido sin
  discrepancias de hidratación. No se rediseñó la web ni se tocaron los accesos de Tesis y bases.

## 2026-11-30 — Fidelidad editorial en tres entregables locales

- Destinos correctos para catálogo, modelo y reglamento; excepción de renovación de literatura
  según el reglamento; siete guías originales en Material bibliográfico.
- Portada y navegación sin directorios estáticos redundantes, lemas promocionales ni marcas
  de fechas sin datos. Bases por suscripción y Tesis conservan diseño y protección. Acervo UAM
  se identifica por separado. Se retiraron seis archivos de las experiencias obsoletas.
- Áreas y documentos contrastados en Acceso abierto, Boletines y BiblioDrive; fuentes originales
  para Noticias, Eventos y Nosotros. Los destinos no confirmados quedan pendientes de Biblioteca.
- Validación explícita de DTO públicos en desarrollo y compilación; estados distintos para
  sección vacía e indisponible. Sin cambios de esquema, datos, R2, OIDC o backoffice.

## 2026-11-30 — Auditoría de fidelidad institucional

- Informe con 45 hallazgos, prioridades, fuentes y matriz de rutas:
  `AUDITORIA_CONTENIDO_INSTITUCIONAL.md`. Distingue páginas añadidas, contenido real alterado,
  destinos incompletos y funciones nuevas requeridas por la tesis.
- Revisión ampliada a los 28 patrones de página fuera del backoffice, 64 fichas de muestra,
  32 rutas del sitio original y 114 URL principales. Confirmados destino incorrecto de catálogo,
  enlace antiguo al reglamento, discrepancia de FAQ y fallos de búsqueda/noticias.
- Comprobados el inicio OIDC local, la denegación sin permiso, el retorno al recurso y la
  descarga firmada del PDF común de muestra. No acredita integración institucional.
- Correcciones y retiradas propuestas, no ejecutadas. Sin cambios de diseño, código, datos,
  autenticación o infraestructura. Backoffice pospuesto; ajustes previos de tesis preservados.
- Comprobaciones de lectura en navegador y endpoints públicos; sin typecheck/build ni suites
  por tratarse de auditoría documental. Sin commit ni push.

## 2026-11-30 — Sello de facultad en el detalle de tesis

- Solo en el libro de la ficha: símbolo ampliado de 48 px a 92–128 px, alineado al margen
  izquierdo y centrado verticalmente, con marco blanco y relieve discreto. Sin invadir «TESIS».
- Miniaturas, listado, paginación, metadatos y permisos sin cambios.
- Typecheck/build aprobados. Edge verifica Medicina/Derecho a 1440, 390 y 320 px: margen
  izquierdo de 32 px, imagen íntegra y sin solapamiento ni desbordamiento; sin errores JS.

## 2026-11-30 — Resaltado interactivo y paginación de tesis

- Se elimina el destacado fijo de la primera tesis. Cada fila conserva el libro y se resalta
  con el tono suave de su facultad al pasar el mouse o recibir foco de teclado, sin redimensionar.
- Paginación de ocho resultados: rango visible, página activa, números, separadores y anterior/
  siguiente. Búsqueda, carrera, año y limpieza reinician la página; el cambio de página lleva
  foco y desplazamiento al encabezado, respetando movimiento reducido.
- Verificación focalizada en Edge: las 64 fichas se recorren exactamente una vez, límites,
  filtros, vacío, reset, hover, teclado y controles a 320/390 px; sin errores JavaScript.
- Paginación visual sobre la respuesta actual, sin cambios de API ni permisos. La consulta
  paginada en servidor sigue siendo necesaria antes de operar con miles de registros reales.

## 2026-11-30 — Identidad de las tesis por facultad

- A petición del usuario, el fondo azul oscuro del primer registro se sustituye por marfil
  suave (#fff6ee), con texto oscuro legible. Ningún cambio de distribución o animaciones.
- Se conserva el diseño anterior de libros, listado, primer registro destacado, textos y
  animaciones. Únicamente cambia el color del libro por facultad y se añade su símbolo junto
  a «TESIS», también en el libro de la ficha. La propuesta intermedia de tarjetas fue rechazada
  y retirada, sin publicarse.
- Seis SVG ligeros derivados de las formas de los PNG entregados en `facultades_logos`, sin
  cuadriculado ni modificación de los originales. Son derivados de interfaz, no maestros
  vectoriales oficiales certificados por Comunicación.
- Mapeo explícito por metadatos de facultad, sin reclasificar tesis. Un área desconocida conserva
  identidad neutra. El responsable confirmó que Humanidades/Comunicación comparte el símbolo
  de Marketing; se aplica sin cambiar el nombre de la facultad en los registros.
- Portada del portal, autenticación, permisos API, datos y documentos sin modificaciones.
- Typecheck, build y 11 casos focalizados aprobados; revisión Edge de catálogo y ficha a 1440 y
  390 px, filtros carrera/año, enlace protegido conservado y sin errores JavaScript.

## 2026-11-30 — Restricción del inventario a personal bibliotecario

- Corregido el acceso que antes aceptaba cualquier sesión local: `/gestion/tesis` ahora exige
  confirmación API de `theses:inventory:read`, independiente de `portal:access`.
- API: 401 sin token y 403 sin permiso; la web no renderiza el inventario ante denegación,
  respuesta inválida, sujeto distinto o indisponibilidad. Mensaje específico para estudiantes.
- Cuenta bibliotecaria separada de prueba y aprovisionador local idempotente; ningún permiso
  otorgado al estudiante, sin credenciales versionadas ni cambios en PostgreSQL/R2.
- Keycloak local emite el permiso solo por asignación explícita; no hay un scope administrativo
  opcional que cualquier estudiante pueda solicitar. Contrato productivo pendiente de UAM.
- Typecheck, build y 30 casos focalizados aprobados; Edge confirma estudiante bloqueado por URL,
  personal autorizado, catálogo público disponible y API anónima 401.
- Una salida de diagnóstico incluyó accidentalmente una clave R2 local. Se informó al usuario
  para revocación y sustitución; no se incorporó a archivos versionables ni se da por rotada.

## 2026-11-30 — Inventario de tesis: primera entrega visual

- Espacio local `/gestion/tesis`, separado del portal y con identidad UAM; sin rediseñar páginas públicas.
- Inventario ficticio de 64 fichas, filtros combinables, ordenación y paginación; ficha lateral modal
  con Escape, recuperación de foco y conservación de la consulta.
- Resumen calculado sobre las mismas fichas, con acceso a registros por estado, carrera o ausencia
  de documento. El PDF compartido se cuenta una sola vez; no se simulan lecturas ni descargas.
- Acceso mediante identidad validada por API, flag explícito y entorno local; 404 en producción.
  No confiere permisos administrativos, no agrega escrituras ni cambia PostgreSQL o R2.
- Campos, circuito y capacidades propuestos en `THESIS_BACKOFFICE_HANDOFF.md`; aprobación y
  asignación institucional pendientes antes de habilitar operaciones reales.
- Verificación: typecheck y build aprobados; 10 casos focalizados y recorrido en Edge a 1440 y
  390 px (OIDC, filtros, páginas, modal/foco, resumen, vacío y navegación pública), sin errores JS.

## 2026-11-30 — Colección local de muestra con un PDF común

- 64 fichas ficticias, siete carreras y años 2021–2026; avisos de muestra en listado y detalle.
- Fixtures compartidos entre web y API, sin insertar ni publicar registros institucionales.
- PDF propio de dos páginas, sin datos personales ni contenido académico de terceros, cargado
  una sola vez en R2 de pruebas. GET firmado 200 y archivo idéntico; S3 sin firma rechazado.
- Endpoint de muestra protegido por OIDC/portal:access y habilitación explícita en desarrollo;
  NODE_ENV=production lo desactiva incluso si el flag está activo. Sin acceso público al PDF.
- Se excluyeron archivos .env y artefactos locales del contexto de construcción Docker.
- Typecheck, build y 22 casos focalizados aprobados. En Edge se verificaron las 64 fichas,
  filtros y detalle, login OIDC local, permiso API y descarga del PDF de R2 idéntica al original.
- Se detuvo solamente el contenedor antiguo de API y se inició pnpm dev (web 3000/API 4000).
  PostgreSQL, Redis y Keycloak siguen en Docker; no se modificaron datos ni volúmenes.

## 2026-11-30 — Conexión y acceso protegido a documentos R2

- Comprobación real de acceso al bucket mediante variables locales, sin divulgar credenciales.
- Migración aditiva documentKey aplicada localmente; fuentes externas existentes conservadas.
- PDF R2: control OIDC y portal:access en API, filtro PUBLISHED/no seed, comprobación HEAD,
  enlace firmado de 60 segundos y retorno comprensible ante 401, 403, 404 o indisponibilidad.
- Metadatos públicos por lista explícita de campos; sin claves de objetos ni firmas. Botón
  existente identifica el destino R2 sin rediseño ni modificación de layout.
- Sin cargas, publicaciones automáticas ni backoffice. Descarga real pendiente de PDF autorizado.
- Verificación: conexión R2 de solo lectura, migración local, typecheck y build aprobados;
  34 casos focalizados (20 API/almacenamiento y 14 gateway web), con identidad HTTP de prueba.

## 2026-11-30 — Preparación de almacenamiento privado R2

- El usuario seleccionó R2 para documentos. Se preparó cliente S3, configuración exclusiva del
  servidor y comprobación manual de solo lectura con storage:check.
- El conector permite preparar descargas de 60 segundos. No está expuesto por una ruta;
  su integración exige comprobar publicación y autorización API previamente.
- Todavía no existen cuenta, bucket ni credenciales. No se conectó una cuenta real, no se
  migraron tesis, no se implementó backoffice y no se modificó el diseño ni las rutas actuales.
- Typecheck, build y 12 casos focalizados sin red aprobados. storage:check confirma el rechazo
  esperado por variables ausentes; falta comprobar una cuenta real.

## 2026-11-27 — Paquete para arte institucional del home

- Se completó la carpeta de entrega con capturas anónimas en seis tamaños, secciones de portada,
  medidas reales, SVG por capas, plantillas, fotografías y logotipos de referencia.
- Se prepararon guía técnica, ficha PDF revisada visualmente y ficha HTML con capas activables.
- Se distinguieron las medidas del escenario de las de la interfaz, las restricciones actuales
  de la rama superior y las propuestas móviles que requerirían integración posterior.
- El responsable comunica la aprobación del proyecto por Biblioteca; el arte definitivo debe
  producirlo y aprobarlo su equipo. No se modificó el home ni se publicó el paquete en GitHub.

## 2026-11-26 — Ciclo de identidad y acceso

- Perfil privado y validación API de identidad, independientes del permiso de acceso a colecciones;
  la cabecera consulta estado real y enlaza al perfil.
- Transacciones OIDC de un uso en Redis, sesión limitada por ambos tokens, rotación de sesión,
  correo solo verificado y distinción entre identidad ausente y servicio no disponible.
- Logout por POST de mismo origen con revocación local; rutas privadas sin caché.
- Nueva migración de política explícita para recursos: conserva los públicos existentes, restringe
  por defecto los nuevos y omite destinos restringidos en respuestas públicas.
- La colección ilustrativa de tesis queda desactivada por defecto y solo puede habilitarse
  explícitamente en desarrollo; no sustituye contenido institucional.
- Política, comprobaciones y límites de los proveedores externos en ACCESS_POLICY.md.
- Verificación final: typecheck, build, 42 pruebas focalizadas y recorridos locales de login,
  perfil, permiso denegado y cierre de sesión aprobados.

## Acceso institucional · ficha de lector

- El fondo incorpora un libro abierto con una rama prensada y un detalle de encuadernación en las esquinas, dibujados en SVG.

- El formulario nativo de Keycloak pasa a una sola ficha con marca de la Biblioteca, sin foto ni panel lateral. En Edge local, a 320 y 1440 px, se comprobó que el botón queda visible, no hay desborde horizontal y funciona el control de visibilidad de contraseña.

## 2026-11-24 — Acceso protegido a tesis y rediseño de identidad

- Se centralizó la comprobación de sesión y del permiso `portal:access` para bases suscritas,
  Acervo UAM y documentos de tesis, conservando públicos los metadatos y fichas.
- Los destinos de tesis se resuelven desde la API después de autorizar y solo se permiten enlaces
  HTTPS del dominio configurado para el repositorio; una URL ajena se rechaza.
- Los errores de autenticación conservan el recurso original para reintentar y muestran estados
  claros para sesión expirada, falta de permiso, configuración, identidad y servicio no disponible.
- La pantalla local de Keycloak eliminó la fotografía de estanterías y adoptó una composición
  arquitectónica UAM sin imágenes decorativas, con formulario de CIF en una sola columna y estados
  accesibles de foco, error, presión y desactivación.

## 2026-11-22 — Experiencia editorial para el repositorio público de tesis

- Se reconstruyó `/tesis` como un catálogo editorial responsive con búsqueda local, filtros por
  área académica y año, recuento accesible de resultados y fichas bibliográficas individuales.
- Cuando la API no devuelve registros institucionales publicados, se muestra una colección
  ilustrativa identificada una vez en el contexto del catálogo. Las tarjetas muestran carrera y
  conservan la apariencia operativa del sistema; sus fichas no enlazan documentos, no se indexan
  y no se presentan como tesis ni autorías reales de la UAM.
- Una indisponibilidad de la API ya no activa datos ilustrativos: muestra un error recuperable y
  permite reintentar la consulta.
- Los registros reales continúan proviniendo exclusivamente de la API pública; se excluyen los
  marcados `isDevelopmentSeed` y el acceso a Acervo UAM identifica el destino externo.
- `typecheck` y `build` finalizaron correctamente.

## 2026-11-22 — Revisión de la portada ilustrada antes de publicación

- Se conservó la composición visual del rediseño y se corrigieron etiquetas que prometían
  funciones fuera del alcance: la búsqueda se presenta como integrada, sin atribuirle IA, y el
  acceso a tesis describe metadatos públicos y enlaces institucionales disponibles.
- El parallax del escenario actualiza variables CSS sin provocar un renderizado de React por cada
  movimiento del puntero y se limita a mouse.
- El carrusel de bases suscritas completa el recorrido circular también desde el control
  `Siguiente`; se reforzaron foco visible, identificación de enlaces externos y movimiento
  reducido.
- La prueba focalizada del carrusel, `typecheck` y `build` finalizaron correctamente.

## 2026-11-16 — Carrusel editorial azul limpio para Bases de datos por suscripción

- Se rediseñó exclusivamente la sección de **Bases de datos por suscripción** en portada (`/`)
  mediante tarjetas verticales en gama azul UAM sobre lienzo celeste suave punteado
  (`apps/web/components/database-rail.tsx`, `apps/web/app/globals.css`), con vitrinas de portada
  ampliadas y carga inmediata (`loading="eager"`, `unoptimized`) para todos los logotipos.
- Se implementó deslizamiento con física de resorte en `motion/react` (`motion.li`) por cada paso
  de flechas (`Anterior`, `Siguiente`), clic en tarjetas laterales, puntos selectores y teclado
  (`ArrowLeft`, `ArrowRight`, `Home`, `End`), conservando las rutas protegidas
  (`/api/access/resources/[id]` y `/api/auth/login?returnTo=/recursos`).
- Se añadieron pruebas de componente en `apps/web/components/database-rail.test.tsx` y
  `apps/web/vitest.config.ts`.
- Se permitió el origen local de red `192.168.56.1` en `allowedDevOrigins` (solo `next dev`), ya
  que Next.js bloqueaba los chunks de JavaScript cliente desde esa IP y la portada quedaba sin
  hidratar (botones y autoplay inactivos).
- El carrusel avanza solo cada 3,5 s mientras el usuario no tenga el cursor o el dedo sobre las
  tarjetas; el botón de pausa lo detiene. Con movimiento reducido del sistema sigue avanzando,
  pero sin animación de deslizamiento.

## 2026-11-16 — Rediseño creativo integral de portada e integración con el escenario vectorial UAM

- Se rediseñó la portada pública (`/`) integrando el emblema de bienvenida (`Bienvenido a la Biblioteca UAM`)
  y el buscador traslúcido en cristal turquesa (`Todo`, `Catálogo`, `Servicios`, `Recursos digitales`)
  en el claro del cielo del escenario ilustrado vectorial (`01-suelo.svg`, `02-cesped-y-arboles.svg`,
  `03-edificios-y-monumento.svg`), sin colisionar con el follaje superior.
- Se reconstruyó el cuerpo de la página principal con una pasarela flotante superpuesta al hero,
  una composición editorial asimétrica con póster fotográfico para el **Acervo UAM** (`/tesis`) y
  vitrinas gráficas para el **Portal de Revistas Científicas UAM** (`/revistas`), **BiblioDrive**
  (`/bibliodrive`) y **Acceso Abierto** (`/busqueda`), además de la bóveda digital de bases por
  suscripción, el pabellón de servicios con brújula del lector, tarjetas editoriales de noticias y
  el escenario panorámico del Club de Lectura UAM.

## 2026-11-03 — Trazabilidad de la versión casi final de tesis

- Se incorporaron RNF-01 a RNF-10 con criterios medibles y dependencias institucionales explícitas.
- Se añadieron la matriz de trazabilidad y el plan mínimo de evidencia técnica y con usuarios.
- La API ahora valida slugs, paginación y consultas opcionales antes de acceder a persistencia.
- Las nuevas referencias de tesis quedan en `DRAFT` por defecto mediante una migración nueva.
- La especificación E2E del carrusel refleja que las bases suscritas pasan por autenticación y
  autorización antes de abrir el proveedor; el diseño público no cambió.
- Los scripts raíz de `typecheck` y `build` recorren el workspace mediante Corepack, evitando la
  dependencia accidental de un ejecutable global de pnpm en Windows.

## 2026-10-16 — Acceso local por CIF e identidad visual

- El fixture OIDC dejó de almacenar usuario y contraseña en el realm: ahora se aprovisiona desde
  variables del `.env` local ignorado por Git.
- La pantalla de Keycloak usa CIF, contraseña, logo, fotografía y paleta de la Biblioteca UAM con
  composición responsiva y foco visible.

## 2026-10-16 — Reparación del flujo OIDC local

- Se alinearon los scopes solicitados con el realm de desarrollo y se añadieron los claims mínimos
  de identidad y sujeto requeridos por la web y la API.
- `portal:access` quedó como permiso opcional explícito, permitiendo distinguir 401, 403 y acceso
  autorizado.
- Se corrigió la inyección de `Reflector` en el guard de permisos y el callback ahora registra la
  causa segura de errores del proveedor en vez de confundirlos con una transacción inválida.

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
