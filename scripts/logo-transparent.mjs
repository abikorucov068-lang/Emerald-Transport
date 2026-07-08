// Убирает белый ФОН логотипа (заливка от краёв) и обрезает пустые поля -> прозрачный PNG.
// Внутренние белые области (например кузов фуры) сохраняются.
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = join(__dirname, '..', 'src', 'assets', 'logo-mark.jpg');
const out = join(__dirname, '..', 'src', 'assets', 'logo-mark.png');

const THRESHOLD = 236; // насколько «белым» должен быть пиксель, чтобы считаться фоном

const { data, info } = await sharp(src)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const isWhite = (idx) =>
  data[idx] >= THRESHOLD && data[idx + 1] >= THRESHOLD && data[idx + 2] >= THRESHOLD;

// BFS-заливка белого фона, начиная от всех граничных пикселей
const visited = new Uint8Array(width * height);
const stack = [];
const push = (x, y) => {
  if (x < 0 || y < 0 || x >= width || y >= height) return;
  const p = y * width + x;
  if (visited[p]) return;
  if (!isWhite(p * channels)) return;
  visited[p] = 1;
  stack.push(x, y);
};

for (let x = 0; x < width; x++) { push(x, 0); push(x, height - 1); }
for (let y = 0; y < height; y++) { push(0, y); push(width - 1, y); }

while (stack.length) {
  const y = stack.pop();
  const x = stack.pop();
  data[(y * width + x) * channels + 3] = 0; // прозрачный
  push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
}

await sharp(data, { raw: { width, height, channels } })
  .png()
  .trim() // обрезать прозрачные поля по краям
  .toFile(out);

const meta = await sharp(out).metadata();
console.log(`OK -> ${out}  (${meta.width}x${meta.height})`);
