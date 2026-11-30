# Alcance normativo de la tesis

Este documento resume el alcance que debe gobernar el código de la versión de predefensa.
Fue extraído de `CAPITULO_I_REVISADO.docx` y
`Capitulo_IV_Diseno_de_la_solucion_Biblioteca_UAM.docx`. Ante una contradicción entre
código, documentación histórica o prompts anteriores, prevalece este alcance y, finalmente,
el contenido completo de los capítulos aprobados.

## Objetivo general

Implementar una plataforma web integrada para el acceso centralizado a los servicios digitales
de la Biblioteca Universitaria Pablo Antonio Cuadra.

## Objetivos específicos

1. Especificar requisitos funcionales y no funcionales y sus criterios de aceptación a partir de
   las necesidades de los usuarios y las condiciones actuales de acceso.
2. Desarrollar la plataforma conforme con los requisitos y el alcance establecidos para los
   servicios digitales seleccionados.
3. Evaluar su cumplimiento mediante pruebas técnicas y validación con usuarios.

## Alcance

La solución proporciona un punto común de acceso a los servicios digitales seleccionados,
contenidos públicos, búsqueda, autenticación OIDC, validación de entradas y autorización.
Los enlaces a proveedores externos continúan siendo externos. La versión local puede usar
Keycloak como proveedor de prueba, sin presentarlo como identidad productiva de UAM.

La plataforma no sustituye todos los sistemas tecnológicos de la Biblioteca ni transforma
integralmente sus procesos administrativos o bibliotecarios. Las integraciones institucionales
requieren contrato, autorización, datos de prueba y responsable técnico antes de incorporarse.

### Preparación de documentos propios solicitada el 30/11/2026

Por solicitud explícita del responsable se incorpora una extensión técnica para servir PDF
desde Cloudflare R2 privado, conservando públicos los metadatos y exigiendo autorización API
para el documento. La conexión de prueba no acredita aprobación institucional de custodia
ni modifica por sí sola los requisitos académicos. El despliegue y la carga de tesis reales
requieren permisos de publicación y política de respaldo confirmados. El backoffice solicitado
no se incluye en esta conexión; sus actores y permisos siguen pendientes de definición.

## Requisitos funcionales

### Muestra local de inventario solicitada el 30/11/2026

El responsable solicitó una ampliación para inventario y métricas de tesis. La primera entrega
permite revisar una interfaz con datos ficticios, aislada de producción, sin operaciones editoriales
ni acceso a registros internos. Campos, actores y permisos propuestos se documentan en
THESIS_BACKOFFICE_HANDOFF.md para su aprobación antes de habilitar gestión real.
Por aclaración explícita del responsable, incluso esta muestra queda restringida a personal
con permiso de inventario validado en API; las cuentas de estudiantes no pueden acceder.
La asignación local de prueba no acredita un contrato de permisos con el IdP UAM.
No se considera cumplimiento adicional de RF-01 a RF-14 ni validación institucional.

| ID    | Prioridad | Exigencia                                                                             |
| ----- | --------- | ------------------------------------------------------------------------------------- |
| RF-01 | P0        | Mostrar una entrada por cada servicio activo del inventario aprobado.                 |
| RF-02 | P0        | Abrir el destino registrado al seleccionar un servicio.                               |
| RF-03 | P1        | Mostrar cada página informativa publicada solicitada por su ruta.                     |
| RF-04 | P1        | Mostrar los recursos digitales publicados del catálogo seleccionado.                  |
| RF-05 | P1        | Mostrar los metadatos públicos de cada tesis publicada solicitada.                    |
| RF-06 | P1        | Mostrar las noticias publicadas en su sección.                                        |
| RF-07 | P1        | Mostrar los eventos publicados en su sección.                                         |
| RF-08 | P1        | Mostrar las preguntas frecuentes publicadas en su sección.                            |
| RF-09 | P0        | Devolver contenido público coincidente ante una consulta no vacía.                    |
| RF-10 | P0        | Abrir el contenido público asociado al seleccionar un resultado.                      |
| RF-11 | P0        | Iniciar el flujo con el proveedor OIDC configurado cuando se solicite iniciar sesión. |
| RF-12 | P0        | Crear una sesión únicamente después de validar una respuesta de identidad válida.     |
| RF-13 | P0        | Denegar cualquier operación para la que el usuario no posea permiso aprobado.         |
| RF-14 | P0        | Rechazar entradas inválidas sin modificar datos persistentes.                         |

## Reglas de negocio

- RB-01: solo se ofrecen como oficiales los servicios del inventario aprobado.
- RB-02: el contenido no publicado no aparece en vistas públicas ni resultados.
- RB-03: un acceso externo identifica su destino antes de abandonar el portal.
- RB-04: una operación restringida exige autorización en la API además del control visual.
- RB-05: identidad y permisos se limitan a los datos necesarios entregados por el proveedor
  autorizado; no se infieren roles a partir de nombre, CIF o correo.

## Criterios de aceptación funcionales

- CA-01: cada servicio activo posee una entrada única y un destino válido.
- CA-02: páginas, recursos, tesis, noticias, eventos y preguntas publicadas aparecen en su
  sección; los registros no publicados no se exponen.
- CA-03: una consulta conocida devuelve el registro esperado y permite abrirlo; una consulta
  vacía se rechaza.
- CA-04: una respuesta OIDC válida crea sesión; una inválida no.
- CA-05: un actor sin permiso recibe denegación y la operación no se ejecuta.
- CA-06: una entrada inválida se rechaza sin alterar la persistencia.

## Requisitos no funcionales

| ID     | Prioridad | Exigencia y criterio verificable                                                                                                                |
| ------ | --------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| RNF-01 | P0        | API pública y búsqueda con p95 menor o igual a 3 s, 20 usuarios virtuales durante 10 minutos y al menos 1,000 registros de prueba documentados. |
| RNF-02 | P0        | Respuestas HTTP 5xx menores o iguales al 1 % bajo la carga definida en RNF-01.                                                                  |
| RNF-03 | P0        | Cumplir el 100 % de criterios WCAG 2.2 A/AA aplicables en páginas y recorridos evaluados, mediante matriz manual y análisis automatizado.       |
| RNF-04 | P0        | Mantener cero contraseñas institucionales en base de datos, archivos y registros de aplicación.                                                 |
| RNF-05 | P0        | Usar TLS 1.2 o superior en el 100 % de puntos protegidos propios del despliegue evaluado.                                                       |
| RNF-06 | P0        | Mantener cero secretos activos en repositorio e imágenes, comprobado mediante análisis documentado.                                             |
| RNF-07 | P1        | Crear al menos una copia de seguridad recuperable cada 24 horas.                                                                                |
| RNF-08 | P1        | Conservar al menos siete copias diarias recuperables.                                                                                           |
| RNF-09 | P1        | Restaurar el servicio en un máximo de ocho horas durante un ejercicio autorizado.                                                               |
| RNF-10 | P0        | Verificar el 100 % de rutas internas y destinos del inventario aprobado antes de la entrega.                                                    |

RNF-07 a RNF-09 pasan a P0 para producción cuando la UAM confirme infraestructura, responsables y
política de respaldo. Ningún resultado de rendimiento, accesibilidad, seguridad o recuperación se
declara cumplido sin conservar la evidencia correspondiente.

## Trazabilidad y evidencia

La relación vigente entre requisitos, componentes, estado, comprobaciones y dependencias se
mantiene en [`REQUIREMENTS_TRACEABILITY.md`](REQUIREMENTS_TRACEABILITY.md). El procedimiento mínimo
para producir evidencia reproducible está en [`VALIDATION_PLAN.md`](VALIDATION_PLAN.md).

## Funciones no confirmadas y fuera de la versión evaluable

- Backoffice o gestión editorial de alta, modificación y eliminación.
- Centro de Operaciones.
- Estadísticas de visitas o actividad digital.
- Solicitudes, préstamos, devoluciones, multas o decisiones en Koha.
- Kioscos, OCR, reconocimiento de carnet o reconocimiento facial.
- Ingestión de datos personales de estudiantes.
- Integraciones productivas con IdP UAM, Koha, EPrints, OJS u otros proveedores.
- Funciones, beneficios o resultados no medidos ni validados.

La gestión editorial no se considera requisito confirmado mientras no existan reglas de
publicación, actores y permisos aprobados. El código experimental fuera de alcance no debe
exponerse ni describirse como funcionalidad terminada.
