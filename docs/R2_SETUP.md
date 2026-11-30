# Preparación de R2 privado

## Estado

Conexión S3 real verificada con storage:check el 30/11/2026, sin mostrar nombres ni claves.
Bucket de prueba configurado mediante variables locales; mantenerlo privado en Cloudflare.
La API ofrece GET /api/v1/access/theses/:slug con OIDC y portal:access.
La descarga de muestra ya se verificó desde el catálogo con login local y permiso API.
La descarga institucional queda pendiente de asociar un PDF autorizado a un registro real.
La versión institucional exige confirmar custodia, publicación, permisos y respaldos.

## Configuración inicial

1. Crear cuenta institucional en https://dash.cloudflare.com y activar segundo factor.
2. En Storage & databases > R2 > Overview, habilitar la suscripción y revisar facturación.
3. Crear bucket Standard de prueba: biblioteca-uam-tesis-pruebas. La ubicación definitiva
   debe acordarse con TI. No activar r2.dev ni conectar un dominio público.
4. En R2 > Manage API Tokens, crear token Object Read only limitado a ese bucket.
   No usar claves de administración. Preferir token de cuenta para continuidad institucional.
5. Copiar endpoint S3 (no URL pública), Access Key ID y Secret Access Key en un gestor seguro.
   Cloudflare solo muestra el secreto al crearlo. No enviar claves por chat ni guardarlas en Git.
6. Agregar estas variables al .env existente de la raíz, sin sobrescribir sus otros valores:

       R2_ENDPOINT=https://ID_DE_CUENTA.r2.cloudflarestorage.com
       R2_BUCKET=biblioteca-uam-tesis-pruebas
       R2_ACCESS_KEY_ID=
       R2_SECRET_ACCESS_KEY=

Usar el endpoint exacto mostrado por Cloudflare, incluyendo jurisdicción si corresponde.
No colocar estas variables en NEXT_PUBLIC_* ni en código cliente.

    corepack pnpm storage:check

La comprobación es explícita, de solo lectura, con límite total de 10 segundos
y máximo dos intentos. No imprime archivos ni credenciales y no acredita privacidad del bucket.
Verificar manualmente en el panel que r2.dev y dominios públicos estén desactivados.
No crear bucket productivo ni subir tesis con datos reales durante esta preparación.

## Asociación de documentos

- La migración 20261130000100_thesis_r2_document añade documentKey opcional sin tocar
  registros anteriores. Se aplicó al PostgreSQL local, no a un despliegue institucional.
- Asociar una clave del tipo theses/IDENTIFICADOR/document.pdf al campo documentKey.
  Es una referencia interna, no una URL. No se acepta una ruta arbitraria del navegador.
- El objeto debe ser un PDF no vacío con Content-Type application/pdf.
- API: exige OIDC, portal:access y tesis PUBLISHED/no seed, y comprueba existencia con HEAD.
- La ficha y la búsqueda siguen siendo públicas y no muestran documentKey ni enlaces firmados.
- El botón identifica R2 como destino; el gateway envía el token únicamente a la API.
- Una tesis sin documentKey conserva el recorrido externo existente; una falla R2 no activa
  ese recorrido como alternativa ni hace público el archivo.
- Las URL firmadas duran 60 segundos y pueden compartirse durante ese intervalo. No son de un uso.
- Empezar con un PDF de prueba autorizado. Separar lectura de aplicación y futura carga de personal.
- No deducir roles del CIF o correo ni inventar permisos de edición.
- R2 no sustituye una copia de seguridad independiente.

Se subió un único PDF propio de prueba, identificado como muestra, por solicitud del usuario.
Las 64 fichas son fixtures locales, no publicaciones ni registros de la base institucional.
GET /api/v1/access/preview-theses/:slug requiere los mismos controles de identidad y permiso,
además del flag explícito de desarrollo y NODE_ENV distinto de production.
La clave compartida se configura con THESIS_PREVIEW_DOCUMENT_KEY y debe empezar por
theses/preview/. El objeto no se duplica por ficha y nunca se acepta una clave desde el navegador.
El cargador local r2-preview-upload.ts usa IfNoneMatch para no sobrescribir; comprueba hash
si el archivo ya existe y exige un bucket cuyo nombre termine en -pruebas.
No hay carga desde navegador ni backoffice: falta definir permisos editoriales y publicación.
Si se ejecutan contenedores antiguos, no reciben automáticamente código ni variables nuevas;
requieren reconstrucción explícita. No se reiniciaron servicios durante esta comprobación.

Fuentes oficiales:
[Inicio](https://developers.cloudflare.com/r2/get-started/),
[tokens](https://developers.cloudflare.com/r2/api/tokens/),
[SDK S3](https://developers.cloudflare.com/r2/examples/aws/aws-sdk-js-v3/).
