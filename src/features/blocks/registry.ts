export type BlockCategory = 'contenido' | 'multimedia' | 'estructura' | 'interactividad' | 'audio';

export type UnifiedBlockType =
  | 'heading'
  | 'text'
  | 'image'
  | 'video'
  | 'link'
  | 'comparison'
  | 'callout'
  | 'html'
  | 'columns'
  | 'cta_button'
  | 'form'
  | 'section'
  | 'question'
  | 'multiple_choice'
  | 'true_false'
  | 'poll'
  | 'spinner'
  | 'fill_blank'
  | 'dice'
  | 'word_search'
  | 'reflection_slider'
  | 'reflection_note'
  | 'timer_challenge'
  | 'audio_player'
  | 'podcast_episode'
  | 'sermon_summary';

export interface BlockRegistryEntry {
  type: UnifiedBlockType;
  label: string;
  category: BlockCategory;
  description: string;
}

export const BLOCK_REGISTRY: Record<UnifiedBlockType, BlockRegistryEntry> = {
  heading: { type: 'heading', label: 'Título', category: 'contenido', description: 'Encabezado de sección' },
  text: { type: 'text', label: 'Texto', category: 'contenido', description: 'Párrafo o narrativa' },
  callout: { type: 'callout', label: 'Llamado', category: 'contenido', description: 'Nota destacada o resumen clave' },
  comparison: { type: 'comparison', label: 'Comparación', category: 'estructura', description: 'Dos opciones lado a lado' },
  image: { type: 'image', label: 'Imagen', category: 'multimedia', description: 'Subir (auto WebP), Ctrl+V, URL o Bóveda' },
  video: { type: 'video', label: 'Video', category: 'multimedia', description: 'Enlace a YouTube, Vimeo o video externo' },
  link: { type: 'link', label: 'Enlace', category: 'multimedia', description: 'Referencia o ficha externa' },
  html: { type: 'html', label: 'HTML', category: 'contenido', description: 'Código embebido personalizado' },
  columns: { type: 'columns', label: 'Columnas', category: 'estructura', description: 'Distribución en columnas' },
  cta_button: { type: 'cta_button', label: 'Botón CTA', category: 'estructura', description: 'Llamado a la acción con enlace' },
  form: { type: 'form', label: 'Formulario / Trivia', category: 'interactividad', description: 'Preguntas o trivia embebida' },
  section: { type: 'section', label: 'Sección', category: 'estructura', description: 'Separador de sección con título' },
  question: { type: 'question', label: 'Pregunta abierta', category: 'interactividad', description: 'Respuesta libre del estudiante' },
  multiple_choice: { type: 'multiple_choice', label: 'Opción múltiple', category: 'interactividad', description: 'Pregunta con varias opciones' },
  true_false: { type: 'true_false', label: 'Verdadero / Falso', category: 'interactividad', description: 'Evaluación binaria rápida' },
  poll: { type: 'poll', label: 'Encuesta', category: 'interactividad', description: 'Votación en vivo' },
  spinner: { type: 'spinner', label: 'Ruleta', category: 'interactividad', description: 'Dinámica aleatoria' },
  fill_blank: { type: 'fill_blank', label: 'Completar espacios', category: 'interactividad', description: 'Ejercicio de completar frases' },
  dice: { type: 'dice', label: 'Dado', category: 'interactividad', description: 'Actividad interactiva con dado' },
  word_search: { type: 'word_search', label: 'Sopa de letras', category: 'interactividad', description: 'Juego de palabras' },
  reflection_slider: { type: 'reflection_slider', label: 'Escala de reflexión', category: 'interactividad', description: 'Autoevaluación en escala' },
  reflection_note: { type: 'reflection_note', label: 'Nota de reflexión', category: 'interactividad', description: 'Cuaderno personal del estudiante' },
  timer_challenge: { type: 'timer_challenge', label: 'Reto con tiempo', category: 'interactividad', description: 'Actividad cronometrada' },
  audio_player: { type: 'audio_player', label: 'Audio', category: 'audio', description: 'Reproductor de audio' },
  podcast_episode: { type: 'podcast_episode', label: 'Podcast', category: 'audio', description: 'Episodio embebido' },
  sermon_summary: { type: 'sermon_summary', label: 'Resumen de prédica', category: 'contenido', description: 'Síntesis estructurada' },
};

export const BLOCK_PRESETS = {
  budget: ['heading', 'text', 'image', 'video', 'link', 'comparison', 'callout'] as const,
  page: ['text', 'image', 'html', 'columns', 'cta_button', 'form', 'section', 'question', 'multiple_choice', 'true_false'] as const,
  lesson: [
    'text', 'image', 'html', 'section', 'question', 'multiple_choice', 'true_false',
    'poll', 'spinner', 'fill_blank', 'dice', 'word_search', 'reflection_slider',
    'reflection_note', 'timer_challenge', 'audio_player', 'podcast_episode', 'sermon_summary',
  ] as const,
} as const;

export type BlockPresetKey = keyof typeof BLOCK_PRESETS;

/**
 * Schema Adapter: resuelve la URL de imagen sin importar el nombre de campo legado
 * (`url`, `imageUrl` o `image_url`).
 */
export function normalizeBlockImageUrl(block: {
  url?: string;
  imageUrl?: string;
  image_url?: string;
}): string {
  return block.url || block.imageUrl || block.image_url || '';
}
