# BiblioUAM: primera carga de tesis

El 4 de diciembre de 2026 se publicaron cinco fichas reales en el PostgreSQL de la
instalación local mediante [Gestión editorial](BIBLIOUAM_EDITORIAL.md). Los registros se
verificaron en el repositorio institucional. Cada ficha reproduce los datos bibliográficos,
incluye una síntesis breve y enlaza al original; **no se copiaron los archivos PDF**.

| Fuente oficial                                     | Año  | Autoría                                     | Programa                                              |
| -------------------------------------------------- | ---- | ------------------------------------------- | ----------------------------------------------------- |
| [Acervo UAM 1776](https://acervo.uam.edu.ni/1776/) | 2026 | Cristian Danilo Cerda Cerda                 | Doctorado en Educación                                |
| [Acervo UAM 1778](https://acervo.uam.edu.ni/1778/) | 2025 | Santos Ramón Ponce Cornejo                  | Doctorado en Educación                                |
| [Acervo UAM 41](https://acervo.uam.edu.ni/41/)     | 2021 | Carlos Ernesto Vallejo Monge                | Licenciatura en Ingeniería Industrial                 |
| [Acervo UAM 88](https://acervo.uam.edu.ni/88/)     | 2020 | Edgar Igor López y María Fernanda Somarriba | Licenciatura en Diseño y Comunicación Visual          |
| [Acervo UAM 159](https://acervo.uam.edu.ni/159/)   | 2017 | Kevin José Moreira Morales                  | Licenciatura en Ingeniería en Sistemas de Información |

Se comprobó con login de personal que **crear** y **aprobar** no hacen visible la ficha en la
API pública; solo **Publicar en BiblioUAM** la incorpora al catálogo. También se comprobaron
la carrera devuelta por la API y el destino externo de cada ficha.

Para repetir la carga en otro entorno: aplicar las migraciones, entrar con permisos
editoriales, crear la ficha con los campos del original, indicar procedencia y establecer el
enlace HTTPS en «Enlace a la ficha de Acervo UAM». Revisar y publicar sin adjuntar el PDF si
no hay autorización de custodia. Los enlaces de Acervo son públicos; los PDF propios de
PostgreSQL y R2 siguen protegidos por OIDC.

GitHub contiene el código y esta referencia de carga, **no** una copia de PostgreSQL ni
documentos binarios. Una instalación nueva empieza sin fichas hasta que el personal publique
contenido. Los borradores y registros marcados como datos de desarrollo nunca se muestran.
La migración de limpieza retira únicamente dos fichas sintéticas antiguas, no publicadas
y sin documento. Se quitaron sus rutas y cargadores; no se eliminaron objetos de R2.
