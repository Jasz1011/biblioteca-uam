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

## Calidad y despliegue

La trazabilidad separa código implementado de evidencia validada. Rendimiento, accesibilidad,
seguridad, TLS y recuperación se declaran cumplidos únicamente después de ejecutar el procedimiento
de `docs/VALIDATION_PLAN.md` sobre un commit y ambiente identificados. Keycloak es un proveedor local
de prueba; no representa la configuración productiva de identidad de la UAM.
