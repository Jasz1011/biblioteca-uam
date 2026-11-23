# Entrega y continuidad

Última actualización: 22 de noviembre de 2026.

## Estado

La versión evaluable está alineada con `THESIS_SCOPE.md`: portal público con portada ilustrada
vectorial en capas (suelo, árboles y edificios), API de contenido, búsqueda pública, PostgreSQL,
OIDC y autorización explícita. La visión administrativa anterior fue retirada del código y no debe
recuperarse sin un cambio formal de alcance.

La revisión contra la versión casi final de los capítulos I a IV incorporó RNF-01 a RNF-10, una
matriz de trazabilidad y un plan mínimo de validación. El código rechaza parámetros públicos
inválidos y toda tesis nueva queda en `DRAFT` por defecto mediante una migración adicional.

La portada ilustrada fue revisada antes de publicación: conserva su composición aprobada, evita
promesas de IA o texto completo no implementadas, identifica los destinos externos y mantiene
animaciones compatibles con movimiento reducido. La prueba focalizada del carrusel, `typecheck` y
`build` quedaron en verde el 22 de noviembre de 2026.

## Inventario vigente

| Área         | Implementación                                                  |
| ------------ | --------------------------------------------------------------- |
| Portal       | Next.js App Router, diseño aprobado, responsive y accesibilidad |
| API          | NestJS, REST versionado, OpenAPI, validación y rate limiting    |
| Datos        | Prisma/PostgreSQL para contenido público seleccionado           |
| Identidad    | Authorization Code + PKCE; Keycloak solo local                  |
| Sesión       | Redis del lado servidor y cookie HttpOnly cifrada               |
| Autorización | Scope `portal:access` comprobado en API                         |

## Autenticación local verificada

- La cabecera refleja sesión autenticada y permite cerrarla sin exponer credenciales ni tokens.
- Los destinos por suscripción pasan por un redirector con lista permitida que exige sesión OIDC
  y validación API de `portal:access` antes de abandonar el portal.
- El recorrido local completo fue comprobado: formulario de Keycloak, callback PKCE, sesión Redis,
  validación API y retorno al recurso original. La API responde 401 sin token, 403 sin el permiso y
  200 cuando `portal:access` está presente.
- El usuario de prueba local se aprovisiona por CIF desde variables ignoradas por Git. La pantalla
  de Keycloak usa el tema visual de Biblioteca UAM y no solicita completar perfiles adicionales.

## Reglas de continuidad

- No mostrar `DRAFT` ni `isDevelopmentSeed=true`.
- No convertir enlaces externos en integraciones simuladas.
- No reintroducir rutas `/admin` ni aplicaciones eliminadas.
- Crear migraciones nuevas; nunca reescribir las ya aplicadas.
- Mantener los recorridos públicos y el diseño aprobado.
- No marcar un requisito como validado sin evidencia asociada a un commit y ambiente identificados.

## Evidencia pendiente

- Medición de rendimiento y tasa 5xx con la carga definida por RNF-01/RNF-02.
- Matriz manual completa WCAG 2.2 y análisis automatizado de los recorridos evaluados.
- Análisis documentado de secretos y verificación del inventario final de enlaces.
- Validación con usuarios mediante muestra, consentimiento e instrumento aprobados.
- TLS, respaldo, retención y restauración en infraestructura autorizada.

## Pendientes externos

Configuración del IdP UAM, claims y permisos aprobados, contenido definitivo, manual de marca,
dominios/TLS, política de privacidad, responsables de respaldo, protocolo de validación con usuarios
y contratos de cualquier integración futura.
