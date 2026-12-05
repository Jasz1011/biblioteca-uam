# Entrega y continuidad

Última actualización: 4 de diciembre de 2026.

## Estado

### Cierre de calidad CI previo a defensa (3 de diciembre de 2026)

- Se normalizó el formato Prettier en los archivos versionados y se resolvieron 21 errores de
  ESLint con tipado explícito (17 en `thesis-document.test.ts` y 4 aserciones redundantes en
  `apps/web`), sin modificar diseño visual, alcance funcional ni deshabilitar pruebas.
- Se actualizaron `next` a `16.5.0`, `zod` a `^4.6.7` y los `overrides` de seguridad en
  `pnpm-workspace.yaml` (`pnpm audit --prod`: 0 vulnerabilidades conocidas); se limitó Swagger
  (`/api/docs`) a entornos no productivos y se limpió `allowedDevOrigins` en `next.config.ts`.
- Comprobaciones locales aprobadas sobre la revisión de cierre: `pnpm audit --prod` (0),
  `prettier --check`, `eslint` (9/9 paquetes), `typecheck` (9/9 paquetes), `vitest` (128 pruebas
  ejecutadas / 127 únicas en 20 archivos fuente) y `build` (9/9 paquetes).

### BiblioUAM: inventario bibliográfico conectado

- Entrega de consulta: filtros combinables de PDF y metadatos, detalle de faltantes en la tabla
  y navegación directa desde los conteos de publicados. Los totales de borradores no abren fichas.
- El catálogo distingue tesis, libros y revistas. Las fichas publicadas son de consulta pública;
  el acceso a sus PDF privados conserva el mismo control OIDC.
- `/gestion/tesis?vista=estadisticas` consulta PostgreSQL y excluye datos ficticios. Sigue
  restringido a un piloto local de solo lectura con permiso `theses:inventory:read`.
- Aplicar la migración aditiva antes de arrancar la versión actual de la API. Los registros
  existentes mantienen sus identificadores, estado y documentos. Ver [inventario](THESIS_BACKOFFICE_HANDOFF.md).

### BiblioGuía UAM — Preparación diferida (deshabilitada por defecto)

- Por decisión del responsable, la funcionalidad de IA queda deshabilitada para una entrega
  próxima: no se muestra ningún botón, lengüeta ni panel en la interfaz pública, y los endpoints
  `/api/v1/assistant/*` y `/api/assistant/*` responden `404` mientras `ASSISTANT_ENABLED` no sea
  `"true"` (por defecto `false` en `.env.example` y `compose.yaml`).
- El código permanece listo y sincronizado con el catálogo unificado (`THESIS`, `BOOK`, `JOURNAL` y
  `keywords`) en `apps/api/src/modules/assistant/` y `apps/web/components/biblio-guia/` para su
  activación posterior.

### Noticias y eventos UAM en portada (`/`) y `/noticias`

- En `CampusHero`, el titular principal usa Montserrat recta institucional (`BIENVENIDO A LA` /
  `Biblioteca UAM` / `PABLO ANTONIO CUADRA`) sin cursivas, degradados artificiales ni arco
  decorativo, conservando la composición y el arte ilustrado del campus.
- La sección 5 de la portada (`HomeNewsEvents`) sustituye los cuadros vacíos y la lista de texto
  por un calendario mensual real navegable (`America/Managua`, sin marcar eventos ficticios) junto
  a una vitrina interactiva de las 5 notas oficiales con sus fotografías reales descargadas en
  `apps/web/public/images/uam-library/noticias/`.
- `/noticias` comparte las mismas fotografías reales en formato gaceta con nota protagonista,
  filtro instantáneo y soporte intacto para publicaciones dinámicas de API (RF-06).

### Boletines y estadísticas (`/boletines-y-estadisticas`)

- Hemeroteca visual con las 9 portadas oficiales de boletines (2022–2024), filtro animado por año,
  etiquetas fieles a las portadas reales (`II trimestre 2024` enlazado a su PDF de 76.4 MB y
  `III trimestre 2024` identificado como portada en archivo) y tamaño real visible por PDF.
- Pabellón oscuro de exhibición para las 11 infografías oficiales (I semestre 2026 y II semestre 2025) con conmutador de semestre, modo «Exhibición» (coverflow de tres láminas con lámina
  central completa y barra flotante inferior), modo «Mosaico» de afiches y lightbox en pantalla
  completa con zoom (`100 %`–`190 %`), teclado y descarga. Sin nuevas dependencias.

### BiblioUAM (`/bibliouam`): unificación de BiblioDrive y Tesis

- El catálogo aprobado antes ubicado en `/tesis` pasa a llamarse **BiblioUAM** (`/bibliouam` y
  `/bibliouam/[slug]`) y sustituye al antiguo enlace de `BiblioDrive`, conservando intactos su
  diseño visual, portadas por facultad, filtros, paginación y gateway protegido `/api/access/theses/[slug]`.
- `/bibliodrive`, `/tesis` y `/tesis/[slug]` redirigen con `permanentRedirect` hacia `/bibliouam`.
- En `SiteHeader`, el menú superior conserva exactamente los cinco ítems oficiales
  (`Nosotros ▾` con Modelo y reglamento / Nosotros; `Búsqueda ▾` con Bases de datos en acceso
  abierto / Revistas UAM ↗ / BiblioUAM; `Boletines y estadísticas`; `Repositorio institucional ↗`
  hacia `acervo.uam.edu.ni`; y `Catálogo bibliográfico ↗` hacia Koha). `/noticias` y `/eventos`
  siguen activos desde la portada (RF-06/RF-07). En portada, la tarjeta principal enlaza a
  `/bibliouam` y el trío enlaza a Revistas UAM, Acervo UAM (`acervo.uam.edu.ni`) y Acceso abierto.
  Las bases por suscripción y los documentos PDF de tesis en R2 mantienen sesión OIDC y permiso
  `portal:access`.

### Bases de datos en acceso abierto (`/busqueda`)

- `/busqueda` presenta el texto oficial íntegro de Biblioteca UAM, las 9 áreas del conocimiento
  (incluida «Servicios») y sus 41 bases externas reales con sus 41 logos oficiales optimizados en
  `apps/web/public/images/uam-library/open-access/`, dominio visible y apertura en nueva pestaña,
  corrigiendo los enlaces mal formados de SpringerOpen y Biblioteca Virtual Miguel de Cervantes.
- Incluye pabellón de cabecera con vitrina cinética de logos reales, buscador con atajo `/`,
  mosaico interactivo de las 9 áreas con miniaturas de logos reales, tarjetas con halo reactivo al
  puntero, navegación entre áreas y vista completa. Sin nuevas dependencias ni cambios a API/auth.

### Cabecera con submenús desplegables y textos completos en Nosotros

- `/biblioteca` muestra las declaraciones completas y literales de Misión y Visión proporcionadas
  desde [Nosotros](https://biblioteca.uam.edu.ni/nosotros/), manteniendo el diseño «Entre estantes»
  y el directorio del equipo.
- `SiteHeader` organiza la navegación en escritorio y móvil con submenús desplegables accesibles
  (`Nosotros`: Modelo y reglamento y Nosotros; `Búsqueda`: Bases de datos en acceso abierto,
  Revistas UAM externo y BiblioDrive; `Repositorio`: Catálogo de tesis y Acervo UAM por gateway
  protegido) junto a `Boletines`, `Catálogo` (enlace externo identificado a Koha), `Noticias` y
  `Eventos`. Soporta puntero, clic, `ArrowDown`/`ArrowUp`/`Home`/`End`/`Escape`, cierre al salir
  y `prefers-reduced-motion`.

### Entre estantes: diseño aprobado de Nosotros

Abrir `http://localhost:3000/biblioteca`. La URL de revisión `/biblioteca/vista-previa`
redirige a la ruta pública en desarrollo y producción. Se conserva la URL canónica y no
se incorporaron dependencias. El diseño anterior se archivó localmente en `.runtime`.

Las aperturas y el trazado de Misión siguen el desplazamiento sin bloquearlo. Con movimiento
reducido o sin soporte para la animación, se muestran la fotografía y el trazado completos.
El equipo conserva el acceso por teclado y toque. Misión y Visión muestran únicamente
fragmentos literales señalados y enlaces directos a las declaraciones íntegras de la
Biblioteca UAM. No sustituir la redacción institucional con paráfrasis. La imagen local del
equipo coincide con la ficha servida por Biblioteca UAM; los datos corresponden a esa ficha.

### Nosotros: diseño editorial y equipo bibliotecario

`/biblioteca` sigue siendo el destino público de «Nosotros». Mantiene los apartados Misión,
Visión y Equipo de Biblioteca de la [página original](https://biblioteca.uam.edu.ni/nosotros/).
En esa entrega Misión y Visión usaban síntesis identificadas; se retiraron en la versión actual.
Las tres fichas del equipo añaden retratos, correos institucionales y formación publicada,
además de los cargos y extensiones. Los estudios se presentan según la ficha, no como datos
vigentes confirmados. El origen de las imágenes figura en el inventario local de activos.

Pasaron `typecheck` y `build`. Se comprobaron índice, fichas desplegables, correos y enfoque
por teclado a 320, 375, 414, 768 y 1440 px. Sin cambios en otras rutas, autenticación ni push.

El refinamiento posterior conserva los contenidos y cambia la composición: portada panorámica
con título superpuesto, Misión y Visión abiertas y directorio en filas sin tarjetas. En móvil,
la imagen se coloca encima del título y las fichas mantienen los enlaces y la formación
desplegable. Se repitieron las verificaciones de compilación y navegador.

### Vista previa de Modelo y Reglamento

La página pública `/modelo-y-reglamento` ofrece los dos PDF oficiales como libros: portada
y doble página en escritorio, una página en móvil, navegación por teclado y ampliación.
La descarga está disponible sin abrir el lector. El enlace a Biblioteca UAM permite
abrir el original si la vista previa no carga. No se copiaron ni editaron los PDF.

La ruta de PDF admite dos identificadores fijos, valida tipo, firma y tamaño, y devuelve
503 ante indisponibilidad de la fuente. Los decodificadores de PDF.js se empacan con la
salida standalone; no requieren cambios a CSP. Pasaron `typecheck`, `build` y la prueba
focalizada de lectura, zoom, teclado, descargas y recuperación. Solo cambios locales.

### Contenido tomado de las fuentes originales

En los componentes existentes se incorporaron los tres tutoriales del canal UAM vinculados
en Material bibliográfico, las cinco noticias del archivo, las once infografías mensuales
y las dos fichas de boletines de 2024 que faltaban. Los siete PDF inequívocos siguen directos.
BiblioDrive conserva los nombres del original y enlaza carpetas confirmadas de libros y
guías o las secciones específicas de la fuente. No se copiaron archivos ni se cambiaron
permisos de Google, Acervo, tesis o suscripciones.

Nosotros muestra los nombres, cargos y extensiones de la ficha pública del equipo. Misión y
Visión usan fragmentos citados con enlaces directos al texto íntegro, no resúmenes presentados
como originales. Sus textos largos no aparecen completos en los documentos de tesis locales.
Zotero y Mendeley recuperan sus destinos publicados. Catálogo de IA y proveedores sin destino
individual confirmado siguen sin acción inventada. Sin cambios de estructura visual ni push.

Validación: `typecheck` y `build` aprobados; cinco páginas verificadas a 390 px, las once
infografías respondieron como imágenes y las bases siguen solicitando sesión. La página
Nosotros no mostró errores de hidratación con movimiento reducido después del ajuste.

### Entrega editorial por fases — lista para revisión local

1. **Destinos y texto:** Catálogo abre la ruta pública de Koha, Reglamento y Modelo abren los PDF
   que carga el sitio oficial, y las FAQ distinguen la excepción de renovaciones de literatura.
   Material bibliográfico presenta las siete guías públicas. El buscador identifica su alcance real;
   Noticias separa archivo institucional de publicaciones locales.
2. **Navegación y portada:** se retiraron los directorios estáticos de Servicios y Recursos y las
   pantallas de paso para Catálogo y Revistas. Si se publican registros autorizados, sus listados y
   detalles siguen disponibles; sin registros las rutas anteriores llevan a Atención y Suscripciones.
   Se conservan arte, componentes visuales, carrusel, catálogo de tesis y controles de acceso.
3. **Fuentes:** áreas de acceso abierto con destinos por disciplina; siete boletines con PDF y
   períodos identificados; BiblioDrive con la carpeta pública comprobada y el enlace oficial para
   el resto; acceso al archivo real de noticias y a la agenda real. No se duplicaron formularios
   ni se inventaron fechas, integrantes del equipo o destinos.

`typecheck` y `build` aprobados en secuencia. Diez comprobaciones de navegador aprobadas
en escritorio y móvil, más verificación focalizada de documentos, rutas antiguas, respuesta
400 a consultas inválidas y protección de bases y Acervo sin sesión. El enlace de salto
permanece oculto hasta el foco también con movimiento reducido.

Para revisión de Biblioteca quedan los textos completos de Nosotros y su equipo vigente, el período
de los boletines restantes, formularios de atención sin destino confirmado, permisos de Drive e
inventario vigente y accesos de cada suscripción. No se publicaron tesis ficticias ni se cambió su
visibilidad local. Backoffice, datos y permisos se mantienen sin cambios. Sin commit ni push.

Auditoría editorial solicitada tras la revisión de Dirección: consultar
[AUDITORIA_CONTENIDO_INSTITUCIONAL.md](AUDITORIA_CONTENIDO_INSTITUCIONAL.md).
Contiene 45 hallazgos. La ampliación cubre 28 patrones de página local fuera del backoffice,
64 fichas de tesis de muestra, 32 rutas HTML del sitio original y un inventario de 114 URL
HTTP contrastadas. Se verificó el acceso local con y sin permiso. Se confirmó el 403 del destino
local de catálogo, el enlace obsoleto al reglamento, la excepción de renovaciones de literatura
y la existencia del archivo original de noticias. Revisar límites y resultados en el informe.
Propone retirar páginas añadidas sin aprobación, corregir Material bibliográfico y las promesas
del buscador, recuperar documentos/destinos específicos y ratificar textos institucionales.
No se modificaron aplicación, datos, autenticación ni infraestructura durante esta auditoría;
no se hicieron commit/push ni pruebas de compilación en esa etapa. La entrega posterior de arriba
identifica las correcciones implementadas y lo que sigue pendiente.
El backoffice queda pospuesto por solicitud del responsable. Preservar los ajustes locales de
tesis descritos abajo. La etiqueta histórica «verificado» no equivale a aprobación editorial;
el inventario, FAQ y contenidos deben ratificarse con Biblioteca según los hallazgos.

El usuario rechazó la propuesta intermedia de tarjetas: conservar exactamente el diseño
anterior de libro, listado y ficha. Solo cambiar color por facultad y agregar su símbolo junto
a «TESIS». No reinterpretar esta solicitud como autorización para otro rediseño.
Último ajuste explícito: en el libro grande del detalle, el logo es un sello de 92–128 px
alineado al margen izquierdo (32 px), con marco blanco y centrado vertical. Se separa del
texto vertical «TESIS». Las miniaturas mantienen su logo de 18 px junto a la etiqueta.
Typecheck/build y revisión de dos facultades a 1440/390/320 px aprobados para este ajuste.
Solicitud posterior: ya no existe un fondo fijo ni tamaño especial en la primera tesis.
Todas las filas se resaltan al pasar el mouse o recibir foco de teclado, con un tono claro
de su facultad. Se mantienen la forma de libro, logo junto a TESIS y disposición del listado.
Se muestran ocho resultados por página, con navegación numerada y límites deshabilitados.
Los filtros reinician la página; navegar devuelve foco y scroll al encabezado. La paginación
es local sobre la respuesta actual, no paginación de base de datos: debe trasladarse a API
antes de habilitar miles de tesis reales. No se tocaron autenticación ni autorizaciones.
Seis símbolos SVG derivados de los PNG proporcionados en facultades_logos, originales intactos;
activos en apps/web/public/images/facultades, mapeo en lib/faculty-identity.ts. No se reescriben
metadatos ni se atribuye una facultad desde la carrera. El responsable confirmó que
Humanidades/Comunicación comparte el símbolo «marketing». Los SVG son derivados
de interfaz y pueden sustituirse por maestros oficiales sin cambiar las fichas ni sus datos.
La cubierta sigue siendo la ilustración anterior de la ficha, no la portada real del PDF.
Home y controles de acceso intactos; la propuesta rechazada no se subió a GitHub.
Verificado en Edge: libros conservados, hover/foco en distintas filas sin cambios de tamaño,
64 fichas recorridas una vez, filtros, límite, vacío y controles a 390/320 px, sin errores JS.

Primera entrega del inventario solicitada por el usuario: interfaz local autenticada en
http://localhost:3000/gestion/tesis. Incluye tabla, filtros, ficha lateral, resumen enlazado y
reglas propuestas. Consultar [THESIS_BACKOFFICE_HANDOFF.md](THESIS_BACKOFFICE_HANDOFF.md).
Está habilitada por BACKOFFICE_PREVIEW_ENABLED=true en apps/web/.env.local; exige desarrollo
y host loopback, y responde 404 en producción o con el flag desactivado. No se enlaza desde
el menú público. La API exige `theses:inventory:read`; una identidad de estudiante, incluso con
portal:access, recibe denegación. Existe cuenta separada de personal solo en Keycloak local:
LOCAL_LIBRARY_USERNAME/LOCAL_LIBRARY_PASSWORD en .env, aprovisionada por `auth:library:setup`.
No administra datos institucionales ni convierte cuentas de estudiantes en personal.
La primera entrega es solo lectura sobre fixtures. Las capacidades de escritura, el circuito
en Prisma, las cargas y la publicación real todavía no están implementados. Deben partir de
la aprobación de Biblioteca y el contrato de permisos de TI, no de portal:access ni del CIF.
Typecheck, build, 10 casos focalizados y recorrido Edge de escritorio/móvil aprobados para esta entrega.
Corrección posterior de acceso: typecheck/build, 30 casos focalizados y recorrido Edge con
estudiante denegado, personal autorizado y catálogo público disponible aprobados.
Pendiente de seguridad comunicado al usuario: rotar la clave R2 que apareció accidentalmente
en una salida de diagnóstico local. No se ha revocado ni sustituido como parte de esta corrección.

Por solicitud del usuario se habilitó localmente una colección de 64 fichas ficticias.
No se agregaron filas a la base institucional. Los fixtures compartidos viven en contracts;
no se ofrecen como respuesta de la API pública ni como alternativa ante fallos de esta.
Todos los documentos de muestra usan un PDF propio identificado, cargado una sola vez en
theses/preview/lectura-muestra-v1.pdf del bucket de pruebas. Se verificó descarga firmada 200,
coincidencia exacta del archivo y rechazo S3 sin firma. El gateway exige sesión y la API valida
portal:access incluso para esta muestra. APP_ENV=development, NODE_ENV distinto de production
y THESIS_PREVIEW_ENABLED=true son obligatorios en ambos procesos.
Para quitar la muestra, desactivar THESIS_PREVIEW_ENABLED en .env y apps/web/.env.local
y reiniciar web/API. No se eliminan documentos ni registros automáticamente.

El usuario seleccionó Cloudflare R2 para documentos de tesis. storage:check confirmó conexión
real de solo lectura el 30/11/2026 sin mostrar nombres ni secretos. Consultar R2_SETUP.md.
Nueva ruta API institucional de lectura con OIDC y portal:access, documento publicado/no seed y HEAD a R2;
el gateway ofrece URL de 60 segundos sin exponer el token. La ficha pública omite documentKey.
La migración aditiva se aplicó localmente. No se publicaron registros institucionales.
La ruta separada de muestra ya se comprobó en Edge: login local, autorización API y descarga
del PDF común de R2 idéntica al original. La ruta institucional necesita un documento autorizado.
Verificar privacidad en Cloudflare y aprobar custodia y respaldos antes de usar tesis reales.
Typecheck, build y 34 comprobaciones focalizadas aprobados. Los casos de permiso HTTP usan
una identidad controlada y el guard real de permisos; no acreditan integración con el IdP UAM.
La muestra visual del inventario no sustituye la implementación de sus reglas y permisos reales.
El contrato productivo del permiso de lectura también requiere aprobación y emisión por el IdP UAM.

El responsable informó que Biblioteca aprobó la implementación y producirá el arte oficial del
home. La carpeta local entrega-arte-home-biblioteca-uam contiene referencias, capturas, medidas,
plantillas, ficha PDF y ficha HTML para ese equipo. No sustituye la aprobación del arte final ni
el manual oficial de marca. La portada funcional no cambió.

El ciclo vigente de identidad se describe en [ACCESS_POLICY.md](ACCESS_POLICY.md): perfil propio
validado por API, transacciones OIDC de un uso, expiración alineada con tokens, logout por POST
y política explícita de recursos. La migración nueva se aplicó al PostgreSQL local.
La colección ilustrativa no se activa por defecto: ahora está habilitada solo en los archivos
locales por solicitud explícita; en despliegues institucionales no se ofrece.
La protección del gateway no implica protección por URL directa en el repositorio externo.

La versión evaluable está alineada con `THESIS_SCOPE.md`: portal público con portada ilustrada
vectorial en capas (suelo, árboles y edificios), API de contenido, búsqueda pública, PostgreSQL,
OIDC y autorización explícita. La visión administrativa anterior fue retirada del código y no debe
recuperarse sin un cambio formal de alcance.

La revisión contra la versión casi final de los capítulos I a IV incorporó RNF-01 a RNF-10, una
matriz de trazabilidad y un plan mínimo de validación. El código rechaza parámetros públicos
inválidos y toda tesis nueva queda en `DRAFT` por defecto mediante una migración adicional.

La portada ilustrada fue revisada antes de publicación: conserva su composición aprobada, evita
promesas de IA o texto completo no implementadas, identifica los destinos externos y mantiene
animaciones compatibles con movimiento reducido. La prueba focalizada del carrusel, `typecheck` y
`build` quedaron en verde el 22 de noviembre de 2026.

La sección pública de tesis cuenta ahora con una experiencia editorial propia: catálogo
responsive, búsqueda, filtros y fichas de metadatos. Hasta recibir contenido institucional
publicable, muestra el estado vacío correspondiente. Solo en vista previa local explícita utiliza
registros ilustrativos identificados mediante un aviso general del catálogo.
Las tarjetas muestran carrera sin repetir distintivos de demostración. Esos registros usan el
PDF común de prueba mediante la ruta local protegida; no se indexan y nunca sustituyen a datos
reales ni a una respuesta fallida; en cuanto la
API devuelve tesis publicadas y no pertenecientes a seeds de desarrollo, la muestra deja de
aparecer.

Las fichas y metadatos de tesis permanecen públicos. La salida hacia Acervo UAM o hacia un
documento publicado exige sesión OIDC y comprobación API de `portal:access`; el destino se limita
al dominio HTTPS configurado. La interfaz local de identidad ya no utiliza la fotografía de
estanterías. El tema activo usa `css/lector.css`: una ficha de lector con CIF y contraseña,
con un fondo ilustrado servido por el tema, sin cambios en OIDC. Los errores conservan el recurso original cuando está disponible.

## Inventario vigente

| Área         | Implementación                                                    |
| ------------ | ----------------------------------------------------------------- |
| Portal       | Next.js App Router, diseño aprobado, responsive y accesibilidad   |
| API          | NestJS, REST versionado, OpenAPI, validación y rate limiting      |
| Datos        | Prisma/PostgreSQL para contenido público seleccionado             |
| Identidad    | Authorization Code + PKCE; Keycloak solo local                    |
| Sesión       | Redis del lado servidor y cookie HttpOnly cifrada                 |
| Autorización | Scope `portal:access` comprobado en API                           |
| Tesis        | Catálogo público, filtros y fichas; muestra demo no institucional |

## Autenticación local verificada

- La cabecera refleja sesión autenticada y permite cerrarla sin exponer credenciales ni tokens.
- Los destinos por suscripción pasan por un redirector con lista permitida que exige sesión OIDC
  y validación API de `portal:access` antes de abandonar el portal.
- Acervo UAM y los documentos de tesis usan el mismo control; no quedan enlaces externos directos
  hacia el repositorio en las vistas públicas.
- El recorrido local completo fue comprobado: formulario de Keycloak, callback PKCE, sesión Redis,
  validación API y retorno al recurso original. La API responde 401 sin token, 403 sin el permiso y
  200 cuando `portal:access` está presente.
- El usuario de prueba local se aprovisiona por CIF desde variables ignoradas por Git. La pantalla
  de Keycloak usa el tema visual de Biblioteca UAM y no solicita completar perfiles adicionales.

## Reglas de continuidad

- No mostrar `DRAFT` ni `isDevelopmentSeed=true`.
- No convertir enlaces externos en integraciones simuladas.
- No reintroducir rutas `/admin` ni aplicaciones eliminadas.
- Crear migraciones nuevas; nunca reescribir las ya aplicadas.
- Mantener los recorridos públicos y el diseño aprobado.
- No marcar un requisito como validado sin evidencia asociada a un commit y ambiente identificados.

## Evidencia pendiente

- Medición de rendimiento y tasa 5xx con la carga definida por RNF-01/RNF-02.
- Matriz manual completa WCAG 2.2 y análisis automatizado de los recorridos evaluados.
- Análisis documentado de secretos y verificación del inventario final de enlaces.
- Validación con usuarios mediante muestra, consentimiento e instrumento aprobados.
- TLS, respaldo, retención y restauración en infraestructura autorizada.

## Pendientes externos

Configuración del IdP UAM, claims y permisos aprobados, contenido definitivo, manual de marca,
dominios/TLS, política de privacidad, responsables de respaldo, protocolo de validación con usuarios
y contratos de cualquier integración futura.
