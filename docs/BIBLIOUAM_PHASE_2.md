# BiblioUAM — Fase 2: fichas y preparación de carga

**Estado:** criterios de diseño para la [gestión editorial local](BIBLIOUAM_EDITORIAL.md).
El uso institucional, la clasificación definitiva y la custodia requieren aprobación de
Biblioteca y TI.

## 1. Qué representa cada ficha

| Tipo    | Unidad propuesta                                                       | Datos específicos a confirmar con Biblioteca                                                                                                                                                                                        |
| ------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tesis   | Un trabajo académico individual.                                       | Autorías, carrera o programa, facultad, grado cuando conste y año de aprobación o defensa según la fuente aceptada.                                                                                                                 |
| Libro   | Una edición identificable en un formato determinado, no cada ejemplar. | Autoría personal o institucional, editorial, edición, idioma, formato e ISBN cuando exista. Una edición o formato distinto puede requerir otra ficha.                                                                               |
| Revista | Una publicación seriada, por título y medio, en el primer piloto.      | Entidad editora, medio e ISSN cuando exista. Volumen y número se anotan si la referencia apunta a un ejemplar concreto; no son la identidad de la revista. El alta individual de números o artículos queda fuera del primer piloto. |

Una futura creación de borrador pediría **tipo explícito y título**. El sistema generaría el
identificador interno. Para enviar a revisión, la propuesta exige procedencia verificable,
los mínimos que Biblioteca apruebe para cada tipo y la condición de acceso al documento
(sin archivo, referencia externa o PDF privado autorizado). El diagnóstico de faltantes
básicos de la fase 1 no decide por sí solo si una ficha puede avanzar.

- Los datos comunes hoy disponibles son `title`, `abstract`, `authors`, `faculty`,
  `year`, `keywords` y `materialType`. La carrera no equivale a la facultad, y la editorial
  no debe ir en el campo de autoría. En revistas, el año puede referirse a un número y no al
  inicio de la publicación: Biblioteca debe fijar qué fecha se registra.
- Para la procedencia, distinguir el sistema de origen, su identificador estable, la URL
  de referencia y, si corresponde, la evidencia interna que autoriza custodiar o difundir
  el documento. No copiar observaciones internas ni claves de almacenamiento a la ficha pública.
- El modelo `ThesisReference` no guarda todavía carrera, edición, ISBN, ISSN ni derechos como
  campos separados. Añadirlos requeriría una migración aditiva tras la aprobación. No cambiar
  retrospectivamente los `id`, `externalId`, `slug`, estados ni enlaces existentes.
- Si un dato no consta, no inventarlo. La política de valores ausentes y excepciones debe
  quedar aprobada antes de importar registros; no usar fechas ficticias ni texto de relleno.

## 2. Duplicados: bloquear coincidencias confirmadas, advertir las demás

| Señal                                                                                                                                                     | Tratamiento propuesto                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mismo tipo, fuente autorizada e identificador externo verificable.                                                                                        | Devolver conflicto al intentar crear otra ficha. Reintentar una carga no debe crear una segunda ficha ni sobrescribir la existente.                                                      |
| Libro con el mismo ISBN validado de la misma edición y formato, o revista con el mismo ISSN validado para el mismo medio.                                 | Advertir y contrastar la ficha con la fuente. No fusionar ni sobrescribir automáticamente. En revistas, compartir ISSN con otro número no convierte dos números distintos en duplicados. |
| Tesis sin ID externo con coincidencia de título, autoría y año; libro o revista sin identificador normalizado con coincidencia en los campos comparables. | Marcar como posible coincidencia. Normalizar solo la comparación, sin alterar títulos, nombres ni la grafía de la fuente.                                                                |
| Mismo archivo PDF.                                                                                                                                        | Una huella idéntica señala los mismos bytes, no una ficha duplicada ni una autorización de uso compartida. El vínculo a cada ficha requiere revisión.                                    |

La detección inicial puede producir un informe de incidencias sin escribir en PostgreSQL ni
en R2. La futura comprobación de identificadores debe resistir reintentos y altas simultáneas;
un aviso previo en pantalla no sustituye la verificación en la API. Los mensajes de
coincidencia no deben revelar el contenido ni las referencias privadas de un borrador.

Referencias: [Agencia Internacional del ISBN](https://www.isbn-international.org/content/what-isbn/10)
y [Centro Internacional del ISSN](https://www.issn.org/understanding-the-issn/what-is-an-issn/).

## 3. Carga privada: condiciones para el primer piloto

1. Empezar con una ficha y un PDF de prueba autorizado por cada tipo. Usar un entorno aislado;
   no importar desde Drive ni conceder acceso a sus carpetas.
2. Mantener la capacidad de cargar separada de la capacidad de consultar y publicar. La API
   deberá comprobar el permiso y el destino autorizado antes de aceptar el archivo. La cuenta
   de estudiante y el permiso `theses:inventory:read` no autorizan escrituras.
3. Validar tamaño permitido, contenido PDF (no solo extensión), integridad y resultado de
   revisión de seguridad; Biblioteca/TI deben fijar límites y política de cuarentena. La
   referencia se genera en servidor: no aceptar claves arbitrarias desde el navegador,
   sobrescribir objetos ni usar el nombre del archivo como identificador de la ficha.
4. Asociar una versión solo tras verificar la carga. Si falla la asociación, dejar una
   incidencia recuperable sin publicar ni borrar el documento anterior. Guardar quién
   hizo la operación y el resultado, sin registrar credenciales ni enlaces firmados.
5. Comprobar que ningún borrador o archivo sin autorización se sirva por el catálogo o el
   gateway de descarga. Conservar la descarga vigente de PDFs autorizados; el formato interno
   de las nuevas claves deberá ser compatible o migrarse explícitamente.

## 4. Qué debe quedar aprobado

| Responsable     | Decisión para iniciar el desarrollo con escrituras                                                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Biblioteca      | Validar los campos y excepciones por tipo, la unidad de registro de revistas, las fuentes autorizadas, qué constituye duplicado y quién resuelve coincidencias y derechos. |
| TI / Identidad  | Confirmar quién puede crear, editar y cargar, cómo se emiten y validan los permisos y qué entorno se autoriza para el piloto.                                              |
| Biblioteca y TI | Confirmar custodia, límite de tamaño, tratamiento de archivos rechazados, versiones, retención y recuperación.                                                             |

Casos de aceptación propuestos: tres fichas válidas revisadas, identificador repetido sin
duplicación, dos ediciones legítimas sin fusión, revista y número sin confusión de identidad,
PDF rechazado sin vínculo persistido y cuenta de solo lectura denegada. **Guardar o cargar
no publica**: la revisión y la publicación forman parte de la fase siguiente.
