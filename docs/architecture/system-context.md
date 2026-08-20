# Contexto del sistema

```text
Público / editor
       |
   Next.js web ---- OIDC ---- IdP UAM (Keycloak solo en desarrollo)
       |
   NestJS API ---- PostgreSQL (dominios nuevos)
       |  \
       |   Redis / worker / almacenamiento / correo
       |
       +-- puertos de integración -- Koha / EPrints / OJS / directorio / analítica
```

## Fuentes de verdad

PostgreSQL conserva páginas, noticias, eventos, recursos, servicios, FAQ, referencias,
auditoría y mapeos nuevos. Koha conserva catálogo y circulación; EPrints conserva
documentos; OJS conserva el proceso editorial. No se copian indiscriminadamente.

## Límites de confianza

El navegador, IdP, API, red de datos y proveedores externos son límites separados. La
sesión web es cifrada y HttpOnly; la API vuelve a verificar cada token. Los adaptadores
normalizan respuestas externas y aplican timeout, errores y degradación explícita.
