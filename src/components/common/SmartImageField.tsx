import { useRef, useState, type ClipboardEvent, type DragEvent } from 'react';
import { AlertCircle, Clipboard, ExternalLink, ImageOff, Loader2, RotateCcw, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import MediaAssetPicker from '../admin/MediaAssetPicker';
import { formatFileSize, optimizeImageForWeb } from '../../lib/imageOptimizer';
import { getPreferredMediaProvider, uploadMediaAsset } from '../../lib/mediaService';

interface SmartImageFieldProps {
  id: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  placeholder?: string;
  compact?: boolean;
  hint?: string;
}

/**
 * Campo unificado de imagen con:
 * - Vista previa inmediata (abrir en pestaña nueva, quitar y manejo de error de carga)
 * - Subida de archivo o Drag & Drop con optimización automática a WebP
 * - Pegado directo desde el portapapeles (Ctrl+V / Cmd+V)
 * - Pegado de URL externa
 * - Selector de la Bóveda de Medios (MediaAssetPicker)
 */
export default function SmartImageField({
  id,
  name,
  label,
  value,
  onChange,
  folder = 'general',
  placeholder = 'https://… o pega una imagen con Ctrl+V',
  compact = false,
  hint,
}: SmartImageFieldProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadPhase, setUploadPhase] = useState<'idle' | 'optimizing' | 'uploading'>('idle');
  const [uploadError, setUploadError] = useState<{ message: string; file: File } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const uploading = uploadPhase !== 'idle';
  const previewFailed = Boolean(value) && failedUrl === value;

  const processAndUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Selecciona un archivo de imagen válido (PNG, JPG, WebP, SVG…).');
      return;
    }
    setUploadError(null);
    setUploadPhase('optimizing');
    try {
      const optimized = await optimizeImageForWeb(file);
      setUploadPhase('uploading');
      const asset = await uploadMediaAsset(
        optimized.file,
        getPreferredMediaProvider(),
        folder,
        'image',
      );
      setFailedUrl(null);
      setUploadError(null);
      onChange(asset.url);
      if (optimized.converted) {
        const savedPct = Math.max(
          0,
          Math.round((1 - optimized.optimizedSize / Math.max(optimized.originalSize, 1)) * 100),
        );
        toast.success(
          `Imagen optimizada a WebP (${formatFileSize(optimized.originalSize)} → ${formatFileSize(optimized.optimizedSize)}, -${savedPct}%).`,
        );
      } else {
        toast.success('Imagen subida y lista.');
      }
    } catch (error) {
      console.error('Error al subir imagen en SmartImageField:', error);
      const message = error instanceof Error ? error.message : 'No se pudo subir la imagen.';
      setUploadError({ message, file });
      toast.error(message);
    } finally {
      setUploadPhase('idle');
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(event.clipboardData.items);
    const imageItem = items.find((item) => item.type.startsWith('image/'));
    if (!imageItem) return;
    const file = imageItem.getAsFile();
    if (!file) return;
    event.preventDefault();
    const ext = file.type.split('/')[1] || 'png';
    const namedFile = new File([file], `pegada-${Date.now()}.${ext}`, { type: file.type });
    void processAndUpload(namedFile);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void processAndUpload(file);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setDragging(false);
    }
  };

  return (
    <div
      className="space-y-2.5"
      onPaste={handlePaste}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {label && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={id}
            className="block text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400"
          >
            {label}
          </label>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <Clipboard size={12} aria-hidden="true" /> Ctrl+V · Auto WebP
          </span>
        </div>
      )}

      {/* URL input + quick actions */}
      <div className={`flex flex-wrap items-center gap-2 ${dragging ? 'rounded-xl ring-2 ring-blue-500' : ''}`}>
        <input
          id={id}
          name={name ?? id}
          type="url"
          aria-label={label ? undefined : placeholder}
          value={value}
          onChange={(event) => {
            setFailedUrl(null);
            onChange(event.target.value);
          }}
          placeholder={placeholder}
          className="min-w-[180px] flex-1 rounded-xl border border-slate-200/80 bg-white/85 px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-white/10 dark:bg-slate-900/75 dark:text-white dark:placeholder:text-slate-400"
        />

        <input
          ref={fileInputRef}
          id={`${id}-file`}
          name={`${name ?? id}-file`}
          type="file"
          accept="image/*"
          aria-label={label ? `Seleccionar archivo para ${label}` : 'Seleccionar archivo de imagen'}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void processAndUpload(file);
            event.target.value = '';
          }}
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
          title="Subir imagen (se optimiza automáticamente a WebP)"
        >
          {uploading ? <Loader2 size={14} className="animate-spin motion-reduce:animate-none" /> : <Upload size={14} aria-hidden="true" />}
          <span>
            {uploadPhase === 'optimizing'
              ? 'Optimizando…'
              : uploadPhase === 'uploading'
                ? 'Subiendo…'
                : compact
                  ? 'Subir'
                  : 'Subir archivo'}
          </span>
        </button>

        <MediaAssetPicker
          value={value}
          folder={folder}
          label={compact ? 'Bóveda' : 'Biblioteca'}
          onSelect={(asset) => {
            setFailedUrl(null);
            onChange(asset.url);
          }}
        />
      </div>

      {/* Live Preview */}
      {value ? (
        <div
          className={`group relative overflow-hidden rounded-2xl border bg-slate-100/70 transition dark:bg-slate-900/60 ${
            dragging ? 'border-blue-500 ring-2 ring-blue-500/40' : 'border-slate-200/80 dark:border-white/10'
          }`}
        >
          {previewFailed ? (
            <div className={`flex flex-col items-center justify-center gap-1.5 text-slate-600 dark:text-slate-400 ${compact ? 'h-24' : 'h-40'}`}>
              <ImageOff size={20} aria-hidden="true" />
              <span className="text-xs font-semibold">No se pudo cargar la vista previa de esta URL</span>
            </div>
          ) : (
            <img
              src={value}
              alt={label || 'Vista previa de imagen'}
              width={compact ? 320 : 640}
              height={compact ? 112 : 176}
              loading="lazy"
              onError={() => setFailedUrl(value)}
              className={`w-full object-contain ${compact ? 'h-28 p-1.5' : 'h-44 p-2'}`}
            />
          )}

          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-950/55 text-xs font-bold text-white backdrop-blur-xs">
              <Loader2 size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Optimizando y subiendo…
            </div>
          )}

          <div className="absolute right-2 top-2 flex items-center gap-1.5">
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="grid size-8 place-items-center rounded-lg bg-slate-950/75 text-white backdrop-blur-md transition hover:bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              title="Abrir imagen en nueva pestaña"
              aria-label="Abrir imagen en nueva pestaña"
            >
              <ExternalLink size={14} aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => {
                setFailedUrl(null);
                onChange('');
              }}
              className="grid size-8 place-items-center rounded-lg bg-rose-600/90 text-white backdrop-blur-md transition hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
              title="Quitar imagen"
              aria-label="Quitar imagen"
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          aria-busy={uploading}
          onClick={() => fileInputRef.current?.click()}
          className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-wait disabled:opacity-70 ${
            dragging
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-slate-300/90 bg-slate-50/70 hover:border-blue-400 hover:bg-blue-500/5 dark:border-white/15 dark:bg-white/[0.02]'
          } ${compact ? 'p-3' : 'p-5'}`}
        >
          {uploading ? (
            <Loader2 size={20} className="animate-spin text-blue-600 motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <Upload size={18} className="text-slate-500 dark:text-slate-400" aria-hidden="true" />
          )}
          <span className="mt-1.5 text-center text-xs font-semibold text-slate-600 dark:text-slate-300">
            {uploading
              ? 'Optimizando y subiendo imagen…'
              : 'Arrastra una imagen, haz clic para subir o pega con Ctrl+V'}
          </span>
        </button>
      )}

      {uploadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200"
        >
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <AlertCircle size={14} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{uploadError.message}</span>
          </span>
          <button
            type="button"
            disabled={uploading}
            onClick={() => void processAndUpload(uploadError.file)}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:opacity-50"
          >
            <RotateCcw size={12} aria-hidden="true" /> Reintentar
          </button>
        </div>
      )}

      {hint && <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}
