# BiblioUAM — Fase 3: revisión, publicación y retirada

**Estado:** diseño del flujo de la [gestión editorial local](BIBLIOUAM_EDITORIAL.md).
Los expedientes tienen un estado editorial propio, separado de `ThesisReference.status`
(`DRAFT` y `PUBLISHED`). La matriz productiva de permisos queda pendiente de aprobación.

## Qué se aprueba

Se aprueba una **versión concreta** de la ficha: metadatos, fuente, condiciones de acceso y
versión del PDF si corresponde. Corregir una ficha publicada crea una nueva versión de
trabajo; la versión visible no cambia hasta que se publique su reemplazo. Una aprobación
deja de ser válida si cambian los datos revisados o las condiciones de acceso.

```text
Borrador → En revisión → Aprobada → Publicada → Retirada
En revisión o Aprobada → Borrador (corrección)
Retirada → nuevo borrador (propuesta de restitución)
```

## Transiciones y permisos propuestos

Los nombres de capacidades son funcionales, no roles asignados ni claims del IdP.
La API debe validar identidad, capacidad, alcance sobre la colección y versión esperada
en cada acción. `portal:access` y `theses:inventory:read` no autorizan ninguna transición.

| Desde → hacia                        | Acción y capacidad                 | Condición y resultado                                                                                                                                                                               |
| ------------------------------------ | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Borrador → En revisión               | Enviar · editar                    | Cumple los mínimos del tipo, cuenta con procedencia y política de acceso, y no tiene duplicados sin resolver. La versión queda congelada para revisión.                                             |
| En revisión → Borrador               | Solicitar corrección · revisar     | Motivo obligatorio. Permite editar y exige enviar de nuevo.                                                                                                                                         |
| En revisión → Borrador               | Recuperar para edición · editar    | Motivo obligatorio. Solo antes de una decisión y sin ocultar observaciones anteriores.                                                                                                              |
| En revisión → Aprobada               | Aprobar · revisar                  | Revisor distinto de quien editó esa versión, como regla inicial propuesta. Verifica derechos, destino, metadatos y archivo si aplica. No cambia la visibilidad.                                     |
| Aprobada → Borrador                  | Devolver para corrección · revisar | Motivo obligatorio. Invalida la aprobación antes de reabrir la edición.                                                                                                                             |
| Aprobada → Publicada                 | Publicar · publicar                | Revalida la misma versión aprobada y la vigencia de su autorización. Activa una única versión pública y conserva la anterior como histórica si la reemplaza.                                        |
| Publicada → Retirada                 | Retirar · retirar                  | Motivo obligatorio. Quita la ficha del catálogo, buscador y descarga interna para nuevas consultas; conserva el historial y el archivo. Una versión pendiente no puede reactivarla automáticamente. |
| Retirada → nueva versión en Borrador | Proponer restitución · editar      | La ficha sigue retirada. Recorre una revisión y publicación nuevas; no restaura permisos ni archivos automáticamente.                                                                               |

Cualquier transición no incluida se rechaza. En una ficha con una versión pública y una
corrección pendiente, la interfaz interna futura debe distinguir el estado de trabajo de la
visibilidad pública. Los borradores, las notas y las versiones históricas no se exponen en
las rutas actuales; un eventual acceso interno a versiones deberá autorizarse aparte.

## Auditoría, errores y retirada

- Registrar por evento: ficha, versión, estado anterior y nuevo, acción, actor autenticado,
  fecha del servidor, motivo cuando aplique e identificador de correlación. Guardar el cambio y
  el evento juntos: si falla la auditoría, no se aplica la transición. No guardar tokens, claves
  de R2 ni enlaces firmados en el historial.
- Si dos personas actúan sobre una versión desactualizada, devolver conflicto sin reemplazar
  el trabajo de la otra. Un reintento de la misma operación no debe repetir la acción ni generar
  otro evento exitoso. Ante conflicto, recargar la versión vigente y revisar antes de reenviar.
- Denegar accesos sin permiso y no revelar el contenido privado en el mensaje de error. Si la
  validación o la infraestructura falla, conservar la visibilidad previa. Mostrar confirmación
  de publicación o retirada solo cuando se haya registrado el cambio.
- Retirar en BiblioUAM no retira copias de terceros ni revoca vínculos ya emitidos por sí solo.
  El gateway actual emite enlaces R2 de 60 segundos; un enlace ya firmado puede funcionar hasta
  su vencimiento. Biblioteca y TI deben definir el procedimiento para una revocación urgente.

## Casos mínimos de aceptación del futuro piloto

| Caso                                                                                          | Resultado esperado                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Una tesis, un libro y una revista pasan revisión con sus campos específicos.                  | Ningún registro aparece en el catálogo antes del acto de publicación. Los tres aparecen después con la versión aprobada.                                                               |
| Intento de publicar sin revisión, con derechos vencidos o con una aprobación de otra versión. | La API deniega; ni el catálogo ni el historial de transiciones exitosas cambian.                                                                                                       |
| Cuenta estudiantil, cuenta de solo lectura o personal fuera del alcance asignado.             | No puede enviar, revisar, publicar ni retirar por interfaz ni mediante una solicitud directa.                                                                                          |
| Nueva versión de una ficha publicada, dos acciones simultáneas o reintento.                   | La versión anterior sigue visible hasta sustituirse; solo un cambio exitoso por operación.                                                                                             |
| Retirada con versión pendiente o descarga firmada anterior.                                   | El catálogo, detalle, búsqueda y firma nueva dejan de ofrecer la ficha; no se reabre al aprobar la versión pendiente. La URL anterior conserva solo el efecto que permita su vigencia. |
| Falla de persistencia del historial.                                                          | Se conserva el estado anterior y se informa que la acción no se completó.                                                                                                              |

**Decisiones pendientes.** Biblioteca debe aprobar quién revisa, si se prohíbe la
autoaprobación, quién publica o retira y cómo se atienden retiradas urgentes. TI debe aprobar
los permisos por acción y colección, y la retención, consulta y recuperación del historial.
La siguiente fase será pilotear el circuito aprobado antes de habilitar una importación masiva.
