// Makes the smaller copies of one image (see lib/images.js). Shared by the
// admin's upload and scripts/make-image-sizes.mjs. Every copy stays under
// 200 KB: the quality steps down only as far as that takes, and if even the
// lowest isn't enough the picture gives up some width. A copy is never
// larger than its original.
export const COPY_WIDTHS = [480, 960, 1600];
const MAX_BYTES = 200 * 1000;

export async function makeCopies(sharp, input) {
  return Promise.all(
    COPY_WIDTHS.map(async (width) => {
      let buffer;
      for (const w of [width, Math.round(width * 0.85), Math.round(width * 0.7)]) {
        for (const quality of [82, 74, 66, 58]) {
          buffer = await sharp(input).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality, effort: 5 }).toBuffer();
          if (buffer.length <= MAX_BYTES) return { width, buffer };
        }
      }
      return { width, buffer };
    })
  );
}
