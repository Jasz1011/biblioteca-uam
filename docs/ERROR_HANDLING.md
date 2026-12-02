# Manejo de errores

## Contrato

- Perfil y estado de sesión requieren confirmación de identidad en la API. Un error de Redis o
  API es indisponibilidad (503), no una autorización ni una identidad válida.
- La expiración de sesión no puede superar la de los tokens verificados. Una transacción OIDC
  consumida no puede reutilizarse.
- Cerrar sesión requiere POST del mismo origen; GET no modifica sesión. Un origen ajeno recibe 403.

- La API usa errores HTTP explícitos y conserva `X-Correlation-Id`.
- Las entradas inválidas se rechazan antes de acceder a persistencia.
- Una consulta pública ausente, menor de 2 o mayor de 120 caracteres responde 400.
- Un recurso publicado inexistente responde 404.
- Un token ausente o inválido responde 401; un token válido sin permiso responde 403.
- Inventario de tesis: la web comprueba permiso API `theses:inventory:read` antes de renderizar.
  Un estudiante autenticado recibe «Acceso exclusivo para personal bibliotecario», con salida
  hacia sus recursos o su perfil para cerrar sesión. Un fallo de API/Redis nunca permite entrar.
- El acceso a una base por suscripción, al repositorio o al documento de una tesis sin sesión
  redirige al login OIDC. La redirección al proveedor ocurre únicamente después de que la API
  valida `portal:access`.
- Los enlaces de documentos se aceptan solo si usan HTTPS y pertenecen al dominio configurado para
  el repositorio; nunca se utiliza un parámetro del navegador como destino externo.
- Los errores de acceso conservan una ruta interna validada para que el reintento vuelva al recurso
  original sin habilitar redirecciones abiertas.
- Si el IdP, Redis o la API de autorización no están disponibles, se muestra un estado de acceso
  no disponible; nunca se omite la comprobación ni se redirige directamente al proveedor.
- La web presenta estados vacíos y no sustituye una respuesta fallida con datos demostrativos.

## Diagnóstico

1. Comprobar `health/live` y `health/ready`.
2. Conservar el ID de correlación y revisar el fragmento mínimo de logs.
3. Confirmar PostgreSQL para contenido y Redis para sesiones.
4. En OIDC verificar issuer, audience, callback, `state`, `nonce` y scope; nunca registrar tokens.
5. Si el login local no abre, confirmar que Keycloak escucha en `localhost:8080` y Redis en
   `localhost:6379`; el servidor web por sí solo no completa el flujo.

## Prevención

- R2 sin variables configuradas: storage:check termina con error y enumera solo los nombres
  ausentes. Credenciales rechazadas, red o bucket inexistente producen diagnóstico genérico;
  nunca imprimir objetos de error del SDK, firmas ni claves.
- La preparación de R2 es opcional: no bloquea el portal público ni cambia sus rutas.
- Para una tesis con documentKey, R2 ausente, mal configurado o no disponible deniega la
  descarga (503); un objeto inexistente responde 404. No se devuelven detalles del SDK ni
  se usa sourceUrl como alternativa. El gateway conserva el retorno y muestra el estado.
- La URL temporal puede utilizarse durante sus 60 segundos de vigencia por quien la posea.
  No equivale a un enlace de un uso ni impide conservar un PDF ya descargado.

- DTO y `ValidationPipe` con whitelist estricta.
- Prisma parametrizado y filtro público obligatorio.
- Throttling global.
- Timeouts en intercambio OIDC.
- Secretos únicamente por entorno.

## E17 — Callback OIDC reportado como transacción inválida

- Síntoma: Keycloak regresaba a `/acceso?estado=transaccion-invalida` sin mostrar el formulario.
- Causa: el realm local no ofrecía `profile` ni `email`, aunque la web los solicitaba; después, el
  guard de permisos recibía `Reflector` como `undefined` al ejecutarse con `tsx`.
- Corrección: el cliente solicita los scopes disponibles, el realm emite identidad y audiencia,
  `portal:access` es opcional y explícito, y `PermissionGuard` declara su inyección.
- Prevención: el callback registra la fase y el código OIDC sin tokens ni datos personales; las
  comprobaciones cubren 401 sin token, 403 sin permiso y 200 con permiso.

## E18 — Keycloak solicita completar perfil después del CIF

- Síntoma: las credenciales eran válidas, pero el proveedor detenía el retorno en `VERIFY_PROFILE`.
- Causa: la acción predeterminada exigía atributos ajenos al acceso local definido para la tesis.
- Corrección: el aprovisionador desactiva `VERIFY_PROFILE` en el realm local y no inventa correo ni
  otros datos personales.
- Prevención: la verificación completa debe terminar en el recurso original, no solo aceptar el
  formulario de identidad.

## E19 — Turbo no encuentra el binario del gestor de paquetes en Windows

- Síntoma: `corepack pnpm typecheck`, `build` o `dev` termina con `cannot find binary path` aunque
  las dependencias estén instaladas.
- Causa: Turbo intenta resolver un ejecutable global `pnpm`, pero el entorno expone pnpm únicamente
  mediante Corepack.
- Corrección: los scripts raíz necesarios recorren el workspace con `corepack pnpm --recursive`;
  no se instala ni se exige pnpm global.
- Prevención: ejecutar los comandos documentados desde la raíz y mantener la versión fijada en
  `packageManager`.

## E20 — Noticias y validación pública en desarrollo

- Síntoma: Noticias respondía 500; Búsqueda devolvía 500 si faltaba `q` y aceptaba longitudes inválidas.
- Corrección: se declara el tipo esperado de los DTO en los pipes de parámetros públicos sin
  depender de la emisión implícita del transpiler. Noticias recupera sus valores por defecto y
  las consultas inválidas reciben 400. La web distingue error y ausencia de publicaciones.

## E21 — Generación de Prisma durante la verificación

- `typecheck` y `build` generan el cliente en el mismo directorio. Si se ejecutan simultáneamente
  pueden dar `EEXIST` o archivos generados incompletos. Ejecutarlos en orden y dejar que el comando
  regenere el cliente; no borrar datos ni editar migraciones para resolverlo.

## E22 — Vista previa de Modelo y Reglamento

- Si el documento no carga, verificar el PDF original y la respuesta de
  `/modelo-y-reglamento/pdf/{modelo|reglamento}`. Un 503 indica que no se pudo obtener un PDF
  válido de la fuente en el plazo y tamaño permitidos. El lector ofrece reintento y enlace oficial.
- Si la portada del Modelo abre pero sus hojas interiores no se dibujan, verificar que el
  decodificador CCITT de PDF.js responda desde `/modelo-y-reglamento/decoder/`. Debe quedar en la
  salida standalone de la misma versión que el worker. No relajar la política de seguridad.

## E23 — Enlace anterior a la vista previa de Nosotros

- Desde la aprobación del diseño, `/biblioteca/vista-previa` redirige a `/biblioteca` en todos los
  entornos. La redirección ocurre antes de renderizar, para que el enlace de revisión siga
  funcionando sin conservar una segunda página ni devolver un 200 con un estado de no encontrado.
