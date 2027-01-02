import { supabase } from '../config/supabase';

interface CloudinaryImageOptions {
  width?: number;
  height?: number;
  crop?: 'limit' | 'fill';
}

/** Adds non-destructive Cloudinary delivery transformations to an uploaded image URL. */
export const getOptimizedCloudinaryImage = (
  url: string,
  options: CloudinaryImageOptions = {}
): string => {
  if (!url.includes('/image/upload/')) return url;

  const transformations = ['f_auto', 'q_auto'];
  if (options.crop) transformations.push(`c_${options.crop}`);
  if (options.width) transformations.push(`w_${options.width}`);
  if (options.height) transformations.push(`h_${options.height}`);

  return url.replace('/image/upload/', `/image/upload/${transformations.join(',')}/`);
};

/**
 * Sube un archivo a Cloudinary usando la API REST (Unsigned Upload).
 * @param file - Archivo (File object) a subir.
 * @param folder - Carpeta destino dentro de Cloudinary (ej: 'logos', 'inventory').
 * @param resourceType - 'auto' | 'image' | 'video' | 'raw' (por defecto auto).
 * @returns Promesa que resuelve a la URL segura (secure_url) de Cloudinary.
 */
export const uploadFileToCloudinary = async (
  file: File,
  folder: string,
  resourceType: 'image' | 'video' | 'raw' | 'auto' = 'auto'
): Promise<string> => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'degrlmvsq';
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'iglesia_jerusalen_web';

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  // Optional: you can prepend a base directory if needed, e.g., `iglesia-jerusalen/${folder}`
  formData.append('folder', `iglesia-jerusalen/${folder}`);

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });

    const rawText = await response.text();
    let parsed: { secure_url?: string; error?: { message?: string } } | null = null;
    try {
      parsed = rawText ? (JSON.parse(rawText) as { secure_url?: string; error?: { message?: string } }) : null;
    } catch {
      parsed = null;
    }

    if (!response.ok) {
      throw new Error(
        parsed?.error?.message || `Error al subir archivo a Cloudinary (HTTP ${response.status})`
      );
    }

    if (!parsed?.secure_url) {
      throw new Error(`Cloudinary respondió sin URL válida (HTTP ${response.status})`);
    }
    return parsed.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};

/**
 * Devuelve la URL pública correcta ya sea que el archivo esté en Cloudinary o en Supabase (Legacy).
 * @param pathOrUrl - Ruta de supabase (ej: 'logo.png') o URL completa de Cloudinary.
 * @param fallbackBucket - Nombre del bucket de Supabase donde buscar el archivo si es legacy.
 */
export const getStorageUrl = (pathOrUrl: string | null | undefined, fallbackBucket: string): string => {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  return supabase.storage.from(fallbackBucket).getPublicUrl(pathOrUrl).data.publicUrl;
};
