# Auditoría de fidelidad institucional del portal Biblioteca UAM

Fecha de revisión: 30 de noviembre de 2026. Rama: `main`, HEAD `3f649df`.
Incluye el árbol de trabajo local y sus ajustes de tesis todavía sin publicar.

## Conclusión

El portal conserva una base técnica y visual aprovechable, pero su contenido no está suficientemente
alineado con la Biblioteca. Agregamos páginas, clasificaciones, frases y pasos intermedios sin una
aprobación editorial identificable. En algunos casos, además de agregar texto, cambiamos el significado
del acceso original o prometemos una capacidad que el sistema no ofrece.

La corrección debe ser editorial y funcional antes que visual: conservar el diseño aprobado, retirar
contenido no autorizado, recuperar destinos concretos y distinguir los sistemas existentes de las
funciones nuevas de la tesis. No corresponde borrar todo lo que no existía antes: búsqueda pública,
OIDC, contenido publicado y metadatos de tesis siguen formando parte del alcance aprobado.

Este informe no autoriza bajas de datos ni aplica cambios a la aplicación. El backoffice queda fuera
de esta revisión por indicación del responsable.

## Cobertura y criterio

- Portal local: 28 patrones de página fuera del backoffice (22 fijos y 6 dinámicos). Se recorrieron
  las tres fichas estáticas de servicios, las 64 fichas de tesis de muestra, los casos sin ficha y los
  estados de acceso. Se comprobó el listado en sus ocho páginas, sin repetir fichas.
- Navegación: 108 destinos internos de página observados, incluidas variantes de diagnóstico, todos
  recorridos; 71 enlaces protegidos comprobados sin sesión y 98 enlaces de inicio de sesión revisados
  por su destino interno. No se ejecutó 98 veces el mismo mecanismo de autenticación.
- Sitio original: 32 rutas HTML de Biblioteca en el inventario de portada, menú, intranet y mapas
  públicos, incluidas páginas de plantilla, archivo de noticias y fichas documentales. Los sitios
  externos se verificaron en el destino enlazado, no como sitios que deban migrarse completos.
- Destinos: 114 URL HTTP distintas en el inventario principal, 99 con respuesta HTTP (85 con 2xx,
  que no siempre significó contenido accesible) y 15 sin respuesta HTTP verificable. Se añadieron
  comprobaciones específicas del catálogo, dos PDF incrustados y el QR de asesorías.
- Documentos: firma PDF en siete guías y ocho boletines; se contrastaron título/contenido inicial
  de las guías y se revisó el reglamento enlazado por el visor oficial. Los boletines de gran tamaño
  se verificaron como archivos, no página por página.
- Acceso: pruebas con y sin sesión y con y sin permiso, exclusivamente en Keycloak local; una
  descarga de muestra en R2 y cierre de la sesión de prueba. Sin credenciales institucionales.
- Comprobación a 390 px de 36 pantallas/variantes: no se observó desbordamiento horizontal del
  documento. No equivale a una evaluación completa de accesibilidad.

No se afirma que una página sea falsa solo porque no esté en el menú. Diez rutas probadas en el
dominio original respondieron **301 hacia la portada**, no 404. Esto demuestra que esas direcciones
no entregaban una página independiente durante la revisión; no demuestra la inexistencia de todo
contenido relacionado. El [mapa de páginas](https://biblioteca.uam.edu.ni/page-sitemap.xml) no
incluye esas rutas; el [índice de mapas](https://biblioteca.uam.edu.ni/sitemap_index.xml) sí
permitió descubrir publicaciones y archivos fuera del menú. El índice REST de WordPress
respondió 401 y no se intentó eludir esa restricción.

Prioridades: **P0**, corregir antes de volver a presentar el portal como institucional; **P1**, completar
para la entrega editorial; **P2**, coherencia y mantenimiento. Son prioridades de esta auditoría, no
una modificación de las prioridades RF/RNF de la tesis.

## Matriz de páginas y decisiones propuestas

| Ruta local                          | Diagnóstico                                                                                                               | Decisión propuesta                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `/`                                 | Diseño aprobado; varios textos y destinos añadidos.                                                                       | Conservar composición y arte; corregir etiquetas, enlaces y afirmaciones señaladas abajo.                                   |
| `/biblioteca`                       | Corresponde a [Nosotros](https://biblioteca.uam.edu.ni/nosotros/), pero reescribe misión/visión y omite el equipo.        | Conservar como equivalente de Nosotros; restaurar contenido autorizado y reducir bloques promocionales.                     |
| `/servicios`                        | Directorio y experiencia editorial creados para el portal; no equivalente independiente observado.                        | Retirar como página principal salvo aprobación expresa. Mantener accesos a servicios reales en sus ubicaciones pertinentes. |
| `/servicios/asesoria-bibliografica` | Página nueva para una asesoría que sí tiene pieza institucional.                                                          | Consolidar en un acceso compacto con información fiel y canal confirmado.                                                   |
| `/servicios/formacion-de-usuarios`  | Duplicado de capacitación.                                                                                                | Retirar duplicado y conservar `/capacitaciones-y-talleres`.                                                                 |
| `/servicios/reserva-de-espacios`    | Página nueva para una reserva real; no permite reservar en el portal.                                                     | Volver a una pieza informativa breve y canal oficial; no ofrecer una reserva automática inexistente.                        |
| `/recursos`                         | Nuevo directorio que repite accesos de portada y otras páginas.                                                           | Retirar como capa obligatoria o justificarlo como único directorio aprobado de RF-04. No borrar recursos publicados.        |
| `/material-bibliografico`           | Su significado fue cambiado de guías/tutoriales a suscripciones.                                                          | Corregir y recuperar los materiales reales.                                                                                 |
| `/catalogo`                         | Explicación intermedia; el destino enlazado devuelve 403.                                                                 | Usar la ruta exacta del catálogo como acceso externo identificado.                                                          |
| `/revistas`                         | Explicación intermedia antes del portal externo.                                                                          | Mismo criterio que catálogo; conservar el acceso, no la página de relleno.                                                  |
| `/bibliodrive`                      | Categorías resumidas; todos sus botones vuelven a la misma página externa.                                                | Conectar colecciones aprobadas concretas o dejar un único acceso honesto.                                                   |
| `/busqueda`                         | Reconoce áreas, pero no entrega los destinos de cada área.                                                                | Conservar como acceso abierto y completar su función real.                                                                  |
| `/buscar`                           | Función nueva exigida por RF-09/RF-10, distinta del acceso abierto.                                                       | Conservar y describir solo su alcance real: contenido público del portal.                                                   |
| `/modelo-y-reglamento`              | Fuente real con síntesis propia; el botón del PDF vuelve a la portada.                                                    | Conectar los documentos reales y retirar reinterpretación institucional no aprobada.                                        |
| `/boletines-y-estadisticas`         | Períodos reales, enlaces genéricos y estadísticas sin documentos individuales.                                            | Conservar; abrir cada publicación correspondiente.                                                                          |
| `/capacitaciones-y-talleres`        | Página y formulario oficiales identificados.                                                                              | Conservar, eliminar duplicación y confirmar modalidades/redacción.                                                          |
| `/preguntas-frecuentes`             | Acceso de portada original sin ancla operativa; el reglamento contradice el límite único de renovaciones de la FAQ local. | Conservar RF-08, corregir la excepción documentada y ratificar el resto.                                                    |
| `/contacto`                         | Página nueva; teléfono, ubicación y horario tienen respaldo.                                                              | Reubicar información en pie/ayuda o conservar solo si aporta una necesidad aprobada.                                        |
| `/noticias`                         | Sección RF-06; mezcla noticias de API y selección estática con tratamiento editorial nuevo.                               | Conservar; títulos, fechas, fuente y selección autorizados, sin marca editorial inventada.                                  |
| `/eventos`                          | Sección RF-07; catálogo local vacío no equivale a ausencia de actividad institucional.                                    | Conservar y precisar estado; acordar fuente de agenda.                                                                      |
| `/tesis`                            | Función propia RF-05; no es automáticamente una réplica de Acervo.                                                        | Conservar catálogo aprobado; separar identidad, registros reales y muestra local.                                           |
| `/accesibilidad`                    | Información técnica nueva, no una certificación institucional.                                                            | Conservar ayuda útil; no declarar conformidad no evaluada.                                                                  |
| `/privacidad`                       | Texto explícitamente provisional, noindex.                                                                                | Sustituir por información aprobada antes del despliegue; no confundir noindex con aprobación o privacidad.                  |

Las plantillas `/paginas/[slug]`, `/recursos/[slug]`, `/noticias/[slug]`, `/eventos/[slug]` y
`/tesis/[slug]` no deben borrarse en bloque: sirven contenido individual contemplado en RF-03–RF-07.
Su publicación exige registros y fuentes autorizados. `/acceso`, `/perfil` y los gateways de acceso
son recorridos técnicos, no páginas editoriales que deban imitar WordPress.

## Hallazgos y cambios concretos

### 1. Servicios y arquitectura de información

**H01 · P0 · Se convirtió una agrupación nuestra en catálogo institucional.**
`apps/web/app/servicios/page.tsx` agrega ocho entradas de `libraryServices`, incluso cuando la API
no devuelve servicios. `services-experience.tsx` suma una narrativa propia. Que una prestación
exista no valida esta clasificación ni que sea una página principal. Retirar el catálogo añadido
como pieza institucional hasta aprobar inventario y ubicación; no suprimir prestaciones reales.

**H02 · P1 · Hay dos páginas para la misma capacitación.**
`/servicios/formacion-de-usuarios` y `/capacitaciones-y-talleres` utilizan el mismo contenido base.
Concentrar la información y el enlace en la segunda, equivalente a la
[página oficial](https://biblioteca.uam.edu.ni/capacitaciones-y-talleres/).

**H03 · P1 · Asesoría y reserva ganaron páginas, no capacidades.**
Las piezas institucionales describen asesoría y reserva con coordinación del personal. La ficha
local de reserva no realiza una solicitud: termina en `/contacto`. Mantener las instrucciones
respaldadas y quitar bloques que aparenten un trámite propio. Verificar el destino de asesoría
contra el QR original, sin asumir que cualquier formulario de capacitación es equivalente.
Fuentes: [reserva](https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Reserva-Sala-Ruben-Dario_770.4-x-642-.jpg)
y [asesorías](https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Asesorias-en-linea_770.4-x-642-px.jpg).

**H04 · P1 · El menú define una estructura distinta sin inventario aprobado.**
`components/site-header.tsx` prioriza Biblioteca, Servicios, Recursos, Tesis, Noticias y Eventos.
Revisar etiquetas y destinos con Biblioteca, conservando la apariencia del componente. Las funciones
nuevas de la tesis deben quedar identificadas como tales, no como páginas heredadas.

**H05 · P1 · Recursos repite la navegación y multiplica los pasos.**
`app/recursos/page.tsx` y `resources-experience.tsx` agregan otro recorrido para llegar a destinos
ya disponibles. Eliminar duplicaciones y las instrucciones genéricas. RF-04 exige mostrar recursos
publicados; no obliga a mantener este directorio editorial específico.

### 2. Material bibliográfico y destinos

**H06 · P0 · El botón de portada Material bibliográfico abre otro servicio.**
`app/page.tsx:148` apunta a `/catalogo`. Corregirlo a `/material-bibliografico` una vez restaurada
esa página. No cambiar el título para disimular el destino incorrecto.

**H07 · P0 · La página Material bibliográfico perdió su contenido real.**
`app/material-bibliografico/page.tsx` muestra seis proveedores y un login. La
[fuente institucional](https://biblioteca.uam.edu.ni/material-bibliografico/) contiene guías de usuario
y tutoriales, con PDF específicos. Retirar el directorio de suscripciones de esa ruta y recuperar
los enlaces de ayuda correspondientes. Los documentos ya tienen destinos públicos identificables;
no hace falta inventar sus contenidos ni almacenarlos de nuevo para enlazarlos.

**H08 · P1 · Catálogo y revistas tienen una parada editorial evitable.**
`app/catalogo/page.tsx` y `app/revistas/page.tsx` añaden consejos antes del destino. Usar un acceso
directo con nombre y dominio visibles. Confirmar la URL final del catálogo: la constante local usa
la raíz del puerto 8000; el enlace observado incluye `/cgi-bin/koha/opac-main.pl`. No afirmar una
integración con Koha por abrir su web.

**H09 · P1 · BiblioDrive tiene cuatro tarjetas para el mismo enlace.**
`app/bibliodrive/page.tsx` asigna idéntico `href` a todas las colecciones. La
[fuente](https://biblioteca.uam.edu.ni/bibliodrive/) contiene destinos Drive diferenciados.
Registrar colección, área y URL autorizada; si todavía no se ha hecho ese mapeo, sustituir las
cuatro falsas elecciones por un solo acceso. No copiar masivamente los documentos de Drive.

**H10 · P1 · Acceso abierto muestra áreas sin acción individual.**
`app/busqueda/page.tsx` genera tarjetas sin `href` y añade un botón general de salida. Revisar
cada área del [directorio original](https://biblioteca.uam.edu.ni/busqueda/) y su destino aprobado.
No confundir esta ruta con el buscador interno ni rellenar áreas con proveedores elegidos por nosotros.

**H11 · P1 · Los nueve boletines llevan al archivo, no al boletín seleccionado.**
`app/boletines-y-estadisticas/page.tsx` usa el mismo destino para nueve períodos. Los períodos
coinciden con la [fuente](https://biblioteca.uam.edu.ni/boletines-y-estadisticas/); el defecto es el
enlace. Asociar cada tarjeta con el documento confirmado; ver los pendientes de período
y del noveno PDF en H41. Tratar las estadísticas como
publicaciones institucionales existentes, no como un módulo nuevo de métricas operativas.

### 3. Buscador y promesas de funcionamiento

**H12 · P0 · Las pestañas simulan alcances que no implementan.**
En `components/search-hub.tsx`, Todo, Catálogo, Servicios y Recursos digitales envían solo `q`
a `/buscar`. No transmiten un ámbito ni consultan Koha. El placeholder que promete título, autor,
materia o ISBN en el catálogo debe retirarse. Conservar el diseño del buscador y una descripción
honesta de búsqueda del portal. Cualquier búsqueda externa futura requiere contrato y autorización.

**H13 · P0 · Un fallo de búsqueda se convierte en ausencia de resultados.**
`app/buscar/page.tsx` captura el fallo API y mantiene resultados vacíos más el directorio estático.
Debe diferenciar indisponibilidad de cero coincidencias. Los accesos rápidos pueden seguir
disponibles, pero no deben presentarse como una consulta de contenido ejecutada correctamente.

**H14 · P1 · Las rutas retiradas reaparecerían en resultados.**
Hay dos registros estáticos: `searchableDirectory` en `lib/official-content.ts` y
`approvedPublicDirectory` en `apps/api/src/modules/public-content/public-content.module.ts`.
Cualquier depuración debe alcanzar ambos, además de menú, portada, pie y sitemap. La palabra
`approved` en código no constituye una aprobación de Biblioteca.

### 4. Textos institucionales y exceso editorial

**H15 · P0 · Misión y visión fueron resumidas como si fueran su texto oficial.**
`app/biblioteca/biblioteca-experience.tsx` presenta versiones abreviadas bajo esos títulos.
Restaurar la redacción autorizada de [Nosotros](https://biblioteca.uam.edu.ni/nosotros/), sin
reformular su significado por razones de diseño. La composición debe adaptarse al texto aprobado.

**H16 · P1 · Falta el equipo de Biblioteca.**
La misma fuente incluye ese apartado. Solicitar nombres, cargos, fotografías y autorización vigentes;
no sustituirlo con frases sobre acompañamiento ni inventar personal. No se propone publicar datos
personales extraídos de otras fuentes.

**H17 · P1 · Se añadieron principios institucionales de nuestra autoría.**
`app/modelo-y-reglamento/page.tsx` incorpora una síntesis y un bloque de principios. Aunque identifica
la síntesis, la ampliación requiere aprobación editorial. Conservar el
[modelo publicado](https://biblioteca.uam.edu.ni/modelo-y-reglamento/) y el reglamento enlazado;
quitar explicaciones que asignan a la institución una formulación nuestra.

**H18 · P1 · Los títulos de campaña dificultan reconocer el servicio.**
Retirar o sustituir por nombres funcionales los siguientes textos del código local:

| Texto actual                                                 | Cambio propuesto                                                         |
| ------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Servicios para avanzar.                                      | Retirar junto al directorio no aprobado.                                 |
| Toda investigación empieza con una buena fuente.             | Recursos digitales, únicamente si se conserva un directorio aprobado.    |
| La información cobra sentido cuando acompaña a las personas. | Retirar; no reemplaza misión ni visión.                                  |
| Historias de Biblioteca                                      | Noticias.                                                                |
| Accesos públicos confirmados                                 | Retirar de Material bibliográfico; allí corresponden guías y tutoriales. |
| Transparencia académica                                      | Boletines y estadísticas.                                                |
| Servicios pensados para tu vida universitaria                | Usar nombres concretos de los accesos conservados.                       |

Reducir además los bloques recurrentes de siguiente paso, orientación, lectura y rutas sugeridas
cuando solo repiten el menú. Mantener textos operativos necesarios: buscar, filtrar, paginar,
identificar un destino externo y explicar un error no son publicidad institucional inventada.

### 5. Suscripciones y autenticación

**H19 · P0 · Se promete disponibilidad institucional no acreditada por el portal.**
Retirar `Biblioteca digital 24/7 · Acceso con CIF` de `app/page.tsx:367` hasta acordar condiciones
operativas y proveedor institucional. El flujo OIDC local no acredita SSO productivo ni acceso
contratado a todos los contenidos de un proveedor.

**H20 · P0 · Una URL pública del proveedor no es una suscripción UAM integrada.**
`subscriptionDatabases` contiene sitios generales. El gateway valida el permiso del portal, pero
no implementa federación, proxy o sesión del proveedor. Registrar por base el destino institucional,
modalidad de acceso y responsable. No abrir recursos restringidos omitiendo autorización para
evitar esa dependencia. La [intranet original](https://biblioteca.uam.edu.ni/intranet/) sí presenta
un acceso autenticado; no se ingresó ni se probaron contraseñas institucionales.

**H21 · P1 · El inventario de suscripciones no está reconciliado.**
Comparar `subscriptionDatabases` con la selección publicada y confirmar vigencia con Biblioteca.
vLex tiene respaldo en las guías oficiales; su diferencia con el carrusel no demuestra que sea
inventado. No incorporar ni retirar proveedores solo por una imagen o una noticia. La
[publicación UAM sobre ScienceDirect](https://es.linkedin.com/posts/universidad-americana-uam-_uam-activity-7429278077102284800-U8Z4)
es una fuente adicional, no un contrato de acceso del portal.

**H22 · P1 · El permiso de salida a Acervo necesita una política explícita.**
El acceso local exige sesión, mientras la entrada de [Acervo](https://acervo.uam.edu.ni/) puede
consultarse públicamente. Separar metadatos públicos, salida externa y lectura de PDF. Existe una
solicitud anterior de proteger el acceso al repositorio: no cambiar esa política silenciosamente
durante una limpieza editorial. Biblioteca/TI deben ratificarla. El control local no bloquea la URL
directa del sistema externo.

### 6. Noticias y eventos

**H23 · P1 · La selección estática mezcla procedencias sin criterios editoriales registrados.**
`verifiedNews` contiene cinco entradas, de las cuales tres corresponden a noticias enlazadas en la
portada consultada. Otra corresponde a LinkedIn institucional; una URL de UAM quedó pendiente de
comprobación. No clasificar esa última como falsa por una indisponibilidad. Validar título,
fecha de publicación, resumen y fuente antes de conservarla en la selección institucional.

**H24 · P1 · Las etiquetas de lectura no identifican siempre el destino.**
`app/noticias/page.tsx:17` asigna Leer en UAM también a LinkedIn. Indicar el destino real.
Las categorías y títulos reescritos por nosotros deben ratificarse o retirarse; conservar los
títulos institucionales y no atribuir una fecha exacta a partir de una fecha relativa de red social.

**H25 · P1 · El estado vacío de eventos excede lo que sabemos.**
`app/eventos/page.tsx` dice que no hay eventos oficiales publicados cuando su API devuelve vacío.
Cambiar el alcance a este portal y enlazar la fuente de agenda disponible. No significa que UAM
carezca de actividades. Unificar publicación/carga con una fuente autorizada, sin simular sincronización.

**H26 · P1 · El calendario decorativo marca fechas sin datos.**
`app/page.tsx:463` aplica `is-active` a dos índices fijos. Retirar esas marcas de actividad o
vincularlas a eventos reales. Puede conservarse una ilustración claramente decorativa, pero no
presentarla como agenda actualizada.

### 7. Preguntas frecuentes y atención

**H27 · P0 · Las FAQ no tienen una fuente aprobada por respuesta.**
`verifiedFaqs` fija plazos, renovaciones, donaciones y acceso remoto. No bastan el nombre de la
constante ni una referencia genérica al sitio. El acceso `#FAQs` observado no proporcionó un
apartado identificable en el DOM revisado. El reglamento publicado sí permite contrastar algunas
respuestas (H39); Biblioteca debe confirmar el conjunto y las condiciones que se publicarán.

**H28 · P1 · Horarios y contacto sí tienen respaldo y no deben borrarse.**
`libraryHours` coincide con la [pieza oficial de horario](https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Horario_770.4-x-642.jpg).
El teléfono y ubicación pueden conservarse; el cambio propuesto es reducir duplicación, no
reemplazarlos con datos nuevos. Confirmar vigencia por ser una pieza publicada en una ruta de 2024.

**H29 · P1 · Faltan accesos útiles que el contenido añadido no reemplaza.**
Revisar la restitución de Quejas y Sugerencias, Diseminación de Información, Servicio de Referencia
y gestores bibliográficos del sitio original, según el inventario seleccionado. Algunos enlaces
publicados de formularios terminan en `/edit`: solicitar la URL autorizada para responder, sin
copiar enlaces de edición a ciegas ni enviar formularios durante la auditoría.

### 8. Tesis, políticas y datos

**H30 · P0 · Acervo UAM y el catálogo propio no son intercambiables.**
La portada usa Acervo UAM para una entrada al catálogo local. Este no consulta automáticamente
los registros de Acervo. Conservar `/tesis` como función propia, con nombre inequívoco y fuente
de sus registros; reservar Acervo UAM para el destino correspondiente.

**H31 · P0 · La colección ficticia debe quedar fuera de una entrega institucional.**
Actualmente existe una muestra local explícita de 64 fichas y un PDF compartido, habilitada por
flags de desarrollo. No se observaron esas filas como tesis públicas de la API, y el código no
las habilita en producción. Desactivar la muestra antes de una revisión institucional que no sea
una demostración acordada; no renombrar los fixtures para hacerlos pasar por registros reales.
No se autoriza borrar objetos R2 ni registros como parte de esta auditoría.

**H32 · P1 · Privacidad debe describir el tratamiento real.**
El texto provisional usa expresiones condicionales pese a que ya hay sesiones OIDC. Reemplazarlo
por información aprobada sobre identidad, cookies, retención, responsable y servicios externos.
No eliminar esta necesidad por no existir una página equivalente en el sitio anterior.

**H33 · P2 · Accesibilidad debe conservar su alcance técnico.**
La página actual aclara que no acredita conformidad total. Mantener esa precisión y el canal de
ayuda; una futura declaración requiere la matriz y evidencia de RNF-03. Evitar otro bloque largo
de promesas genéricas, pero no quitar teclado, foco o reducción de movimiento.

### 9. Publicación, errores y rastros de contenido retirado

**H34 · P0 · El filtro de base de datos no gobierna todos los textos visibles.**
En servicios, recursos, noticias y FAQ hay contenido estático junto al contenido API. Tres slugs
de servicios se resuelven antes de consultar la API. Esto no demuestra exposición de `DRAFT`,
pero sí permite publicar textos sin registro editorial en base. Elegir un inventario estático
aprobado y versionado o contenido publicado con procedencia; no mantener dos fuentes discordantes.

**H35 · P1 · Algunas pantallas ocultan errores tras selecciones estáticas.**
Las capturas de errores con `catch(() => [])` en servicios, recursos, noticias y FAQ dejan visible
una página aparentemente normal. En esta revisión `/news?pageSize=50` respondió 500; causa no
diagnosticada. Separar contenido estático autorizado de contenido dinámico no disponible y mostrar
el fallo correspondiente. No corregir llenando la base con ejemplos institucionalmente ficticios.

**H36 · P2 · La retirada debe ser consistente en enlaces y metadatos.**
Actualizar enlaces de sección, breadcrumbs, CTA, búsqueda y `app/sitemap.ts` junto a cada ruta.
El sitemap publica una misma fecha fija de agosto de 2026 para todas las páginas: no presentarla
como actualización editorial real. Redirigir solo cuando exista un reemplazo equivalente; no
mandar todas las páginas eliminadas a inicio ocultando el problema.

### 10. Destinos y políticas confirmados en la revisión completa

**H37 · P0 · El enlace local al catálogo llega a un 403.** En Edge sin sesión, la
[raíz del puerto 8000](https://biblioteca.uam.edu.ni:8000/) respondió 403 con la página de
error de Koha. La [ruta exacta del menú original](https://biblioteca.uam.edu.ni:8000/cgi-bin/koha/opac-main.pl)
respondió 200 y mostró el formulario público de búsqueda. Actualizar `catalogUrl` y todos sus
consumidores. Node no validó la cadena de certificado desde este equipo; Edge, con su validación
normal, sí abrió la ruta exacta. Revisar la cadena con TI; no desactivar TLS para compensar.

**H38 · P0 · El Reglamento oficial no abre el documento y hay una versión publicada distinta.**
El botón local usa el antiguo enlace `/doc/pac/Reglamento_Biblioteca_30102020.pdf`, que responde
301 y termina en HTML de inicio. El [visor oficial del reglamento](https://biblioteca.uam.edu.ni/3d-flip-book/reglamento-de-biblioteca-uam/)
cargó el [PDF versión 02 de octubre de 2026](https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Reglamento-version-bolsillo.pdf).
La portada y el texto coinciden con ese documento. El [visor del modelo](https://biblioteca.uam.edu.ni/3d-flip-book/modelo-de-biblioteca/)
también carga un [PDF propio](https://biblioteca.uam.edu.ni/wp-content/uploads/2024/10/Modelo-de-Biblioteca-01.pdf).
Reemplazar la URL antigua por la edición que ratifique Biblioteca, e indicar el documento y formato reales.

**H39 · P0 · La FAQ de renovación contradice el reglamento publicado.** La respuesta local
generaliza hasta dos renovaciones. El artículo 20 (página 8 del PDF publicado) establece dos
como regla general y permite hasta tres para literatura. El artículo 15 (página 7) respalda
los plazos de 7 y 15 días citados en la FAQ, con condiciones; no corresponde borrarlos por no
encontrarse en la portada. Revisar las seis respuestas contra artículos y condiciones aplicables,
sin convertir requisitos o excepciones del reglamento en reglas simplificadas incorrectas.

**H40 · P1 · La fuente original sí tiene un archivo de noticias.** La primera revisión solo
había observado que el botón de portada no apuntaba a un archivo. El
[archivo de categoría Noticias](https://biblioteca.uam.edu.ni/category/noticias/) está publicado
y reúne cinco entradas enlazadas con fechas de publicación en Biblioteca. Usar ese archivo
como fuente editorial, distinguir sus fechas de las de cada artículo externo y no migrar
el archivo del autor técnico ni las dos páginas de muestra del tema de WordPress.

**H41 · P1 · Un enlace institucional publicado no garantiza un destino útil.**
Se comprobaron los siguientes casos:

| Destino                            | Resultado                                                                                                                                              | Acción                                                                                                                                 |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Guías de Material bibliográfico    | Siete PDF reales; el local no enlaza ninguno directamente.                                                                                             | Restaurar las siete guías y confirmar los tutoriales antes de publicar.                                                                |
| Archivo de boletines               | Ocho URL PDF reconocibles; el noveno período se anuncia, pero no se confirmó un noveno PDF equivalente. Hay rótulos inconsistentes.                    | Mapear de documento a período con Biblioteca; no inventar el enlace faltante.                                                          |
| BiblioDrive                        | 13 carpetas distintas al quitar variantes de consulta: una abrió como carpeta desde la revisión y 12 terminaron en inicio de sesión de Google.         | Identificar las que requieren cuenta y sus permisos. No anunciar todas como abiertas.                                                  |
| Acceso abierto                     | La fuente sí contiene enlaces de proveedores. Dos URL tienen un espacio codificado en el host (SpringerOpen y Biblioteca Virtual Miguel de Cervantes). | Revisar destinos por área; no copiar tal cual enlaces mal formados. Los bloqueos automáticos quedan pendientes de comprobación humana. |
| Quejas y Sugerencias; Diseminación | Enlaces publicados de edición terminan en respuestas 401 en la comprobación sin sesión.                                                                | Pedir enlaces de respuesta apropiados para la audiencia y verificar con Biblioteca.                                                    |
| Referencia / capacitaciones        | El enlace reutilizado abre un formulario Microsoft titulado HELPDESK.                                                                                  | Identificarlo como canal real y ratificar usos con Biblioteca.                                                                         |
| QR de asesorías                    | La pieza oficial apunta a un acortador; respondió 403 desde este entorno. No pudo compararse su destino con HELPDESK.                                  | Pedir URL directa antes de igualar los dos canales.                                                                                    |
| Portal de Revistas y Acervo        | Portadas públicas accesibles sin sesión; no se comprobó cada documento externo.                                                                        | Conservar las salidas identificadas y decidir la protección de cada operación por separado.                                            |
| EBSCOhost                          | El destino genérico del gateway terminó en error 400 del proveedor en la comprobación sin sesión del proveedor.                                        | Solicitar destino institucional válido; no prometer que el login local completa ese acceso.                                            |

**H42 · P0 · La validación de la búsqueda no responde según el contrato local.**
`/api/v1/search?q=x` y una consulta de 121 caracteres devolvieron 200; sin `q` devolvió 500.
El [contrato del proyecto](ERROR_HANDLING.md) establece 400 para esas entradas. Separado de
la corrección de pestañas y textos, corregir el comportamiento de validación y verificarlo
en el modo de ejecución y despliegue previstos. No se estableció la causa raíz en esta auditoría.

**H43 · P0 · Noticias falla incluso sin parámetros de paginación.**
`/news`, `/news?pageSize=50` y `/news?page=1&pageSize=50` devolvieron 500 en desarrollo.
El frontend siguió mostrando su selección estática. Esto confirma H35, pero descarta limitar
el diagnóstico al uso de `pageSize=50`. Restituir el listado API y un error explícito si falla.

**H44 · P1 · Las fichas ausentes muestran «no encontrada» con HTTP 200 en desarrollo.**
Se observó en los seis patrones dinámicos; una ruta totalmente inexistente devolvió 404.
Los 15 endpoints de detalle correspondientes a los slugs conocidos de semillas respondieron 404. No se encontró exposición de esos registros. Revisar la semántica HTTP en el despliegue
y el comportamiento del framework al transmitir la respuesta; no confundirlo con publicación.

**H45 · P1 · Todavía se promete ayuda sobre trámites que la sección no cubre.**
La portada anuncia respuestas paso a paso sobre acceso remoto con CIF, solvencias y reservas.
La FAQ visible no contiene una respuesta sobre solvencias y no acredita ese proceso ni el
ingreso con el IdP real. Corregir el botón a un texto funcional; incorporar un trámite solo
cuando Biblioteca provea texto y destino aprobados. En la pantalla de acceso, reemplazar
el lema sobre identidad por el título operativo y conservar los mensajes útiles de error.

## Verificación de publicación y acceso

- PostgreSQL, en transacción de solo lectura: cero registros publicados/no seed en las siete
  entidades de contenido. Los 18 registros no públicos contados no se mostraron como datos
  institucionales de la API. Las fichas públicas visibles provienen en esta instalación del
  contenido estático o de la colección explícita de desarrollo, no de publicaciones en base.
- Búsqueda: se activaron las cuatro pestañas y en todas se comprobó el mismo envío de `q`.
  El resultado de tesis abrió el catálogo; para Digitalia la API devolvió una lista vacía y
  la web mostró un acceso de su directorio estático, no una ficha de contenido.
- Los 64 detalles de muestra abrieron sin login, tuvieron `noindex` y mostraron un enlace al
  gateway. Sus 64 documentos y otros siete destinos protegidos redirigieron a login sin sesión,
  preservando la ruta exacta. Comparten un PDF de prueba; se verificó una descarga firmada
  con respuesta 200 y tipo PDF, sin registrar la firma.
- Keycloak local: Authorization Code con PKCE S256, callback al recurso elegido, sesión válida,
  perfil privado accesible y salida autorizada a las seis bases configuradas y Acervo. La prueba
  demuestra redirección a proveedores, no acceso contractual a sus contenidos.
- Con identidad local sin `portal:access`, el mismo recorrido terminó en el mensaje de falta
  de permiso, sin salida al proveedor. Sin identidad, la API de acceso respondió 401. Un
  callback sin transacción fue rechazado; GET de logout no cerró sesión, POST local sí.
- Se accionaron las seis FAQ y los controles de Servicios y Recursos. Funcionan como controles
  de la interfaz; no validan la decisión editorial de conservar esas páginas.

## Contenido que falta recuperar

| Material                               | Acción necesaria                                                       | Fuente                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Guías y tutoriales                     | Asociar cada título con su documento o tutorial concreto.              | [Material bibliográfico](https://biblioteca.uam.edu.ni/material-bibliografico/)  |
| Misión, visión y equipo                | Restituir textos y solicitar ficha vigente del equipo.                 | [Nosotros](https://biblioteca.uam.edu.ni/nosotros/)                              |
| Colecciones Drive                      | Mapear áreas y colecciones a destinos autorizados.                     | [BiblioDrive](https://biblioteca.uam.edu.ni/bibliodrive/)                        |
| Boletines y publicaciones estadísticas | Abrir el archivo concreto y conservar su período.                      | [Archivo institucional](https://biblioteca.uam.edu.ni/boletines-y-estadisticas/) |
| Acceso abierto                         | Revisar destinos por disciplina, sin categorías meramente decorativas. | [Directorio](https://biblioteca.uam.edu.ni/busqueda/)                            |
| Atención y formularios                 | Confirmar canales de respuesta y URL finales.                          | Piezas de asesoría/reserva y enlaces oficiales de referencia.                    |

Una migración fiel no significa copiar errores del sitio anterior: el acceso denominado Catálogo
de IA apunta a capacitación en la portada consultada. Debe consultarse su destino correcto antes de
replicarlo; no implementar una función de IA para justificar esa etiqueta. El archivo de estadísticas
también presenta encabezados de período inconsistentes que requieren confirmación.

## Orden recomendado de corrección

1. Corregir los destinos de catálogo y reglamento, la FAQ de renovaciones, Material bibliográfico
   y el alcance anunciado del buscador. Corregir validación de búsqueda y error de Noticias.
   Retirar promesas no acreditadas, misión/visión reescritas y la ambigüedad Acervo/catálogo propio.
2. Acordar con Biblioteca un menú e inventario mínimo. Retirar `/servicios` como catálogo añadido,
   el duplicado de formación y las páginas intermedias sin utilidad; preservar prestaciones reales.
3. Conectar guías, colecciones, boletines y formularios con sus destinos específicos aprobados.
   Ratificar FAQ, noticias, agenda e inventario de suscripciones.
4. Revisar enlaces y metadatos afectados, estados de error y separación entre información pública,
   permisos de documentos y sistemas externos. Conservar el diseño, OIDC y controles API.

Antes de ejecutar bajas, registrar para cada elemento su nombre aprobado, procedencia, URL de origen,
destino, necesidad de sesión, responsable, fecha de revisión y decisión. No se requiere construir
un backoffice para completar esta depuración.

## Evidencias y límites de la revisión

Evidencia local generada en `.runtime/auditoria-contenido/`, ignorada por Git:

- `official-home.json` y `official-home.png`: menú, enlaces y captura oficial.
- `local-pages.json`: URL, estado HTTP, títulos, texto y destinos de 23 recorridos locales.
- `official-destinations.json`: enlaces observados en cuatro páginas de fuentes.
- `pum-9033.jpg`, `pum-9043.jpg`, `pum-9058.jpg`: piezas públicas revisadas visualmente.
- `official-pages.json`: respuesta restringida del índice REST público.
- `complete-official.json`, `complete-official-index.json`, `official-secondary.json` y
  `details-official-sitemaps.json`: fuentes descubiertas, archivos y destinos HTML revisados.
- `complete-links.json`: estados, páginas de origen, tipo y redirecciones por URL;
  `official-pdfs-reviewed.json`: contraste documental y QR.
- `complete-local.json`, `details-theses.json`, `details-pages-mobile.json`,
  `complete-internal.json` y `local-actions.json`: recorrido local, catálogos y enlaces.
- `complete-api.json`, `complete-access.json` y `complete-access-denied.json`: API pública
  y recorridos de identidad de prueba, sin contraseñas ni tokens.

Los destinos externos que no respondieron, bloquearon la comprobación o exigieron identidad no
se consideran verificados para uso institucional. No se recorrieron los catálogos externos
en profundidad, los interiores de carpetas restringidas, tesis reales (no cargadas) ni el IdP
productivo (sin configuración y autorización disponibles). No se enviaron formularios.
El backoffice quedó fuera y no se modificaron datos editoriales ni infraestructura.

Estado API puntual: servicios, recursos, tesis, eventos y FAQ respondieron 200 con listas vacías;
noticias con `pageSize=50` respondió 500, correlación `78b82c39-c4d4-49ab-99d4-98cde4c4d190`.
Esto describe el entorno local observado, no el estado editorial de la Universidad.

No se ejecutaron typecheck, build ni suites de pruebas: no hubo modificaciones de código.
Los ajustes pendientes del diseño de tesis permanecen intactos. Este informe no acredita aprobación
institucional del contenido ni cumplimiento completo de RF/RNF; establece las correcciones que
deben someterse a esa aprobación.
