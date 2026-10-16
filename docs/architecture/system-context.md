# Contexto del sistema

```text
Persona usuaria
      |
Next.js web ---- OIDC/PKCE ---- IdP UAM futuro
      |                         Keycloak solo en desarrollo
NestJS API
      |---- PostgreSQL: contenido público y metadatos seleccionados
      +---- Redis: sesiones OIDC del lado servidor

Enlaces externos identificados ---- catálogo / repositorio / revistas / bases
```

## Fronteras

La API expone únicamente contenido `PUBLISHED` con `isDevelopmentSeed=false`, valida entradas,
limita solicitudes y vuelve a verificar identidad y permisos en endpoints protegidos. Los portales
externos permanecen como destinos enlazados; no existe una integración productiva implícita.

## Decisiones

Next.js conserva la interfaz pública aprobada. NestJS concentra consulta, validación y control de
acceso. PostgreSQL es la fuente de los registros públicos que pertenezcan a esta plataforma y Redis
almacena las sesiones OIDC; el navegador recibe solo una referencia opaca cifrada.
