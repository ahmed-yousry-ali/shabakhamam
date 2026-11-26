// One-off: rasterize the SVG illustration sources in src/assets/photos to PNG
// (and the OG image to public/og-default.jpg). Run: node scripts/rasterize-photos.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const root = 'src/assets/photos';

for (const dir of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  for (const f of readdirSync(join(root, dir.name)).filter((n) => n.endsWith('.svg'))) {
    const svg = readFileSync(join(root, dir.name, f));
    if (f === 'og.svg') {
      await sharp(svg, { density: 96 }).resize(1200, 630).jpeg({ quality: 88 }).toFile('public/og-default.jpg');
      console.log('public/og-default.jpg');
      continue;
    }
    const out = join(root, dir.name, f.replace(/\.svg$/, '.png'));
    await sharp(svg, { density: 192 }).resize(1600, 1200).png({ compressionLevel: 9 }).toFile(out);
    console.log(out);
  }
}
