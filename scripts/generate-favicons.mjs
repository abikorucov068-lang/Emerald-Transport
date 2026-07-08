// Generates the favicon set from the Emerald Logistics emblem.
//
//   Source : src/assets/logo-mark.png   (round globe + truck emblem, transparent bg)
//   Output : public/favicon.ico          (16 + 32 embedded PNGs)
//            public/favicon-16.png, favicon-32.png, apple-touch-icon.png
//
// Run:  node scripts/generate-favicons.mjs
//
// These filenames match the <link rel="icon"> tags already present in index.html.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(root, 'src/assets/logo-mark.png');

// Trim surrounding transparency, then fit the emblem into a transparent NxN
// square (contain) so the round emblem stays centred at every size.
async function square(size, pad = 0) {
  const inner = size - pad * 2;
  const fitted = await sharp(SRC)
    .trim()
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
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

// Social share image (Open Graph / Twitter) — 1200x630, emblem centred on a
// soft mint background so the colourful logo stays legible in link previews.
async function ogImage() {
  const W = 1200, H = 630;
  const emblem = await sharp(SRC)
    .trim()
    .resize(560, 430, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: { width: W, height: H, channels: 4, background: { r: 240, g: 250, b: 244, alpha: 1 } },
  })
    .composite([{ input: emblem, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function main() {
  await mkdir(resolve(root, 'public'), { recursive: true });

  const png16 = await square(16, 0);
  const png32 = await square(32, 1);
  const png180 = await square(180, 12);

  await writeFile(resolve(root, 'public/favicon-16.png'), png16);
  await writeFile(resolve(root, 'public/favicon-32.png'), png32);
  await writeFile(resolve(root, 'public/apple-touch-icon.png'), png180);
  await writeFile(
    resolve(root, 'public/favicon.ico'),
    buildIco([{ size: 16, data: png16 }, { size: 32, data: png32 }]),
  );
  await writeFile(resolve(root, 'public/og-image.png'), await ogImage());

  console.log('Generated: public/favicon.ico, favicon-16.png, favicon-32.png, apple-touch-icon.png, og-image.png');
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
