# Operación editable de tienda — preparación de fase 5

Estado: implementación local del 23-oct-2026, sin publicar ni aplicar esta migración. El ajuste de camisetas y la creación del rol personalizado pedidos por el usuario sí se ejecutaron aparte sobre la plataforma existente; no forman parte de un despliegue de código. El rol está activo, sin usuarios asignados. La nueva pantalla de configuración por admin/editor general sigue local.

## Decisiones del usuario

Productos, precios y cantidades del catálogo aprobados por el usuario en esta conversación. Retiro: **Iglesia Jerusalén, todos los días de 10:00 a 17:00, hora de Ecuador**. El admin y editor general deben poder configurar la operación y el rol de encargado de finanzas.

La consulta remota mostró tres productos y dieciséis variantes. La camiseta tenía stock general 42 y suma de variantes 46. El usuario confirmó 42 y delegó el reparto del ajuste. Se restó una unidad a Negro S/M/L y Blanco M mediante cuatro operaciones auditadas, en una sola transacción con precondiciones e identidad estable. Resultado remoto: general 42, suma de variantes 42. Motivo explícito: corrección de distribución delegada en Codex, sin venta ni conteo físico independiente. No se presentaron las cantidades elegidas por el asistente como observaciones físicas por talla; el panel conserva el registro real de conteos. Otros productos y precios no se modificaron. La aprobación comercial sustituye el pendiente de aprobación anterior; no acredita pagos ni un conteo ejecutado por el asistente.

## Configuración y permisos

- Reutiliza `/admin/pagos-envios`, `access_roles`, el resolutor compartido de permisos y `/admin/usuarios`; no añade un enum ni un sistema de roles paralelo.
- Reutiliza el rol personalizado `encargado_finanzas`, creado por solicitud del usuario sin asignarlo a ninguna persona ni modificar el rol existente de Tesorería. La migración no lo duplica ni sobrescribe sus permisos si ya existe. Nombre, descripción, color, activación y capacidades de Finanzas/Pedidos/Productos/Configuración serán editables por admin/editor general mediante el RPC acotado al publicar. Ningún cambio desde ese formulario concede Usuarios/Admin ni modifica otros roles. Un encargado no puede redefinir su propio rol aunque tenga edición de configuración.
- Permisos iniciales: Finanzas y Pedidos ver/editar, Productos y Configuración solo ver, Inicio ver. Finanzas incluye información confidencial del centro financiero; asignar el rol exige seleccionar a una persona autorizada en Usuarios y permisos. El editor general puede configurarlo sin obtener automáticamente acceso al centro financiero. Asignación de personas conserva los permisos vigentes de Usuarios; no se amplía esa facultad por este cambio.
- El editor recibe `store_settings` y `orders` ver/editar mediante `role_permissions`; overrides explícitos y usuarios bloqueados siguen prevaleciendo. No se concede Finanzas al editor.
- El servidor guarda punto, días, horas e indicaciones de retiro con revisión para detectar cambios concurrentes; rol con `updated_at`; métodos de pago/entrega con comparación de los valores previamente leídos. Auditoría en tablas privadas, sin lectura de navegador. Los errores no se convierten en éxito.
- Métodos comerciales se guardan con el mismo RPC: solo las dos columnas existentes de métodos, sin permitir edición general de `church_settings`, cuentas bancarias u otros campos. Validación de tipos, rangos y duplicados en servidor. Marcar un método no integra una pasarela, habilita envío ni abre el checkout.
- La vista pública `store_pickup_options` solo expone campos de retiro, sin permisos, personas ni auditoría. Es una proyección deliberada con propietario y barrera, permisos SELECT explícitos y escritura revocada.
- Checkout conserva una descripción del retiro en `shipping_status_notes` del pedido nuevo; actualizar el horario no reescribe pedidos anteriores. Carrito muestra el retiro vigente; Mis compras muestra las condiciones del pedido. Se conserva el flujo de transferencia y retiro.

El nuevo RPC es INVOKER, ejecutable solo por service_role; el handler exige cuenta verificada y deriva el actor de getUser. Un helper privado comprueba rol admin/superadmin/editor, usuario no bloqueado y permiso efectivo. La configuración de roles admite únicamente el rol financiero identificado por slug y capacidades comerciales enumeradas, con rechazo de escalamiento a usuarios/administración.

## Verificación

```powershell
npm run test:store:operations
npm run test:store:db
npm run test:store:inventory
npm run test:store:customer
npx vitest run src/features/store
npm run lint
npm run build
npx --yes deno check supabase/functions/store-checkout/index.ts
npx playwright test e2e/store-operation.spec.ts --project=chromium --workers=1 --reporter=line
```

`store_operations_fixture.sql` reproduce el modelo de roles con datos sintéticos, no sustituye una comprobación con las ACL y usuarios reales al publicar. Nueve controles nuevos cubren permisos, rol desactivado, override, validación, conflicto, auditoría, mínimo acceso público y conservación del retiro en pedidos. Dos recorridos Chromium comprueban guardar/recargar retiro y rol a 390/1280, claro/oscuro sin desbordamiento. No hay asignaciones, cobros, comprobantes o pedidos reales en estas pruebas.

## Publicación pendiente

La migración `20261026011649_store_operations_settings.sql` ya está aplicada en Supabase. Falta publicar coordinadamente `store-checkout` con acciones `operation_*` y el cliente, y comprobar con sesión real admin/editor/encargado/miembro, permisos de la vista, auditoría y guardados. Actualizar changelog del repositorio y la tabla remota al publicar. Mantener ventas cerradas hasta la compra piloto y la decisión de apertura.

Este alcance prepara la operación editable solicitada; no declara completa toda la fase 5 (rechazo de comprobantes, incidencias y trazabilidad administrativa visible), ni las fases 6/7. No configura pasarela, conciliación bancaria automática, correo ni descarga digital revocable. La elección del usuario que recibirá el rol sigue pendiente.
