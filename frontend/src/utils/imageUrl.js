/**
 * Resolves an image path from backend storage or static assets.
 * Ensures relative storage paths (e.g. /storage/payment-proofs/...)
 * are mapped to the configured backend host.
 */
export const getImageUrl = (path) => {
  if (!path) return '';

  // Return as-is if already an absolute URL or data URL
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('blob:') ||
    path.startsWith('data:')
  ) {
    return path;
  }

  // Ensure path starts with a single slash
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  // If path is a frontend public asset (e.g. /images/...)
  if (cleanPath.startsWith('/images/')) {
    return cleanPath;
  }

  // For backend storage paths (e.g. /storage/...)
  const backendBase = new URL(import.meta.env.VITE_API_URL).origin;
  return `${backendBase}${cleanPath}`;
};

export default getImageUrl;
