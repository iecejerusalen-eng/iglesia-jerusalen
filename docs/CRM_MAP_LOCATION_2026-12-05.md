# Ubicación CRM y mapa territorial — 2026-12-05

## Causas confirmadas
- Inputs vacíos con valueAsNumber producen NaN, rechazado por el esquema sin errores visibles.
- El parser anterior no resolvía enlaces cortos ni priorizaba coordenadas del destino; sincronización con `|| null` descartaba el cero.
- El mapa descartaba puntos sin coordenadas; no ofrecía un listado permanente. La búsqueda podía encontrar una persona fuera del viewport sin centrarla.

## Cambios
- Coordenadas opcionales, pareja completa y límites; payload normalizado a null y ceros conservados.
- Parsing compartido con destino antes de cámara y validación de rango. No convierte una cámara de una ficha de lugar en ubicación confirmada.
- Enlaces cortos: POST autenticado a `/api/resolve-map-link`, hosts Google exactos, HTTPS, sin credenciales/puertos arbitrarios, redirecciones manuales verificadas, máximo cinco saltos y ocho segundos. Sin caché de ubicaciones ni logs de enlaces.
- Cliente cancelable con máximo doce segundos, compatible sin AbortSignal.any/timeout. Cambiar enlace limpia coordenadas antiguas y descarta respuestas pendientes. Si falla permite guardar sin ubicación con aviso.
- Listado permanente, contactos pendientes, selección centrada, restablecer filtros, acceso CRM exacto con edición autorizada. Miembros paginados y caché del mapa invalidada tras mutaciones CRM.

## Evidencia
- 45 pruebas focales en doce archivos: esquema, formulario, carreras entre enlaces, ceros, parser, redirecciones/SSRF, autenticación del endpoint, timeout, listado y paginación.
- Resolución real de enlace corto aportado por el usuario comprobada con la misma función del servidor. Se actualizó únicamente la ficha indicada, con condición de ubicación previamente vacía.
- RPC territorial confirmó la inclusión de esa ficha con coordenadas. Producción:199 personas activas,7 ubicadas,192 sin coordenadas. No se inventaron domicilios ni se geocodificaron fichas en lote.
- Revisión independiente corrigió compatibilidad de cancelación móvil y enlace de edición ofrecido a permisos de solo lectura.
- Consulta UI: código local y licencia MIT del patrón shadcn Alert y catálogo oficial; controles existentes sin dependencias nuevas.
- Limitación: navegador deshabilitado en Work. Sin comprobación visual de esta entrega ni escrituras de prueba en fichas reales adicionales.

## Publicación
Registro en CHANGELOG y Supabase:1.14.65. Verificar estado del despliegue y endpoint de producción antes de declarar publicación completada.

Verificación previa a publicación: npm run build exit0, ESLint focal exit0, TypeScript API exit0 y git diff --check sin errores. Pruebas45/45 aprobadas.
