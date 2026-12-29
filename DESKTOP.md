# Nova Cloud Desktop Full — fase 1

Rama de desarrollo para la edición de escritorio de Nova Cloud 3.4.0. Esta fase añade una capa de presentación, no un sistema de datos paralelo.

## Acceso y comportamiento
- En pantallas de al menos 1080 px, el menú lateral se activa automáticamente.
- La vista móvil se conserva en pantallas pequeñas y puede seleccionarse en escritorio desde el encabezado.
- `index.html?desktop=1` abre la experiencia de escritorio en una pantalla compatible; `?desktop=0` conserva la vista móvil. Ambos usan el mismo origen y el mismo IndexedDB.
- Menú lateral de 22 accesos a vistas existentes. Las operaciones de factura, cobro, cliente, agenda, diagnóstico, inventario, permisos, etc., delegan a los módulos existentes.
- La sesión y sincronización siguen en `cloud.js`, mediante el workspace de Supabase. No se crean nuevas tablas, usuarios, saldos ni facturas.

## Validación
`node tests/desktop-static.mjs` verifica destinos, recursos offline y ausencia de una segunda capa de almacenamiento.
`node tests/desktop.mjs` ejecuta la prueba Chromium con backend simulado: navegación, alta de cliente y factura, consulta Gree F0, cambio de vista, persistencia y recarga. Nunca debe utilizar credenciales de producción.

## Límites y siguientes etapas
- La revisión visual y prueba Chromium requieren un navegador instalado. La rama permanece en revisión hasta validar el flujo completo.
- La app sigue siendo PWA web, no un instalador nativo para macOS/Windows.
- No añade colaboración concurrente ni sustituye la protección optimista de revisiones de Supabase; la evolución de acceso multiusuario real requiere diseño de permisos y migración validada.
- Próximo: tablas administrables dedicadas, tarjeta integral de cliente, panel de agenda para oficina, gestión de trabajos, KPIs y reportes ampliados, configuración de temas y pruebas de impresión/instalación.
