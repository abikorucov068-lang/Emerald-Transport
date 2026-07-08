// Generates the logo emblem + favicon set from the source logo image.
//
//   Source : src/assets/logo.png   (the full "Emerald Logistics" lockup)
//   Output : src/assets/logo-mark.png     -> header / footer emblem
//            public/favicon-16.png, favicon-32.png, apple-touch-icon.png
//            public/favicon.ico            (16 + 32 embedded PNGs)
//
// Run:  node scripts/generate-logo-assets.mjs
//
// The crop box below isolates the round globe+truck emblem from the white
// canvas. Values are fractions of the source image (0..1) so it scales with
// whatever resolution the source is saved at. Tune if the source framing differs.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(root, 'src/assets/logo.png');

// Emblem crop as fractions of the source (left, top, width, height).
// Default: trim the surrounding white automatically instead of a fixed box.
const USE_AUTO_TRIM = true;
const CROP = { left: 0.27, top: 0.28, width: 0.46, height: 0.46 };

async function getEmblem() {
  const base = sharp(SRC);
  const meta = await base.metadata();
  if (USE_AUTO_TRIM) {
    // Remove the uniform white border around the lockup.
    return sharp(await base.clone().trim({ threshold: 10 }).toBuffer());
  }
  return sharp(await base
    .clone()
    .extract({
      left: Math.round(meta.width * CROP.left),
      top: Math.round(meta.height * CROP.top),
      width: Math.round(meta.width * CROP.width),
      height: Math.round(meta.height * CROP.height),
    })
    .toBuffer());
}

// Fit an image into a transparent NxN square (contain), return PNG buffer.
async function square(input, size, pad = 0) {
  const inner = size - pad * 2;
  const fitted = await sharp(await input.png().toBuffer())
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  return sharp({
    create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: fitted, left: pad, top: pad }])
    .png()
    .toBuffer();
}

// Minimal ICO writer that embeds PNG images (supported by all modern browsers).
function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = icon
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + pngs.length * 16;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0); // width
    e.writeUInt8(size >= 256 ? 0 : size, 1); // height
    e.writeUInt8(0, 2); // palette
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // planes
    e.writeUInt16LE(32, 6); // bpp
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    entries.push(e);
    offset += data.length;
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

async function main() {
  await mkdir(resolve(root, 'public'), { recursive: true });
  await mkdir(resolve(root, 'src/assets'), { recursive: true });

  const emblem = await getEmblem();

  // Header / footer emblem — generous square with transparent padding.
  await writeFile(resolve(root, 'src/assets/logo-mark.png'), await square(emblem, 256, 8));

  // Favicons
  const png16 = await square(emblem, 16, 0);
  const png32 = await square(emblem, 32, 1);
  const png180 = await square(emblem, 180, 12);
  await writeFile(resolve(root, 'public/favicon-16.png'), png16);
  await writeFile(resolve(root, 'public/favicon-32.png'), png32);
  await writeFile(resolve(root, 'public/apple-touch-icon.png'), png180);
  await writeFile(
    resolve(root, 'public/favicon.ico'),
    buildIco([{ size: 16, data: png16 }, { size: 32, data: png32 }]),
  );

  console.log('Generated: src/assets/logo-mark.png, public/favicon.ico, favicon-16/32.png, apple-touch-icon.png');
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
