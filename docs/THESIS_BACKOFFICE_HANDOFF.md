# Inventario y gestión editorial de BiblioUAM

## Uso local

- [Inventario](http://localhost:3000/gestion/tesis): consulta de fichas publicadas de tesis,
  libros y revistas; busca, filtra y pagina desde PostgreSQL.
- [Estadísticas](http://localhost:3000/gestion/tesis?vista=estadisticas): cifras por tipo,
  estado, área, año y PDF vinculado. Los conteos de publicados abren la lista correspondiente.
  Los borradores aparecen como totales, no como fichas.
- [Gestión editorial](http://localhost:3000/gestion/tesis/editorial): expedientes persistentes,
  PDF privados, revisión, publicación, retirada e historial. Ver [arranque, permisos y
  verificación](BIBLIOUAM_EDITORIAL.md).

El inventario exige desarrollo local, `BACKOFFICE_PREVIEW_ENABLED=true` y permiso
`theses:inventory:read`. Gestión editorial requiere además `BIBLIOUAM_EDITORIAL_ENABLED=true`
y permisos explícitos por acción. Un estudiante o un bibliotecario de solo lectura no
puede escribir. Los permisos se comprueban en la API, no con el CIF ni con el nombre.

## Consultar y publicar

1. Aplicá las migraciones con `corepack pnpm db:migrate` en la instalación local y arrancá
   los servicios indicados en el [runbook](RUNBOOK.md).
2. En Estadísticas, abrí un conteo para revisar las fichas publicadas que lo componen. Los
   filtros de PDF y metadatos se pueden combinar con búsqueda, tipo, área y año.
3. En Gestión editorial, guardá un borrador, completá los metadatos, enviá a revisión y
   publicá una versión aprobada. Si la procedencia es Acervo UAM, podés enlazar su ficha
   oficial sin copiar el PDF. Ver [primera carga](BIBLIOUAM_CARGA_INICIAL.md).

El catálogo público consulta exclusivamente publicaciones de la API. Sin contenido
publicable muestra un estado vacío. No admite borradores ni registros marcados como
datos de desarrollo. Las fichas con un enlace público a Acervo no necesitan sesión;
los PDF privados sí.

## Interpretar los indicadores

- «PDF vinculado» cuenta referencias de fichas publicadas, no archivos únicos, bytes
  almacenados ni existencia de objetos en R2.
- «Metadatos incompletos» señala faltantes básicos en título, resumen, autoría, área,
  palabras clave y año. Es un diagnóstico, no un permiso de publicación.
- Las estadísticas no registran personas, visitas, lecturas ni descargas.

Consúltese [la gestión editorial](BIBLIOUAM_EDITORIAL.md) para los estados y permisos
vigentes. La configuración de un ambiente institucional requiere un contrato de
identidad, custodia y respaldo separado.
