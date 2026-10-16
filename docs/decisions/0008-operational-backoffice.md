# ADR 0008: Backoffice operativo con datos observables y seeds sintéticos

**Estado:** aceptado para desarrollo; pendiente de integración institucional y de política de
retención.

## Contexto

El personal necesita revisar visitas físicas, actividad digital iniciada desde el portal y salud
de los kioscos antes de que existan contratos para el directorio estudiantil o Koha. La interfaz
debe poder evaluarse con información suficiente sin presentar personas, actividad o servicios
ficticios como datos institucionales.

## Decisión

- PostgreSQL conserva los dominios nuevos `InstitutionalIdentityRef`, `Visit`, `KioskDevice` y
  `DigitalAccessEvent`. Las estadísticas se calculan desde esos registros; no se incrustan arreglos
  operativos en React.
- El seed local es determinista, idempotente y exclusivo de `APP_ENV=development` o pruebas. Cada
  registro operativo lleva `isDevelopmentSeed=true`, usa etiquetas inequívocas de demostración y
  no incluye CIF, correo, contraseña, token, IP, consulta, imagen de carnet ni otra PII real.
- Las consultas administrativas requieren `operations:read` en la API. El realm local asigna ese
  permiso mediante el rol ficticio `library_operator`; ocultar una ruta en la web nunca sustituye
  esa autorización.
- Las métricas distinguen “visitas registradas”, “sesiones iniciadas en el portal” y “accesos
  iniciados”. No se infiere ocupación, permanencia ni uso confirmado dentro de un proveedor
  externo.
- Koha continúa como fuente de verdad de solicitudes y circulación. Mientras no exista un contrato
  autorizado, el backoffice devuelve `not-configured`, conteos nulos y una lista vacía: no se
  siembran solicitudes Koha ni se implementan aprobar, rechazar, prestar, devolver, multar o
  sincronizar estados localmente.
- Los seeds no se exponen mediante endpoints públicos. Fuera de desarrollo y pruebas, las consultas
  operativas excluyen `isDevelopmentSeed=true`.

## Consecuencias

El centro de operaciones puede revisarse con datos sintéticos persistentes y claramente
identificados, sin fingir integraciones reales. Para habilitar actividad institucional siguen
siendo obligatorios el contrato de `StudentDirectoryProvider`, la política de retención y base
jurídica, y el API/protocolo autorizado de Koha. Cualquier futura acción sobre una solicitud debe
ejecutarse y confirmarse en Koha detrás de un puerto aprobado; no convierte PostgreSQL en un motor
de circulación.
