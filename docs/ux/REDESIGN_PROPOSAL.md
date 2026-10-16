# Propuesta de rediseño visual de la Biblioteca UAM

Estado: frontend vigente aprobado por el responsable del proyecto. La portada fue promovida a
`localhost:3000` el 21 de agosto de 2026 y el conjunto público e interfaces administrativas recibió
aprobación explícita el 15 de octubre de 2026. La validación institucional de marca por
Comunicación UAM continúa pendiente.

Última actualización: 15 de octubre de 2026.

La implementación funcional del Hito 1 se conserva. La primera dirección visual fue
rechazada, la segunda corrigió marca y contenido pero quedó demasiado plana, la tercera
reconstruyó jerarquía e interacción y la cuarta recuperó esa base después de una variante ajena,
redujo los patrones que parecían generados por IA e incorporó cultura visual específica de UAM.
No reintroduce franja o pie negros, amarillo de interfaz, copy promocional ni recortes agresivos de
fotografía. `docs/ux/DESIGN_SYSTEM.md` describe el estado visual vigente.

## Diagnóstico

### Lo valioso de la web original

La web de la Biblioteca Pablo Antonio Cuadra ya contiene la identidad y el inventario
editorial que deben ser nuestro punto de partida:

- Logotipo propio “UAM | Biblioteca Pablo Antonio Cuadra”.
- Turquesa, gris y blanco como firma principal de la experiencia digital.
- Fotografías auténticas de estudiantes, estanterías, espacios y Club de Lectura.
- Accesos a bases por suscripción, material bibliográfico, talleres, catálogo, preguntas
  frecuentes, horarios, reserva de sala, asesoría y sugerencias.
- Calendario, noticias, Club de Lectura y galería de la biblioteca.
- Misión, visión, modelo, reglamento, repositorio, revistas, Bibliodrive, boletines y
  estadísticas.
- Dirección, PBX, redes y enlaces institucionales.

La fotografía y los servicios son específicos de la Biblioteca UAM; ahí está el carácter
que la propuesta actual perdió.

### Problemas de la web original que no deben copiarse

- Arquitectura fragmentada entre menú, tarjetas, modales, formularios y sistemas externos.
- Información importante —horarios y proceso de reserva— publicada dentro de imágenes,
  difícil de buscar, actualizar y leer con tecnologías de asistencia.
- Fotografías del carrusel entregadas en algunos casos a solo 300 × 200 px.
- Etiquetas y jerarquías inconsistentes; algunos destinos aparecen duplicados o mezclados.
- Demasiados recursos del page builder y patrones de carrusel/modal sin una ruta clara.
- Formularios externos con experiencias visuales diferentes.

El rediseño debe conservar contenido y marca, no la deuda de experiencia o tecnología.

### Por qué la primera portada rechazada no funcionaba

- Usa un identificador tipográfico inventado en lugar del logotipo de la Biblioteca.
- Introduce azul marino, naranja y fondo “papel” como si fueran marca aprobada.
- El hero oscuro, la trama, el glow, las píldoras y tarjetas redondeadas producen una
  estética genérica de producto tecnológico.
- El bloque “01” es decorativo y no codifica información real.
- No utiliza las fotografías oficiales que muestran a la comunidad y el espacio.
- Expone lenguaje interno como “fixtures”, “contrato Koha” o “integración pendiente” en
  lugar de hablar como servicio bibliotecario.
- La interfaz se siente separada de la Universidad Americana y la Biblioteca original.

La base funcional, accesible y responsiva es reutilizable. La capa visual y la composición
de la portada deben reemplazarse.

## Evidencia de identidad observada

Los colores siguientes fueron muestreados de activos digitales publicados por la propia
Biblioteca; no sustituyen un manual de marca:

| Rol propuesto        | Muestra observada    | Uso                                        |
| -------------------- | -------------------- | ------------------------------------------ |
| Turquesa de logotipo | `#009BA8` medido     | Marca, enlaces, estados activos y focos    |
| Gris de logotipo     | `#7F8285` medido     | Identidad secundaria y texto auxiliar      |
| Turquesa de piezas   | `#0098A0` cuantizado | Titulares y bloques de servicio            |
| Turquesa suave       | `#DFF4F4` derivado   | Secciones de apoyo y estados seleccionados |
| Carbón               | `#202020` aproximado | Texto principal                            |
| Blanco               | `#FFFFFF`            | Fondo principal y respiración              |

La web original carga Montserrat y Source Sans Pro. La propuesta usaría Montserrat para
títulos/interfaz y Source Sans 3 para lectura, sujetas a confirmación de Comunicación UAM.
No se adoptará una tipografía condensada adicional sin identificar primero la usada en
las piezas oficiales.

Activos observados:

- Logo horizontal de Biblioteca y variantes 1x/2x/3x.
- Logo UAM blanco para fondos de contraste.
- Foto horizontal de estudiantes trabajando en la biblioteca.
- Foto del Club de Lectura frente a las estanterías, publicada hasta 2048 px.
- Fotografías de estanterías y del área de atención.
- Piezas de horario, Reserva Sala Rubén Darío y Asesorías en línea.

Para producción se deben solicitar a Comunicación los originales, permisos, recortes y
texto alternativo aprobado. Las piezas con texto se convertirán a HTML accesible; no se
usarán como sustituto del contenido.

## Dirección propuesta: “Biblioteca viva”

La Biblioteca no debe verse como un dashboard ni como una colección de tarjetas. Debe
sentirse como un espacio vivo de descubrimiento, acompañamiento y comunidad.

La composición será clara, luminosa y fotográfica. El turquesa oficial guiará la
interacción; el gris y el blanco sostendrán la lectura. Las estanterías, libros y personas
aportarán textura real en lugar de gradientes decorativos.

### Tesis de la portada

La primera pantalla debe responder en segundos:

1. ¿Qué puedo encontrar?
2. ¿Está abierta la biblioteca?
3. ¿Cómo reservo una sala o pido ayuda?
4. ¿Qué está pasando hoy?

### Estructura de la nueva portada

1. **Encabezado de marca**: logotipo oficial, navegación breve y acceso a cuenta sobre blanco.
2. **Hero fotográfico**: fotografía auténtica de alta resolución en su proporción original,
   nombre “Biblioteca Pablo Antonio Cuadra” y búsqueda. Sin falso eslogan, zoom ni recorte.
3. **Accesos principales**: bases por suscripción, material bibliográfico, inducciones y
   Catálogo de IA, con los nombres del sitio original.
4. **Servicios de biblioteca**: selector interactivo para horario, Reserva de salas,
   Asesorías en línea y Sugerencias bibliográficas.
5. **Bases de datos**: accesos a Vlex, DIGITALIA, eLibro, EBSCOhost, eBooks 7/24 y Access Medicina.
6. **Actualidad**: Calendario de eventos y noticias publicadas por la UAM.
7. **Club de Lectura**: bloque con fotografía, texto y enlace de ingreso oficiales.
8. **Footer institucional**: contacto y navegación sobre turquesa UAM, sin banda negra.

En móvil, búsqueda, estado de horario y acciones principales aparecen antes de cualquier
noticia. La portada no usa carruseles automáticos salvo el bloque de bases aprobado después: ese
caso avanza lentamente, tiene pausa visible, se detiene con hover/foco y respeta movimiento
reducido.

## Interacciones y movimiento

La sensación contemporánea vendrá de la respuesta de la interfaz, no de efectos
permanentes:

- Entrada inicial coordinada de logo, titular, búsqueda e imagen; una sola secuencia.
- Cambio de fuente de búsqueda mediante un indicador deslizante accesible.
- Subrayados y desplazamientos de 2–4 px en enlaces y servicios, sin escalar tarjetas.
- Revelado discreto de fotografía/editorial al entrar al viewport.
- Transición de altura/opacidad en navegación móvil y FAQ.
- Scroll-snap manual para galería móvil, con botones y contador.
- Estado “Abierta ahora / Cierra a…” solo al disponer de horario validado.
- Feedback inmediato en formularios; skeleton solo donde exista espera real.

Reglas: duraciones de 160–400 ms, transform/opacity, cero scroll hijacking, cero video de
fondo, cero animación decorativa infinita y respeto completo de `prefers-reduced-motion`. El
carrusel funcional es la única excepción automática y siempre ofrece pausa.

## Aprendizajes de referentes

- **MIT Libraries**: búsqueda como punto de partida; horas, ayuda, servicios y eventos como
  tareas inmediatas.
- **Stanford Libraries**: separa catálogo/artículos, muestra horario y ayuda experta, y usa
  colecciones e imágenes para construir identidad.
- **University of Michigan Library**: combina búsqueda, bases populares, planificación de
  visita y ayuda bibliotecaria en un recorrido corto.
- **Harvard Library**: utiliza piezas de colección reales y narrativa editorial sin
  convertir la portada en un tablero.
- **NC State Libraries**: organiza la profundidad por objetivos: encontrar, estudiar,
  investigar y crear.

La propuesta UAM tomará principios de jerarquía y servicio, no su estética de marca.

## Skills instaladas y aplicadas

Se instalaron y aplicaron las siguientes skills sobre el stack existente:

| Skill                                                  | Evidencia consultada                                            | Uso propuesto                                                     |
| ------------------------------------------------------ | --------------------------------------------------------------- | ----------------------------------------------------------------- |
| `anthropics/skills@frontend-design`                    | ~772 mil instalaciones; ~168 mil estrellas                      | Definir una dirección específica y evitar estética genérica de IA |
| `leonxlnx/taste-skill@redesign-existing-projects`      | ~244 mil instalaciones; ~72 mil estrellas; auditorías aprobadas | Auditar la interfaz existente antes de intervenirla               |
| `vercel-labs/agent-skills@web-design-guidelines`       | ~538 mil instalaciones; fuente Vercel                           | Revisar UX, accesibilidad y calidad web                           |
| `vercel-labs/agent-skills@vercel-react-best-practices` | ~628 mil instalaciones; ~30 mil estrellas                       | Mantener rendimiento de Next.js/React                             |
| `emilkowalski/skills@improve-animations`               | ~69 mil instalaciones; ~29 mil estrellas                        | Auditar movimiento con criterio y moderación                      |

Su efecto quedó materializado en la dirección editorial específica, la conservación del stack
Next.js/React, los patrones accesibles, la carga explícita de imágenes, los tokens de movimiento
y las variantes de `prefers-reduced-motion` documentadas en `plans/`.

## Plan de aprobación e implementación

### Fase 1 — Portada de propuesta (ejecutada)

- Se instalaron las skills aprobadas.
- Se obtuvieron logo y fotografías oficiales en resolución adecuada.
- Se reemplazó `/` después de la autorización explícita del responsable.
- Se diseñaron escritorio y móvil con contenido real de la web original.
- Se validaron contraste, teclado, responsive, reduced motion y build de producción.
- La portada recibió aprobación explícita para sustituir el build estable el 21 de agosto de 2026.

### Fase 2 — Sistema visual (ejecutada)

Se formalizaron tokens, tipografía, espaciado, comportamientos, iconografía, componentes,
fotografía y reglas de movimiento. Las rutas interiores usan una capa editorial aislada de la
portada y del backoffice para conservar jerarquía común sin convertir cada destino en la misma
plantilla.

### Fase 3 — Migración por recorridos (ejecutada)

Se rediseñaron biblioteca, servicios, recursos/bases, noticias/eventos, búsqueda, catálogo,
repositorio, revistas, contacto y páginas legales. También se crearon los destinos reales que no
existían localmente: modelo y reglamento, acceso abierto, material bibliográfico, capacitaciones,
BiblioDrive y boletines/estadísticas. Catálogo, repositorio, revistas y formularios conservan sus
fronteras externas explícitas. El backoffice no replica la composición editorial pública.

### Fase 4 — Aceptación parcial y siguiente iteración

La portada recibió aprobación explícita y sustituyó el build estable de `localhost:3000`. Las
rutas interiores aprobaron validaciones técnicas y se promovieron junto con ella, pero el
responsable indicó que todavía no le convencen visualmente. Deben conservar su contenido y
funcionalidad mientras una próxima iteración mejora composición, jerarquía e identidad; la
promoción técnica no debe registrarse como aprobación estética de esas pantallas.

## Criterios no negociables

- Usar el logo oficial sin redibujarlo, deformarlo o recolorearlo.
- No presentar colores muestreados como manual de marca definitivo.
- No inventar horarios, servicios, estadísticas, testimonios o integraciones.
- No publicar lenguaje técnico interno al usuario final.
- No usar imágenes de estudiantes fuera del contexto y permiso aplicable.
- No sacrificar accesibilidad o rendimiento por animación.
- No rediseñar todo el portal antes de aprobar una portada representativa.

## Fuentes públicas consultadas

- https://biblioteca.uam.edu.ni/
- https://biblioteca.uam.edu.ni/nosotros/
- https://biblioteca.uam.edu.ni/modelo-y-reglamento/
- https://biblioteca.uam.edu.ni/material-bibliografico/
- https://biblioteca.uam.edu.ni/capacitaciones-y-talleres/
- https://biblioteca.uam.edu.ni/busqueda/
- https://biblioteca.uam.edu.ni/boletines-y-estadisticas/
- https://www.uam.edu.ni/miembros-de-los-clubes-de-lectura-de-uam-culminan-actividades-del-i-semestre-2024/
- https://www.uam.edu.ni/uam-2024-un-ano-verde-de-innovacion-y-compromiso/
- https://www.uam.edu.ni/uam-rinde-homenaje-a-la-costa-caribe-con-raices-vivas-la-5ta-edicion-de-retazos/
- https://es.linkedin.com/posts/universidad-americana-uam-_uam-activity-7429278077102284800-U8Z4
- https://libraries.mit.edu/
- https://library.stanford.edu/
- https://www.lib.umich.edu/
- https://library.harvard.edu/
- https://www.lib.ncsu.edu/
- https://www.skills.sh/

El navegador integrado no expuso una pestaña controlable. La inspección visual completa se realizó
como alternativa con Chrome del sistema y Playwright en 1440, 768 y 390 px; se verificaron además
teclado, autoplay/pausa, movimiento reducido y Axe en escritorio y móvil.
