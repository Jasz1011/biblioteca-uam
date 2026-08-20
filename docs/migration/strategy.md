# Estrategia de migración

`apps/migrator` inicia siempre en `dry-run`, valida tamaño de lote, admite checkpoint y
rechaza fuentes reales aun con `--execute` porque no existen contratos ni aprobación.

El flujo futuro exige inventario, diccionario, propietario, perfilado, staging, mapeo,
normalización, carga idempotente, reconciliación, errores, reversión y aprobación. Koha,
EPrints y OJS permanecen inicialmente como fuentes de verdad especializadas. phpMyAdmin
es una herramienta de administración, no una base de datos.
