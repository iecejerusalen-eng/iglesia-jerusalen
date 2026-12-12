# Iglesia Jerusalén — entrada para asistentes

Consulta `LOCAL/00_Guia_y_contexto/INDICE.md` para localizar contexto, trabajos y recursos cuando exista en este equipo. Para organizar o incorporar archivos, usa `.agents/skills/iglesia-local-workspace/SKILL.md`, que deriva a las guías locales.

Para elegir o crear una imagen de la iglesia consulta primero `LOCAL/08_Imagenes/SELECCION_VISUAL.md` y `.agents/skills/iglesia-seleccionar-imagenes/SKILL.md`. Para publicidad y piezas de redes aplica `.agents/skills/iglesia-imagenes-campanas/SKILL.md`; la dirección moderna aprobada y la selección de renders/fotos tienen fuentes en LOCAL. No escoger la primera fachada antigua encontrada ni confundir un render conceptual con fotografía documental.

- Guarda contexto operativo, trabajos, logos, diseños, referencias, editables y entregables en `LOCAL/`, dentro del proyecto o categoría correspondiente. Esta ubicación fue indicada por el usuario el 10 de octubre de 2026.
- Conserva el código en `src/`, los recursos que consume la web en sus rutas actuales y las migraciones en `supabase/`. Exporta desde LOCAL al sitio únicamente cuando la tarea lo requiera; registra la procedencia.
- Lee `.agents/AGENTS.md` y `docs/PROJECT_KNOWLEDGE.md` para desarrollo; añade `context.md` cuando cambies UI. Los enlaces históricos G: de esas guías se resuelven contra este repositorio.
- Conserva originales y versiones. Un archivo existente o su nombre no demuestra aprobación, vigencia ni publicación.
- Después de modificar archivos de LOCAL, ejecuta `LOCAL/tools/actualizar-contexto.ps1`; para consultas de solo lectura no es necesario. Registra decisiones con fuente y pendientes en la ficha del proyecto.
- `LOCAL/` está excluida de Git por petición del usuario. No incluirla en commits ni usar `git add -f` para incorporarla. Sus habilidades, conocimiento y fuentes se mantienen localmente; no asumir que existen en otros equipos.
- Cuando el usuario pida colocar contenido en la web, prepara e integra solo los derivados necesarios en `src/`, `public/` u otra ruta técnica pertinente, verificando contenido, origen y uso. Guardar contenido en LOCAL no equivale a solicitar su publicación.
- Crea habilidades y recursos locales según necesidades reales; enlázalos en el índice. Mantén secretos y credenciales fuera de las guías.
