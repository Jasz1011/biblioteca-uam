# Hoja de ruta

## 1. Línea base y trazabilidad

- Preservar y revisar los cambios locales de autenticación antes de incorporar otros cambios.
- Mantener `REQUIREMENTS_TRACEABILITY.md` como índice de implementación y evidencia.
- Tratar el documento de tesis vigente como fuente académica y este alcance como traducción técnica.

## 2. Cierre funcional de predefensa

- Mantener RF-01 a RF-14 verificables.
- Confirmar que únicamente contenido `PUBLISHED` y no demostrativo aparece en público.
- Validar búsqueda, destinos, OIDC, entradas inválidas y denegación por permisos.
- Conservar el diseño público aprobado y documentar evidencia técnica.

## 3. Evidencia técnica y validación con usuarios

- Ejecutar únicamente los casos focalizados de `VALIDATION_PLAN.md`.
- Medir RNF-01 a RNF-03, RNF-06 y RNF-10 en un ambiente controlado.
- Aprobar y ejecutar el instrumento de validación con usuarios sin recolectar datos innecesarios.

## 4. Validación institucional

- Obtener inventario definitivo de servicios y contenido.
- Confirmar manual de marca, dominios, TLS y política de privacidad.
- Recibir configuración y claims aprobados del IdP UAM.
- Verificar enlaces externos desde las redes objetivo.

## 5. Despliegue controlado

- Preparar staging con secretos gestionados fuera del repositorio.
- Ejecutar migraciones con respaldo y plan de reversión.
- Repetir pruebas funcionales, accesibilidad, seguridad y rendimiento definidas para la tesis.
- Ejecutar RNF-05 y RNF-07 a RNF-09 solo con infraestructura y responsables autorizados.

No se planifican módulos administrativos, OCR, circulación ni integraciones productivas sin una
ampliación formal del alcance académico e institucional.
