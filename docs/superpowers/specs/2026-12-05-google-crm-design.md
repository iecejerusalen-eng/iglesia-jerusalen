# Registro Google y ficha CRM por pasos
Fecha: 2026-12-05. Estado: aprobado por Nicola (si hazlo).

## Objetivo
Todas las cuentas autenticadas aparecen en Usuarios. Registrarse con Google abre la ficha por pasos; una sola ficha vinculada alimenta el CRM existente.

## Enfoques
1. Formulario completo obligatorio: descartado por fricción y datos sensibles innecesarios.
2. Ficha por pasos: elegido por Nicola. Reutilizar profiles, members y sus relaciones, sin otro CRM.

## Recorrido propuesto
- Ingresar con Google conserva la entrada habitual y el destino seguro solicitado.
- Registrarse con Google identifica la intención, autentica y abre Completar mi ficha.
- Paso 1: nombres, correo verificado de la cuenta y teléfono.
- Paso 2: datos personales y domicilio; fecha de nacimiento, documento y ubicación opcionales.
- Paso 3: formación, información de comunidad y contacto de emergencia opcionales. Los campos de salud son voluntarios y no se hacen públicos.
- Paso 4: revisión, aviso de uso de información y guardar. Guardar solo confirma éxito después de persistir la ficha y su vínculo.
- Se reutiliza la ficha al repetir la operación; no se vincula por coincidencia de nombre. Casos ambiguos de correo o ficha quedan para revisión autorizada, sin exponer datos ajenos.
- Omitir o cerrar conserva la cuenta en Usuarios y permite retomar la ficha. No se considera registro CRM completo hasta guardar.

## Datos y permisos
- Asegurar profile para toda cuenta Google desde servidor; reparar perfiles ausentes preservando roles existentes.
- Persistencia transaccional e idempotente, identidad tomada de auth.uid y correo verificado, campos permitidos explícitos.
- La persona solo edita su ficha. No puede asignarse roles, liderazgo, ministerio, permisos, aportes ni estados administrativos.
- CRM usa el member_id existente. No duplicar información en módulos ni crear oportunidades comerciales automáticamente.
- Conservar datos administrativos y relaciones existentes. Resolver reclamación de fichas con pruebas de identidad, no nombres.

## Resiliencia y aceptación
- Validación cliente y servidor, bloqueo de doble envío, errores y reintento, sin confirmaciones falsas ni registros parciales.
- Probar Google nuevo/existente, perfil ausente, repetición concurrente, ficha existente, error de red, cancelación OAuth, acceso no autenticado y edición de otra ficha.
- Verificar listado Usuarios y ficha CRM vinculada, permisos intactos, móvil y navegación por teclado.
- No prometer ausencia total de errores. Documentar recorridos y límites verificados.

## Decisiones técnicas propuestas
Mantener React, Supabase y UI existente. Crear una RPC acotada para guardado atómico y un flujo de ficha por pasos; corregir creación/recuperación de profiles y redirección OAuth. Revisar esquema y políticas vigentes antes de migraciones.
