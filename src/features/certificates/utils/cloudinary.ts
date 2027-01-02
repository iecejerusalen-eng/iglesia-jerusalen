import { optimizeImageForWeb, type OptimizeImageOptions } from '../../../lib/imageOptimizer';
import { uploadMediaAsset, type MediaResourceType } from '../../../lib/mediaService';
import { getPreferredMediaProvider } from '../../../lib/mediaProviderPreference';

interface CertificateUploadOptions extends OptimizeImageOptions {
  /** Permite omitir la compresión WebP (útil para firmas/sellos que requieren PNG exacto). */
  optimize?: boolean;
}

export const uploadCertificateAsset = async (
  file: File,
  folder: string,
  resourceType: 'raw' | 'image' | 'auto' = 'raw',
  options: CertificateUploadOptions = {},
): Promise<{ secure_url: string; public_id: string }> => {
  try {
    const normalizedType: MediaResourceType =
      resourceType === 'auto'
        ? file.type.startsWith('image/')
          ? 'image'
          : file.type.startsWith('video/')
            ? 'video'
            : 'raw'
        : resourceType;

    const shouldOptimize = options.optimize !== false && normalizedType === 'image';
    const preparedFile = shouldOptimize
      ? (await optimizeImageForWeb(file, {
          maxDimension: options.maxDimension ?? 2400,
          quality: options.quality ?? 0.9,
        })).file
      : file;

    const asset = await uploadMediaAsset(
      preparedFile,
      getPreferredMediaProvider(),
      `certificates/${folder}`,
      normalizedType,
    );
    return {
      secure_url: asset.url,
      public_id: asset.publicId || asset.storagePath || '',
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};
