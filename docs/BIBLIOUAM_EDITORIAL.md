# Gestión editorial de BiblioUAM

La operación editorial está implementada para la instalación local. No es la demostración
en memoria anterior. Los cambios de esta área son complementarios al alcance académico:
no acreditan un despliegue en la UAM ni configuran su IdP.

## Abrir y operar

Ruta: http://localhost:3000/gestion/tesis/editorial. También se abre desde **Inventario →
Gestión editorial**. En el entorno local actualizado ya se aplicó la migración
`20261204000100_editorial_inventory` y se concedieron permisos editoriales a la cuenta local
de Biblioteca. Si hay una sesión anterior, cerrala y volvé a entrar para obtener los permisos.

Para preparar otra instalación local con Keycloak ya inicializado:

```powershell
docker compose up -d postgres redis keycloak
corepack pnpm db:migrate
corepack pnpm auth:library:setup --editorial
$env:BACKOFFICE_PREVIEW_ENABLED = "true"
$env:BIBLIOUAM_EDITORIAL_ENABLED = "true"
corepack pnpm dev
```

El aprovisionador solo gestiona cuentas locales de su propio fixture. Sin `--editorial`
no otorga permisos de escritura. Con `--editorial=edit`, `--editorial=review` o
`--editorial=publish` puede agregarse una capacidad concreta a una cuenta de prueba configurada.
Para exigir un revisor distinto del último editor usá `EDITORIAL_SEPARATE_REVIEWER=true`
y asigná la capacidad a otra cuenta. En la instalación de un solo operador, esa exigencia queda
desactivada, sin dejar de comprobar los tres permisos en la API. Los nombres de capacidades no
se conceden con scopes solicitados, por CIF, por correo ni por permisos de lectura.

## Flujo

1. En **Nueva ficha**, elegí el tipo e ingresá el título. Guardá el borrador para obtener
   el expediente. Completá autoría, año, clasificación, resumen, procedencia, derechos y
   los campos específicos del tipo. Para una referencia pública, indicá el enlace HTTPS a
   la ficha de Acervo UAM; ver la [primera carga](BIBLIOUAM_CARGA_INICIAL.md).
2. Si corresponde, vinculá un PDF privado de hasta 10 MB. Una ficha puede ser solo de
   metadatos. La carga no publica el PDF ni la ficha.
3. Enviá a revisión. Un revisor puede aprobar o pedir una corrección con motivo. Una
   persona con permiso de publicación confirma la versión que se hará visible en BiblioUAM.
4. Para corregir una ficha pública, abrí una nueva versión; el catálogo conserva la anterior
   hasta publicar el reemplazo. Para retirarla, indicá el motivo. La retirada conserva el
   archivo y la auditoría, pero impide nuevas consultas y descargas del portal.

La bandeja de expedientes permite filtrar por título y estado. Solo personal con capacidades
editoriales ve los borradores y su historial. Las fichas históricas de la API, incluyendo las
de R2, conservan sus enlaces y no se incorporan automáticamente a la nueva gestión.

## Datos y seguridad operativa

- PostgreSQL almacena el expediente, la bitácora y los PDF nuevos en tablas privadas. R2
  conserva el recorrido de lectura anterior; este cambio no escribe ni mueve objetos en R2.
  La validación de tamaño, cabecera y final del archivo es un control de formato, no un
  análisis antimalware. Los documentos se entregan como descarga y no se incrustan.
- La publicación crea o actualiza una proyección pública en la misma transacción que la
  auditoría. Los contadores mantienen separados los borradores y las publicaciones.
- Los borradores usan un identificador de coincidencia por ISBN/ISSN cuando aplica, o por
  campos bibliográficos normalizados. No se fusionan fichas automáticamente. Una versión
  desactualizada se rechaza con conflicto para evitar sobrescrituras.
- El backoffice se ofrece solo cuando se habilita explícitamente en desarrollo local. Para
  una instalación productiva quedan por configurar identidades, almacenamiento, política de
  seguridad de archivos y respaldo. La copia de PostgreSQL de esta instalación debe incluir
  las nuevas tablas para poder recuperar también sus PDF.

Verificado localmente: migración, login OIDC de personal, navegación al formulario,
denegación anónima y de origen ajeno, validación de entradas, compilación y chequeo de tipos.
El recorrido de persistencia, versión publicada, descarga y retirada se ejecutó en PostgreSQL
dentro de una transacción revertida al final, sin dejar registros de prueba.
