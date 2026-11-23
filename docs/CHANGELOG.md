# Registro de cambios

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
