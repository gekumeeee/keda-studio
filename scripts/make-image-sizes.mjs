// Makes the smaller copies (lib/images.js) of images uploaded before the
// admin started making its own.
//   node scripts/make-image-sizes.mjs <urls.json> <output folder> <base url>
// urls.json is a list of image addresses, the base is where the folder will
// be served from (jsDelivr). Writes lib/imageSizes.generated.json. Images
// already in the output folder aren't made again.
import { createHash } from 'node:crypto';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { makeCopies, COPY_WIDTHS } from '../lib/imageCopies.js';

const [list, out, base = ''] = process.argv.slice(2);
const urls = JSON.parse(await readFile(list, 'utf8'));
const exists = (f) => access(f).then(() => true, () => false);
await mkdir(out, { recursive: true });
const images = {};
const queue = [...urls];
let biggest = 0;

async function worker() {
  for (let url = queue.shift(); url; url = queue.shift()) {
    const id = createHash('sha256').update(url).digest('hex').slice(0, 14);
    const file = (w) => path.join(out, `${id}-${w}.webp`);
    try {
      if (!(await Promise.all(COPY_WIDTHS.map((w) => exists(file(w))))).every(Boolean)) {
        const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const copies = await makeCopies(sharp, Buffer.from(await res.arrayBuffer()));
        for (const c of copies) {
          biggest = Math.max(biggest, c.buffer.length);
          await writeFile(file(c.width), c.buffer);
        }
      }
      images[url] = id;
    } catch (err) {
      console.warn(`skipped ${url}: ${err.message}`);
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
const sorted = Object.fromEntries(Object.entries(images).sort(([a], [b]) => (a < b ? -1 : 1)));
await writeFile(new URL('../lib/imageSizes.generated.json', import.meta.url), `${JSON.stringify({ base, images: sorted }, null, 1)}\n`);
console.log(`${Object.keys(images).length} of ${urls.length} images, biggest new copy ${Math.round(biggest / 1000)} KB`);
