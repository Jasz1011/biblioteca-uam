# Manejo de errores

## Contrato

- La API usa errores HTTP explícitos y conserva `X-Correlation-Id`.
- Las entradas inválidas se rechazan antes de acceder a persistencia.
- Una consulta pública ausente, menor de 2 o mayor de 120 caracteres responde 400.
- Un recurso publicado inexistente responde 404.
- Un token ausente o inválido responde 401; un token válido sin permiso responde 403.
- El acceso a una base por suscripción sin sesión redirige al login OIDC. La redirección al
  proveedor ocurre únicamente después de que la API valida `portal:access`.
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
