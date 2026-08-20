# Dirección visual provisional rechazada

Estado: no aprobada. No extender esta dirección a nuevas pantallas.

El responsable del proyecto rechazó esta propuesta por sentirse genérica y separada de
la marca real de la Biblioteca UAM. La investigación y la nueva dirección están en
`REDESIGN_PROPOSAL.md`. Los tokens siguientes se conservan solo para describir el código
existente hasta que se apruebe y ejecute su reemplazo.

La interfaz implementada usa fondos cálidos, azul profundo, cian para interacción y
naranja como acento limitado. El encabezado utiliza un identificador tipográfico
reemplazable. Estas decisiones no representan una dirección aprobada.

## Tokens provisionales

- Azul tinta `#0b2f4f`: superficies institucionales.
- Azul interacción `#075f83`: enlaces y controles; contraste AA sobre blanco.
- Cian `#00a6bd`: acento sobre fondos oscuros, no texto pequeño sobre blanco.
- Naranja `#e66a2c`: llamadas puntuales con texto oscuro o blanco según contraste.
- Papel `#f7f5ef` y blanco `#ffffff`: fondos editoriales.
- Texto `#14212b` y secundario `#4c5b66`.

La paleta y tipografías no se consideran marca oficial. Deben reemplazarse al recibir el
manual y activos de Comunicación UAM. El sistema conserva variables semánticas para que
ese cambio no requiera reescribir componentes.

## Movimiento y responsive

Transiciones de opacidad y desplazamiento corto, desactivadas con
`prefers-reduced-motion`. Grilla fluida con puntos de ajuste centrados en el contenido,
menú móvil sin carrusel automático y áreas táctiles mínimas de 44 px.
