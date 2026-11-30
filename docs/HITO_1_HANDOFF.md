# Entrega y continuidad

Última actualización: 30 de noviembre de 2026.

## Estado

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
