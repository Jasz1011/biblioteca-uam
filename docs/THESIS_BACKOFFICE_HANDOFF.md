# Inventario BiblioUAM: piloto local conectado

## Estado actual

- `/gestion/tesis` muestra fichas publicadas de tesis, libros y revistas; la API realiza la
  búsqueda, el filtro y la paginación. El antiguo ejemplo de interfaz no alimenta el tablero.
- `/gestion/tesis?vista=estadisticas` consulta conteos de PostgreSQL por tipo, estado, área y año.
  Área, año y cobertura de PDF se calculan sobre fichas publicadas. Los borradores solo
  aparecen como totales agregados; se excluyen los registros `isDevelopmentSeed=true`.
- La cobertura cuenta fichas con referencia de PDF, no archivos únicos ni capacidad en R2.
- Entrega de consulta: `document=linked|missing` y `metadata=complete|incomplete` se
  combinan con búsqueda, tipo, área y año antes de paginar. Los conteos de publicados enlazan
  a la selección correspondiente; los borradores solo se cuentan. Las agrupaciones de área y
  año muestran valores seleccionables, y los datos faltantes se revisan desde el filtro.
- La revisión de metadatos señala cadenas vacías en título, resumen y área, listas vacías o con
  una entrada vacía en autoría y palabras clave, y años fuera de 1–9999. Es un diagnóstico de
  solo lectura, no una regla de publicación. Un PDF vinculado indica una referencia no vacía;
  esta entrega no verifica archivos en R2 ni cambia derechos o visibilidad.
- Ejecutar `corepack pnpm db:migrate` contra PostgreSQL local antes de reiniciar el sistema.
  El cambio es aditivo: asigna `THESIS` a las fichas previas, sin cambiar estado ni documentos.
- Continúan el flag `BACKOFFICE_PREVIEW_ENABLED=true`, el host local, el entorno de desarrollo
  y el permiso explícito `theses:inventory:read`. No hay carga, escritura ni publicación.
  Biblioteca y TI deben aprobar procedencia, derechos, clasificación y campos por tipo
  (p. ej. carrera, ISBN/edición, ISSN/volumen) antes de habilitar la ingestión real.
- Para revisar el piloto con `corepack pnpm dev`, el puerto 4000 debe estar libre. Si lo ocupa
  la API de Compose, detené solo ese servicio con `docker compose stop api`; conservá PostgreSQL,
  Redis y Keycloak. Configurá el flag en el entorno de la misma terminal que arranca web y API.
- Verificación local: migración aplicada; catálogo HTTP 200, filtros inválidos HTTP 400 e
  inventario anónimo HTTP 401. Los casos focalizados también validan el rechazo al permiso
  estudiantil, la apertura con permiso de personal y el cierre del piloto sin el flag.

## Entrega 1 de consulta: revisión y verificación (04/12/2026)

1. Iniciá sesión con la cuenta bibliotecaria local y abrí
   `http://localhost:3000/gestion/tesis?vista=estadisticas`.
2. Seleccioná «Publicadas sin PDF vinculado» o «Publicadas con metadatos incompletos». El
   inventario abre con ese filtro activo y lo conserva al cambiar de página.
3. Combiná los filtros con un tipo de material, área, año o búsqueda. En la columna
   «Metadatos», «Revisar» indica qué campos conviene comprobar.
4. Volvé a «Estadísticas» para consultar otra selección. El total de borradores no enlaza
   a fichas individuales.

Verificación local: `corepack pnpm typecheck`, `corepack pnpm build` y 20 casos focalizados
aprobados (18 de API y 2 de interfaz). Los casos cubren permisos, validación de filtros,
combinación de criterios, enlaces de estadísticas y conservación de filtros al paginar.
No hacen falta migraciones nuevas para esta entrega. No se escriben fichas ni se consulta R2.

Siguiente entrega, no iniciada: acordar con Biblioteca los campos por tipo y la detección de
duplicados. La carga y escritura siguen pendientes de aprobación institucional y de permisos de TI.

## Antecedentes de la muestra visual

Solicitud del responsable: preparar un backoffice de inventario y métricas de tesis.
Esta primera entrega es una muestra de diseño identificada, no un sistema editorial terminado.
Ruta local: http://localhost:3000/gestion/tesis. No se agrega al menú público.

- Entorno de desarrollo explícito, host loopback, BACKOFFICE_PREVIEW_ENABLED=true.
- Identidad y permiso `theses:inventory:read` validados por la API antes de mostrar la interfaz;
  errores no conceden acceso. Una sesión de estudiante o `portal:access` no habilitan el inventario.
- Datos enteramente ficticios de la colección de muestra, sin filas DRAFT ni seeds de PostgreSQL.
- Inventario con búsqueda, carrera, año, documento, estado, ordenación y páginas de 12/24/48 filas.
- Ficha lateral con cierre por Escape, foco modal y conservación de filtros y página.
- Resumen enlazado al inventario; contador de almacenamiento por archivos distintos.
- Reglas y capacidades propuestas visibles para revisión.
- Cuenta separada de personal solo en Keycloak local; sin roles institucionales, permisos
  editoriales ni rutas de escritura.
- No se modifican registros, publicación, documentos, volúmenes ni bucket R2.

Solo el personal expresamente autorizado por el permiso de inventario puede revisar esta muestra.
No basta con iniciar sesión. La cuenta estudiantil no puede acceder a la tabla ni al resumen.
El permiso del PDF común se sigue validando por separado en la API.
En producción o sin el flag, la ruta responde 404. No se indexa ni se almacena en caché.
La navegación y el diseño público conservan sus componentes originales.

## Campos propuestos

| Campo                       | Regla propuesta                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------- |
| Identificador de inventario | Estable y único; no derivado del título ni editable libremente.                       |
| Título y resumen            | Obligatorios para solicitar revisión; texto sin HTML arbitrario.                      |
| Autorías                    | Lista estructurada; no equivalen a cuentas de acceso ni credenciales.                 |
| Carrera y facultad          | Clasificación controlada aprobada por Biblioteca; no texto libre divergente.          |
| Año académico               | Separado de la fecha de incorporación o publicación.                                  |
| Palabras clave              | Necesarias para revisión; taxonomía y cantidad por confirmar.                         |
| Documento y anexos          | Archivos privados; tamaño, formato y huella de integridad independientes de la ficha. |
| Estado y versión            | Cambios trazables; protección ante edición simultánea.                                |
| Fuente y derechos           | Origen, autorización y restricciones comprobadas antes de publicar.                   |

## Circuito propuesto, todavía no implementado en la base de datos

1. Borrador: se prepara información y se corrigen incidencias.
2. En revisión: se comprueban metadatos, archivo, derechos y condiciones de acceso.
3. Publicada: la ficha aprobada puede aparecer en el portal. El PDF conserva autorización.
4. Retirada: se suspenden nuevas consultas/accesos según la decisión institucional; no se borra
   automáticamente el archivo ni se pierde la historia.

Una ficha incompleta no debe saltarse revisión. Una corrección solicitada devuelve el registro
a borrador con su motivo. Biblioteca debe decidir quién puede revisar su propio trabajo.
Prisma actualmente solo implementa DRAFT/PUBLISHED: estos cuatro estados son propuesta visual.

## Capacidades a aprobar para la entrega 2

| Capacidad separada   | Qué permitiría                                                        | Responsable de asignación |
| -------------------- | --------------------------------------------------------------------- | ------------------------- |
| Consultar inventario | Revisar datos y documentos autorizados.                               | Biblioteca / TI           |
| Editar metadatos     | Crear o corregir borradores con control de versión.                   | Biblioteca / TI           |
| Cargar archivos      | Añadir o sustituir una versión; no borrar originales automáticamente. | Biblioteca / TI           |
| Revisar              | Registrar observaciones y decisión de revisión.                       | Biblioteca / TI           |
| Publicar o retirar   | Cambiar visibilidad con motivo y trazabilidad.                        | Biblioteca / TI           |
| Consultar métricas   | Ver cifras agregadas de la colección autorizada.                      | Biblioteca / TI           |

Salvo lectura de inventario local, son capacidades propuestas, no roles institucionales ni
permisos productivos aprobados. La muestra incluye sus métricas bajo el mismo permiso de lectura.
portal:access no debe convertirse en permiso administrativo. No deducir permisos del CIF,
nombre, correo, carrera o de que el botón esté visible.

## Definición de métricas en esta muestra

- Total: 64 fichas ficticias; cada estado corresponde a un subconjunto de esa muestra.
- Por carrera: agrupación de las mismas fichas, sin sumar un registro varias veces.
- Sin documento: 13 escenarios sin referencia de archivo.
- Archivo único: un PDF compartido de 43.713 bytes. No multiplicar por las fichas vinculadas.
- No son estadísticas institucionales, un escaneo de R2 ni una estimación de facturación.
- No se registran perfiles de estudiantes, visitas, lecturas ni descargas inventadas.

Los filtros son locales para evaluar la interfaz de 64 registros. La entrega 3 debe implementar
consulta, ordenación y paginación en el servidor antes de operar con miles de tesis.

## Aprobación y continuidad

Revisar composición visual, campos, circuito y separación de capacidades. Después se abordará
el contrato productivo del personal con el IdP UAM y solo entonces las operaciones de escritura.
La aprobación de esta muestra no sustituye la autorización institucional de custodia o publicación.
No se recuperan módulos de circulación, visitas, kioscos, OCR ni centro de operaciones.

## Verificación de la entrega

- `corepack pnpm typecheck` y `corepack pnpm build`: aprobados.
- 10 casos focalizados: filtros combinados, métricas del archivo único y límites de habilitación.
- Edge a 1440×1000 y 390×844: redirección OIDC sin sesión, acceso con identidad local, filtros,
  paginación, ficha modal, Escape y recuperación de foco, resumen enlazado, estado vacío y reglas.
- Sin desbordamiento horizontal de la página móvil; la tabla tiene desplazamiento propio.
- Cabecera y pie públicos conservados; sin errores JavaScript en el recorrido.
- Evidencias locales en `.runtime/thesis-workbench/`. No acreditan autorización ni validación
  institucional del backoffice, rendimiento con miles de registros o aceptación con bibliotecarios.

## Restricción de personal corregida el 30/11/2026

- GET `/api/v1/access/thesis-inventory`: 401 sin token, 403 con identidad sin permiso explícito,
  200 con `theses:inventory:read`. El sujeto debe coincidir con la sesión web.
- Permiso emitido en claim firmado de Keycloak local mediante asignación explícita a una cuenta
  separada de prueba. No se concede por nombre, CIF, correo ni por solicitar un scope.
- `corepack pnpm auth:library:setup` aprovisiona únicamente Keycloak local en desarrollo.
  Requiere LOCAL_LIBRARY_USERNAME y LOCAL_LIBRARY_PASSWORD (mínimo 16 caracteres) en `.env`.
  No modifica cuentas ajenas a este fixture ni otorga permisos al estudiante.
- Si el estudiante está conectado, abrir `/perfil`, cerrar sesión e ingresar con la cuenta
  separada de personal. Denegar el inventario no revoca el acceso a los recursos estudiantiles.
- Contrato de emisión productiva pendiente de TI/UAM. No se implementan escrituras ni
  se habilita esta muestra en producción.
- Verificación posterior: typecheck/build y 30 casos focalizados aprobados; Edge confirma
  estudiante denegado incluso por URL directa, cuenta de personal autorizada y catálogo público
  conservado. API sin token: 401. Aprovisionador ejecutado de nuevo sin crear otra cuenta.
