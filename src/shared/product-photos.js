export const MAX_PRODUCT_PHOTOS = 12;
export const PRODUCT_PHOTO_BUCKET = 'product-photos';

const localPhoto = /^assets\/[\p{L}\p{N}_ .()/+-]+\.(?:webp|png|jpe?g|gif|avif)$/iu;
const storageOrigin = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i;
const objectName = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.webp$/;

export function localProductPhoto(value) {
  if (typeof value !== 'string') return null;
  let path;
  try { path = decodeURIComponent(value.replace(/^(?:\.\/|\/)/, '')); }
  catch { return null; }
  if (path.length > 2047 || !localPhoto.test(path) || path.split('/').some((part) => !part || part === '.' || part === '..')) return null;
  return `/${path}`;
}

export function storedProductPhoto(value, productId, supabaseOrigin = '') {
  if (typeof value !== 'string' || value.length > 2048 || typeof productId !== 'string') return null;
  const prefix = `/storage/v1/object/public/${PRODUCT_PHOTO_BUCKET}/${productId}/`;
  const originEnd = value.indexOf(prefix);
  if (originEnd < 0) return null;
  const origin = value.slice(0, originEnd);
  const object = value.slice(originEnd + prefix.length);
  if (!storageOrigin.test(origin) || (supabaseOrigin && origin !== supabaseOrigin) || !objectName.test(object)) return null;
  return value;
}

export function liveProductPhotos(value, productId, supabaseOrigin = '') {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_PRODUCT_PHOTOS) return null;
  const photos = value.map((photo) => localProductPhoto(photo) || storedProductPhoto(photo, productId, supabaseOrigin));
  return photos.every(Boolean) && new Set(photos).size === photos.length ? photos : null;
}
