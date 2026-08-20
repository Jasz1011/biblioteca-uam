# Planes de mejora de movimiento

Auditoría preparada sobre un workspace sin historial Git disponible. Los planes se ejecutarán como parte del rediseño autorizado, en el orden indicado.

| Nº  | Plan                                        | Severidad | Estado |
| --- | ------------------------------------------- | --------- | ------ |
| 001 | Normalizar los tokens de movimiento         | HIGH      | DONE   |
| 002 | Reconstruir las entradas de contenido       | MEDIUM    | DONE   |
| 003 | Afinar la respuesta de controles y tarjetas | MEDIUM    | DONE   |
| 004 | Dar continuidad espacial al menú móvil      | LOW       | DONE   |

## Orden recomendado

1. Ejecutar 001 para establecer duraciones y curvas compartidas.
2. Ejecutar 002 y 003 sobre esos tokens; no dependen entre sí.
3. Ejecutar 004 al final porque consume los tokens y modifica el mismo encabezado que 003.

## Dependencias

- 002, 003 y 004 dependen de 001.
- 004 debe aplicarse después de 003 para conservar `aria-current` y las semánticas de los controles.

## Resultado de ejecución

Aplicados el 20 de agosto de 2026. La implementación usa tokens compartidos, entradas de 12 px como máximo, navegación móvil con continuidad espacial, estados de presión y una variante sin desplazamiento para `prefers-reduced-motion`. La verificación cerró con build de producción y 8/8 pruebas Playwright en escritorio y móvil.
