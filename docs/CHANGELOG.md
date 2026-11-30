# Registro de cambios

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
