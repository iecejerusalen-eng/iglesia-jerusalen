# Google CRM implementation plan
Spec: docs/superpowers/specs/2026-12-05-google-crm-design.md (approved by Nicola: si hazlo).
Global: preserve roles, CRM relations, verified email ownership; no name matching; no local sensitive drafts.
Task 1: profile synchronization and atomic CRM RPC. Inspect policies/triggers; write SQL rollback assertions for auth, repeat, forbidden fields, conflict; implement allowlisted transaction and profile synchronization. Expected: rollback assertions pass.
Task 2: OAuth intent and registration wizard. Write failing tests for intent redirect and wizard validation; implement 4-step route and reminder. Expected: focused Vitest green, lint and build green.
Task 3: Users visibility and final verification. Backfill missing Google names/email only, preserve privileges; distinguish query failures and refresh. Fresh review, publish authorized changes and verify production without changing real personal records.
Review focus: identity linking, races, privilege escalation, sensitive data, OAuth recovery and duplicate prevention.

## Evidencia de ejecución
- Migraciones inicial y de idempotencia aplicadas en Supabase. Pruebas transaccionales en supabase/tests/google_crm_registration.sql; ROLLBACK conserva datos reales.
- Registro ejecutado también bajo rol authenticated; permisos anon denegados. Cuentas y perfiles:17/17, campos básicos faltantes:0.
- Revisión independiente corrigió conservación inicial de datos, respuesta tardía tras logout, cambio de cuenta y coordinación entre inicialización/checkSession.
- Pruebas cubren intención OAuth, validación, fallo de carga, doble envío, timeout y conservación del formulario.
- Limitación: navegador local deshabilitado en Work; no se realizó alta OAuth real ni revisión visual en esta ejecución.
- UI reutiliza formularios y estilos existentes, patrón shadcn Alert consultado; sin dependencia UI adicional.

Verificación final: 25/25 pruebas en ocho archivos. Guardado tarda máximo20s por operación, conserva valores para reintentar y aborta al desmontar. Cambiar de cuenta remonta la ficha y descarta respuestas de identidad anterior. ESLint focal limpio. No se promete ausencia absoluta de errores; hay estados recuperables y controles del servidor.
Compilación npm run build exit0; 5616 módulos transformados. ESLint focal exit0. Verificación visual/OAuth real pendiente por navegador deshabilitado.
