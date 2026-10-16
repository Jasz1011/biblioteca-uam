# Manejo de errores

## Contrato

- La API usa errores HTTP explícitos y conserva `X-Correlation-Id`.
- Las entradas inválidas se rechazan antes de acceder a persistencia.
- Una consulta pública ausente, menor de 2 o mayor de 120 caracteres responde 400.
- Un recurso publicado inexistente responde 404.
- Un token ausente o inválido responde 401; un token válido sin permiso responde 403.
- La web presenta estados vacíos y no sustituye una respuesta fallida con datos demostrativos.

## Diagnóstico

1. Comprobar `health/live` y `health/ready`.
2. Conservar el ID de correlación y revisar el fragmento mínimo de logs.
3. Confirmar PostgreSQL para contenido y Redis para sesiones.
4. En OIDC verificar issuer, audience, callback, `state`, `nonce` y scope; nunca registrar tokens.

## Prevención

- DTO y `ValidationPipe` con whitelist estricta.
- Prisma parametrizado y filtro público obligatorio.
- Throttling global.
- Timeouts en intercambio OIDC.
- Secretos únicamente por entorno.
