import made from './imageSizes.generated.json';

// Smaller copies of the work and logo images, so a phone doesn't download the
// 2000px original to fill a 300px card. Free of Vercel's image service: the
// copies are plain files on jsDelivr, like the originals.
//  - uploads made from now on get their copies as they're uploaded
//    (app/api/upload-image): "….s.webp" has "….s-480.webp" and so on beside it;
//  - images from before are listed in imageSizes.generated.json, written by
//    scripts/make-image-sizes.mjs.
// Any other address is used as it is.
export const SIZES = [480, 960, 1600];
const BASE = (process.env.NEXT_PUBLIC_IMAGE_SIZES_BASE || made.base || '').replace(/\/$/, '');

// [[url, width], …] smallest first, or [] when there are no copies.
export function copiesOf(src) {
  if (typeof src !== 'string') return [];
  if (/\.s\.webp$/.test(src)) return SIZES.map((w) => [src.replace(/\.webp$/, `-${w}.webp`), w]);
  const id = made.images[src];
  return id && BASE ? SIZES.map((w) => [`${BASE}/${id}-${w}.webp`, w]) : [];
}

// The attributes for an <img> shown at `sizes` wide.
export function imgProps(src, sizes) {
  const list = copiesOf(src);
  if (!list.length) return { src };
  return { srcSet: list.map(([u, w]) => `${u} ${w}w`).join(', '), sizes, src: list[1][0] };
}

// One copy at least `width` wide, for places that take a single address.
export function sizedUrl(src, width) {
  const list = copiesOf(src);
  return (list.find(([, w]) => w >= width) || list[list.length - 1] || [src])[0];
}
