# Matriz de trazabilidad

Estado al 3 de noviembre de 2026. `Implementado` describe código disponible; no equivale a
validación institucional. `Pendiente UAM` identifica decisiones o infraestructura que el proyecto
no puede inventar.

## Requisitos funcionales

| ID    | Estado             | Componente principal                                        | Evidencia de cierre                                                         | Dependencia                          |
| ----- | ------------------ | ----------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------ |
| RF-01 | Parcial            | Directorios públicos, `LibraryService` y `/api/v1/services` | Inventario aprobado comparado uno a uno con las entradas activas            | Inventario definitivo de Biblioteca  |
| RF-02 | Implementado       | Enlaces de servicios y recursos                             | Recorrido de cada destino y matriz RNF-10                                   | Confirmación de destinos definitivos |
| RF-03 | Implementado       | `/api/v1/content/pages/:slug` y `/paginas/[slug]`           | Página publicada visible; borrador y seed ausentes                          | Contenido autorizado                 |
| RF-04 | Implementado       | `/api/v1/resources` y `/recursos`                           | Listado/detalle publicado y destinos protegidos o públicos según inventario | Catálogo seleccionado definitivo     |
| RF-05 | Implementado       | `/api/v1/theses` y `/tesis`                                 | Metadatos publicados, detalle y enlace de fuente                            | Fuente y licencia de metadatos       |
| RF-06 | Implementado       | `/api/v1/news` y `/noticias`                                | Listado/detalle publicado; borradores ausentes                              | Noticias autorizadas                 |
| RF-07 | Implementado       | `/api/v1/events` y `/eventos`                               | Listado/detalle publicado; borradores ausentes                              | Agenda autorizada                    |
| RF-08 | Implementado       | `/api/v1/faq` y `/preguntas-frecuentes`                     | Preguntas publicadas y navegación por ancla                                 | Respuestas autorizadas               |
| RF-09 | Implementado       | `/api/v1/search` y `/buscar`                                | Consulta conocida devuelve contenido; consulta inválida responde 400        | Conjunto final para aceptación       |
| RF-10 | Implementado       | `href` tipado por cada resultado                            | Selección abre la página o ancla correspondiente                            | Ninguna técnica                      |
| RF-11 | Implementado local | `/api/auth/login`, PKCE y proveedor OIDC                    | Redirección con `state`, `nonce` y PKCE                                     | Registro del cliente en IdP UAM      |
| RF-12 | Implementado local | Callback, validación JWT, Redis y cookie HttpOnly           | Respuesta válida crea sesión; respuesta inválida no la crea                 | Issuer, claims y claves UAM          |
| RF-13 | Implementado local | Guards API, `/api/v1/access/session` y gateway web          | 401 sin token, 403 sin permiso y acceso con `portal:access`                 | Matriz de permisos aprobada          |
| RF-14 | Implementado       | `ValidationPipe`, DTO estrictos y Prisma                    | Entradas inválidas responden 400 sin escritura                              | Ninguna técnica                      |

## Requisitos no funcionales

| ID     | Estado                                     | Evidencia requerida                                                  | Dependencia                                       |
| ------ | ------------------------------------------ | -------------------------------------------------------------------- | ------------------------------------------------- |
| RNF-01 | Preparado, no medido                       | Reporte p95 con 20 usuarios, 10 minutos y 1,000 registros sintéticos | Ambiente controlado representativo                |
| RNF-02 | Preparado, no medido                       | Reporte de tasa 5xx del mismo ensayo                                 | Ambiente controlado representativo                |
| RNF-03 | Parcial                                    | Análisis automatizado y matriz manual WCAG 2.2 por recorrido         | Personas evaluadoras y navegadores objetivo       |
| RNF-04 | Implementado, pendiente de evidencia final | Revisión de esquema, archivos y logs sin contraseñas institucionales | Política institucional de identidad               |
| RNF-05 | Pendiente UAM                              | Configuración y comprobación TLS 1.2+ de staging/producción          | Dominio, certificado y topología                  |
| RNF-06 | Preparado, no medido                       | Reporte de análisis de secretos de repositorio e imágenes            | Herramienta autorizada en CI                      |
| RNF-07 | Pendiente UAM                              | Registro de copia recuperable cada 24 h                              | Infraestructura y responsable de respaldo         |
| RNF-08 | Pendiente UAM                              | Inventario de siete copias diarias recuperables                      | Política de retención                             |
| RNF-09 | Pendiente UAM                              | Acta de restauración autorizada menor o igual a 8 h                  | Ventana, responsable y ambiente de ensayo         |
| RNF-10 | Parcial                                    | Matriz de rutas internas y destinos aprobados sin roturas            | Inventario definitivo y acceso desde red objetivo |

## Regla de cierre

Un requisito se considera `Validado` únicamente cuando su prueba, resultado, fecha, ambiente y
responsable quedan registrados. Los pendientes institucionales no se sustituyen con simulaciones;
Keycloak y los datos sintéticos solo sirven como evidencia de desarrollo controlado.
