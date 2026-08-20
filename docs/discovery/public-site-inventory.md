# Inventario público — 19 de agosto de 2026

Investigación pasiva realizada únicamente sobre sitios públicos oficiales. La tecnología
se marca como observación o inferencia; no se accedió a zonas restringidas.

| URL                                        | Propósito y secciones                                               | Contenido reutilizable                        | Tecnología observable                                                       | Auth                                                   | Destino propuesto                                                    |
| ------------------------------------------ | ------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------- |
| https://biblioteca.uam.edu.ni/             | Portal: biblioteca, bases, talleres, eventos, noticias, formularios | Misión, visión, servicios, contacto y enlaces | Apariencia y rutas compatibles con WordPress; confirmar versión y propiedad | Público; algunos recursos externos pueden restringirse | Contenido editorial en `/`, `/biblioteca`, `/servicios`, `/recursos` |
| https://biblioteca.uam.edu.ni:8000/        | Catálogo bibliográfico enlazado como sistema aparte                 | Metadatos bibliográficos, no circulación      | Puerto y función compatibles con OPAC/Koha; confirmar contrato              | Por confirmar                                          | `CatalogProvider`, sin iframe                                        |
| https://acervo.uam.edu.ni/                 | Repositorio, búsqueda avanzada, navegación y estadísticas           | Metadatos y enlaces a documentos              | Rutas y UI compatibles con EPrints; confirmar versión/API                   | Lectura pública                                        | `ThesisRepositoryProvider`, `/tesis`                                 |
| https://portalderevistas.uam.edu.ni/       | Revistas, números, registro y login editorial                       | Metadatos públicos de revistas y artículos    | Estructura `/index.php/...` y UI de OJS                                     | Lectura pública; edición autenticada propia            | `JournalProvider`, `/revistas`                                       |
| https://www.uam.edu.ni/                    | Portal institucional, noticias, eventos, programas y contacto       | Contexto institucional y enlaces oficiales    | CMS institucional por confirmar                                             | Público                                                | Enlaces institucionales y futuras fuentes editoriales                |
| https://biblioteca.uam.edu.ni/bibliodrive/ | Guías y documentos organizados por áreas                            | Taxonomías y guías autorizadas                | Página del portal con enlaces externos                                      | Mixto, según documento                                 | Recursos digitales, después de inventario de permisos                |

## Hallazgos de experiencia

- La navegación distribuye búsqueda entre bases abiertas, repositorio, catálogo y
  revistas sin un punto de descubrimiento único.
- El catálogo usa un puerto no estándar y debe probarse en las redes objetivo.
- Existen servicios que terminan en Google Forms, Microsoft Forms, WhatsApp, Zotero y
  Mendeley; deben inventariarse antes de sustituirlos.
- En la portada, “Inducciones y talleres” y “Catálogo de IA” aparecen asociados al mismo
  destino en la representación pública consultada; se debe validar el enlace editorial.
- El portal de revistas abre actualmente en inglés pese a originarse desde navegación
  española; la nueva plataforma debe conservar español como idioma inicial.

## Fuentes oficiales

- [Biblioteca UAM](https://biblioteca.uam.edu.ni/)
- [Sobre la Biblioteca](https://biblioteca.uam.edu.ni/nosotros/)
- [Repositorio institucional](https://acervo.uam.edu.ni/)
- [Portal de revistas](https://portalderevistas.uam.edu.ni/)
- [Universidad Americana](https://www.uam.edu.ni/)

No se verificaron contratos, bases de datos, endpoints privados ni credenciales.
