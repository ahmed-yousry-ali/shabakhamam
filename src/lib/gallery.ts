import type { ImageMetadata } from 'astro';

export interface Photo {
  src: ImageMetadata;
  alt: string;
}

export const ILLUSTRATION_HEADING = 'كيف يبدو التركيب';
export const WORK_HEADING = 'من أعمالنا';

/** Photos for the home "work" section. Illustrations are never shown here. */
export function workPhotos(photosAreReal: boolean, perService: Photo[][]): Photo[] {
  if (!photosAreReal) return [];
  return perService.flatMap((photos) => (photos.length > 0 ? [photos[0]] : []));
}

/** Gallery for a service page: real photos when available, otherwise labelled-neutral illustrations. */
export function serviceGallery(photosAreReal: boolean, real: Photo[], illustrations: Photo[]) {
  if (photosAreReal && real.length > 0) return { photos: real, heading: WORK_HEADING };
  return { photos: illustrations, heading: ILLUSTRATION_HEADING };
}
