export const ImageMimeType = {
  PNG: 'image/png',
  JPEG: 'image/jpeg',
  WEBP: 'image/webp',
} as const;
export type ImageMimeType = (typeof ImageMimeType)[keyof typeof ImageMimeType];
