// Utility wrapper for Cloudinary uploads used throughout the project.
// Automatically optimizes raster images to WebP via `optimizeImageForWeb`.

import { optimizeImageForWeb } from '../lib/imageOptimizer';
import { uploadMediaFile } from '../lib/mediaService';

/**
 * Upload an image file to Cloudinary / preferred media provider.
 * Raster images are resized (max 1600px) and converted to WebP automatically.
 */
export const uploadImage = async (file: File, folder: string): Promise<{ secure_url: string }> => {
  const { file: optimizedFile } = await optimizeImageForWeb(file);
  const secure_url = await uploadMediaFile(optimizedFile, folder, 'image');
  return { secure_url };
};

// Re-export the generic function for cases where callers need explicit control.
export { uploadMediaFile as uploadFileToCloudinary };
