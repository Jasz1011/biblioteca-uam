# Sistema visual — Biblioteca viva

## Idea rectora

La nueva experiencia se construye alrededor de una biblioteca activa: personas investigando, conversando y creando en un espacio real de la UAM. La interfaz debe sentirse institucional sin ser rígida, contemporánea sin perder claridad y tecnológica sin convertir la arquitectura interna en contenido para el público.

## Marca y paleta

La paleta parte del logotipo y de las piezas de comunicación oficiales de la Biblioteca Pablo Antonio Cuadra.

| Token              | Valor     | Uso                                                 |
| ------------------ | --------- | --------------------------------------------------- |
| Turquesa UAM       | `#009ba8` | Marca, acciones principales y señales de navegación |
| Turquesa profundo  | `#006d75` | Estados activos y contraste sobre fondos claros     |
| Grafito            | `#242829` | Texto principal                                     |
| Gris institucional | `#7f8285` | Texto secundario y divisores                        |
| Turquesa niebla    | `#dff4f4` | Secciones suaves, selección y estados de apoyo      |
| Niebla             | `#f3f7f7` | Superficies de descanso                             |
| Blanco             | `#ffffff` | Fondo principal y contraste                         |

No se extienden el azul marino, naranja, amarillo ni fondos negros de propuestas anteriores. La interfaz pública utiliza blanco, turquesas derivados de la marca y grises institucionales. Los contrastes se validan contra WCAG 2.2 AA antes de cerrar el hito.

## Tipografía

- **Titulares y navegación:** `Montserrat`, con pesos 600–800, para conservar el carácter gráfico de las comunicaciones institucionales.
- **Lectura e interfaz:** `Source Sans 3`, con pesos 400–700, para textos largos, formularios y metadatos.
- Las fuentes se alojan localmente o se sirven mediante `next/font`; no hay dependencia de CSS remoto en tiempo de ejecución.
- La escala usa `clamp()` y mantiene líneas de texto entre 55 y 72 caracteres.

## Estructura de la portada

1. Cabecera blanca con logotipo oficial y navegación principal.
2. Hero editorial superpuesto: nombre oficial sobre panel blanco, fotografía de alta resolución en su proporción original y búsqueda protagonista entre ambas capas.
3. Mesa de búsqueda con entrada grande, atajo `/` y ámbitos Todo el portal, Tesis UAM y Recursos digitales.
4. Accesos principales en composición asimétrica con los nombres oficiales: bases de datos, material bibliográfico, inducciones y Catálogo de IA.
5. Selector por pestañas para Horario, Reserva de salas, Asesorías en línea y Sugerencias bibliográficas; admite puntero y flechas de teclado.
6. Bases de datos por suscripción en un rail manual con botones y `scroll-snap`.
7. Calendario y noticias institucionales publicadas en el sitio UAM.
8. Club de Lectura con texto y fotografía oficiales, más pie turquesa institucional.

## Elemento distintivo

El “lomo de conocimiento” es la barra vertical turquesa que acompaña fotografías y encabezados. La tercera iteración lo combina con marcos desplazados de borde nítido, numeración editorial y retículas turquesa de baja opacidad. Estos gestos crean profundidad sin introducir negro, amarillo, degradados de campaña, píldoras o recortes fotográficos.

## Componentes

- Botones rectangulares con esquinas moderadas; no se usan píldoras por defecto.
- Tarjetas solo cuando representan un objeto navegable. Los cuatro accesos principales no repiten una cuadrícula uniforme; codifican prioridad mediante tamaño y composición.
- La búsqueda conserva etiqueta programática, foco visible, atajo `/` y botón textual; el cambio de ámbito actualiza acción, etiqueta y placeholder.
- Los servicios usan semántica `tablist`/`tabpanel`, roving `tabIndex` y flechas, Inicio y Fin.
- El rail de bases es manual, tiene nombre accesible y conserva la semántica nativa de los enlaces.
- Iconos Lucide únicamente para acciones reconocibles y siempre acompañados por texto o nombre accesible.
- Estados vacíos y de error hablan a la persona usuaria; los detalles de integración quedan en documentación técnica.
- Imágenes locales con dimensiones o `fill` + `sizes`, texto alternativo concreto y prioridad solo para la fotografía principal.

## Movimiento

Los valores y verificaciones completas viven en `plans/`.

- Controles: 120–160 ms.
- Cambios de estado: 220 ms.
- Entradas editoriales: 480 ms como máximo.
- Curva de salida: `cubic-bezier(0.23, 1, 0.32, 1)`.
- Menú móvil: `cubic-bezier(0.32, 0.72, 0, 1)`.
- Solo se animan `transform` y `opacity`; color, borde y sombra pueden transicionar sin movimiento.
- `prefers-reduced-motion` elimina desplazamientos, pero conserva retroalimentación de color y opacidad.

## Autocrítica previa a implementación

- El hero podría parecer una campaña universitaria genérica si se agrega copy promocional; por eso conserva únicamente el nombre oficial, búsqueda y fotografía de biblioteca.
- Una lista de servicios demasiado editorial puede perder explorabilidad en móvil; cada fila conserva un área táctil completa de al menos 44 px.
- La foto principal se descargó en 8207 × 5471 y se muestra con ancho fluido y altura automática; no utiliza `cover`, zoom ni recorte.
- No se muestran métricas, testimonios ni disponibilidad inventada. Lo que todavía depende de una integración se presenta como acceso al sistema oficial o ayuda humana.

## Fuentes de contenido visual

Los activos de producción provienen del sitio y las piezas públicas oficiales de la Biblioteca UAM. Cada archivo incorporado debe quedar inventariado en `apps/web/public/images/uam-library/README.md` con su URL de origen y uso previsto.
