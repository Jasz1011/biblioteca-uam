# Registro de cambios

Este archivo conserva cambios funcionales y operativos relevantes. Toda sesión que altere
arquitectura, seguridad, contratos, datos, despliegue o estado de hitos debe actualizarlo.

## Sin publicar

- El responsable del proyecto aprobó el 15 de octubre de 2026 el frontend público y
  administrativo vigente y autorizó su publicación en GitHub. Esta aprobación fija la línea visual
  de continuidad; la validación formal de marca por Comunicación UAM y las integraciones
  institucionales continúan pendientes.
- Se incorporó un centro de operaciones protegido para consultar el resumen diario, visitas
  registradas, actividad digital observable y estado de kioscos. Las cifras se derivan de
  PostgreSQL mediante endpoints administrativos; no están hardcodeadas en el frontend.
- La nueva migración añade referencias institucionales minimizadas, kioscos, visitas y eventos de
  acceso digital. El seed operativo es determinista, usa únicamente identidades como “Estudiante
  demo 001”, marca todos sus registros con `isDevelopmentSeed=true` y se niega a ejecutarse sin un
  `APP_ENV` de desarrollo o prueba.
- Se añadió el permiso API `operations:read` y el rol ficticio `library_operator` al realm local.
  La cuenta local de edición recibe ambos roles solo como fixture; esta asignación no define la
  matriz institucional futura.
- El cliente OIDC ficticio conserva PKCE y admite los callbacks exactos de `localhost:3000` y
  `localhost:3001`, permitiendo revisar el backoffice nuevo sin promover la web estable.
- Solicitudes conserva a Koha como fuente de verdad. Sin contrato autorizado, la vista muestra
  `not-configured`, conteos no disponibles y ninguna fila; no existen seeds, aprobaciones,
  rechazos ni lógica local de préstamos, devoluciones, multas o circulación.
- El BFF administrativo ahora genera o propaga una correlación válida y normaliza una API
  inalcanzable a 502 y un timeout de ocho segundos a 504, con cuerpo estable y
  `X-Correlation-Id` en la respuesta.
- Esta extensión se revisó en `localhost:3001` y su frontend fue aprobado por el responsable. Aún
  no se promovió como un nuevo build de `localhost:3000`. La migración, seed, formato, lint, tipos,
  unitarias y build quedaron verificados; el recorrido funcional autenticado deberá repetirse
  cuando exista un navegador integrado disponible.
- El inicio de sesión público vuelve a la portada, usa el texto genérico “Usuario UAM” cuando el
  IdP no entrega nombre, contiene fallos del intercambio de token y valida `returnTo` por origen
  para impedir redirecciones abiertas con barras ambiguas.
- Se restauró “Iniciar sesión” en el encabezado público de escritorio y móvil. El acceso usa OIDC
  Authorization Code + PKCE: Keycloak sigue siendo exclusivamente local y la configuración deberá
  sustituirse por el IdP UAM para acceder a recursos institucionales reales.
- Con autorización explícita del responsable, la portada y el conjunto público vigente se
  promovieron desde 3001 al servicio Docker de `localhost:3000`. La portada queda aceptada; las
  páginas interiores se consideran funcionales pero visualmente no aprobadas y requieren una
  nueva iteración.
- Se ampliaron las exclusiones de `.dockerignore` para no transferir salidas `.next`, módulos,
  reportes y artefactos anidados; la promoción previa había enviado aproximadamente 1.7 GB de
  contexto innecesario.
- Se corrigió el arranque documentado de `localhost:3001`: Next debe ejecutarse con `apps/web`
  como directorio de trabajo; señalar únicamente la ruta de su binario hacía que buscara `app/` en
  la raíz del monorepo. El incidente y su prevención quedaron registrados como E32.
- Se restauró en la portada de revisión el calendario aprobado de `localhost:3000`: icono,
  cuadrícula de veinte celdas, dos fechas señaladas, título y flecha. La composición resultante fue
  promovida posteriormente al portal estable con aprobación explícita.
- Las páginas públicas interiores adoptaron un sistema editorial propio y aislado mediante CSS
  Modules: encabezados de consulta, navegación contextual, listados lineales, bloques de lectura,
  accesos institucionales y preguntas desplegables nativas. La portada y el backoffice no heredan
  estas reglas.
- Se incorporaron las rutas institucionales que faltaban: `/modelo-y-reglamento`, `/busqueda`,
  `/material-bibliografico`, `/capacitaciones-y-talleres`, `/bibliodrive` y
  `/boletines-y-estadisticas`; también se reconstruyeron biblioteca, servicios, recursos,
  catálogo, tesis, revistas, noticias, eventos, FAQ, búsqueda, contacto y páginas informativas.
- Noticias verificadas enlazan publicaciones oficiales y tesis dirige al repositorio Acervo. Los
  datos sintéticos dejaron de aparecer en listados, detalles, búsqueda y metadata públicos.
- Los seeds de desarrollo se crean como borradores y todas las consultas públicas de la API
  excluyen además `isDevelopmentSeed: true`, incluso si un registro antiguo conserva por error el
  estado publicado.
- El portal de revisión admite explícitamente `localhost` y `127.0.0.1` como orígenes de desarrollo;
  esto evita respuestas 403 en chunks de cliente y falsas páginas “estáticas” sin interacción.
- La ronda completa aprobó TypeScript en web/API/base, ESLint, unitarias, build optimizado y 18/18
  recorridos públicos de Playwright en Chrome escritorio/móvil. Axe no reportó violaciones en las
  secciones interiores representativas. Esta evidencia técnica precedió la promoción a 3000 y no
  constituye aprobación visual de las páginas interiores.
- Se recuperó en `localhost:3001` la portada aprobada que permanecía estable en el build de
  `localhost:3000`; la variante externa de “Atrio”, “Tomos”, “Folios”, “Gabinete”, “Gaceta” y
  “Ágora” se retiró por no corresponder a la identidad ni al contenido institucional.
- La cuarta iteración humanizó la portada con fotografías oficiales de comunidad, marcos
  desplazados, líneas finas, matrices de puntos localizadas, voz nicaragüense en voseo y contenido
  real de Biblioteca UAM. Se eliminaron numeración decorativa, círculos técnicos, sellos, citas,
  horarios o beneficios inventados y patrones repetitivos asociados a una estética genérica de IA.
- El hero combina la fotografía original de estanterías con un segundo momento de comunidad; los
  servicios incorporan fotografía o pieza oficial por pestaña y el Club de Lectura conserva su
  imagen real sin zoom ni recorte agresivo.
- El carrusel usa un destino de scroll calculado por tarjeta y limitado a los extremos, por lo que
  la tarjeta solicitada queda centrada cuando el espacio lo permite sin saltar índices. El nombre
  accesible del carrusel se diferencia de la sección que lo contiene.
- La CSP admite `unsafe-eval` únicamente en desarrollo para que React/Next puedan reconstruir
  callstacks; producción mantiene la política estricta. Playwright acepta además un ejecutable de
  Chromium explícito para entornos que no pueden acceder al navegador descargado.
- `NEXT_DIST_DIR` puede separar la salida de HMR y la de producción para evitar handles cruzados de
  Windows. La ronda v4 aprobó formato, ESLint, TypeScript, unitarias, build optimizado, 10 recorridos
  públicos E2E en Chrome escritorio/móvil, Axe completo, teclado y movimiento reducido.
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
- Las bases por suscripción se presentan en un carrusel editorial horizontal con tarjeta
  protagonista, logotipos oficiales, `scroll-snap`, flechas, selección nominal y navegación por
  teclado. El avance automático de 6.5 segundos se pausa con hover, foco, control explícito o
  preferencias de movimiento reducido.
- En escritorio se amplió el carrusel y se redujo su altura para evitar paneles de marca largos y
  estrechos. Todas las marcas comparten fondo turquesa profundo; los logos de color conservan su
  versión oficial dentro de un soporte blanco.
- Se verificaron los destinos públicos de vLex, DIGITALIA, eLibro, EBSCOhost, eBooks 7/24 y
  AccessMedicina. Cada tarjeta abre el proveedor oficial y una acción separada conserva el acceso
  institucional público de UAM, sin inventar enlaces proxy.
- Se inventariaron las fuentes de los seis logotipos, se revisaron los SVG y se limitó la identidad
  cromática de cada proveedor a su panel de marca.
- Axe detectó y permitió corregir el contraste del contador/índice, y Playwright reveló una
  desincronización del índice activo cuando varias tarjetas eran visibles en escritorio.
- Playwright acepta `PLAYWRIGHT_BASE_URL` para probar un servidor de hot reload sin levantar ni
  reconstruir otro frontend durante iteraciones visuales.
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
