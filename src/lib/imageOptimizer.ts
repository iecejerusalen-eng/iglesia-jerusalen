export interface OptimizeImageOptions {
  /** Max width or height in pixels. Default: 1600. */
  maxDimension?: number;
  /** WebP quality between 0 and 1. Default: 0.82. */
  quality?: number;
}

export interface OptimizedImageResult {
  file: File;
  originalSize: number;
  optimizedSize: number;
  converted: boolean;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function replaceExtWithWebp(name: string): string {
  const base = name.replace(/\.[^.]+$/, '');
  return `${base || 'imagen'}.webp`;
}

async function loadImageSource(file: File): Promise<{ width: number; height: number; draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    return {
      width: bitmap.width,
      height: bitmap.height,
      draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
      cleanup: () => bitmap.close(),
    };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo decodificar la imagen para optimizarla.'));
    };
    img.src = objectUrl;
  });
}

/**
 * Optimiza imágenes raster (PNG, JPEG, WEBP, BMP) en el navegador:
 * redimensiona proporcionalmente y convierte a WebP para ahorrar espacio y acelerar la carga.
 * Conserva SVG, GIF animados o archivos no raster sin modificar.
 */
export async function optimizeImageForWeb(
  file: File,
  options: OptimizeImageOptions = {},
): Promise<OptimizedImageResult> {
  const originalSize = file.size;
  const maxDimension = options.maxDimension ?? 1600;
  const quality = options.quality ?? 0.82;

  const isRaster =
    file.type.startsWith('image/') &&
    file.type !== 'image/svg+xml' &&
    file.type !== 'image/gif';

  if (!isRaster) {
    return { file, originalSize, optimizedSize: originalSize, converted: false };
  }

  let source: Awaited<ReturnType<typeof loadImageSource>> | null = null;
  try {
    source = await loadImageSource(file);
    const scale = Math.min(1, maxDimension / Math.max(source.width, source.height, 1));
    const targetWidth = Math.max(1, Math.round(source.width * scale));
    const targetHeight = Math.max(1, Math.round(source.height * scale));
    const resized = scale < 1;

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { file, originalSize, optimizedSize: originalSize, converted: false };
    }

    source.draw(ctx, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/webp', quality);
    });

    if (!blob) {
      return { file, originalSize, optimizedSize: originalSize, converted: false };
    }

    if (blob.size >= originalSize && !resized) {
      return { file, originalSize, optimizedSize: originalSize, converted: false };
    }

    const optimizedFile = new File([blob], replaceExtWithWebp(file.name), {
      type: 'image/webp',
      lastModified: Date.now(),
    });

    return {
      file: optimizedFile,
      originalSize,
      optimizedSize: optimizedFile.size,
      converted: true,
    };
  } catch (error) {
    console.warn('No se pudo optimizar la imagen; se sube el original:', error);
    return { file, originalSize, optimizedSize: originalSize, converted: false };
  } finally {
    source?.cleanup();
  }
}
