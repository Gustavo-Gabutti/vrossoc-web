// Uso: poner fotos crudas en assets/img/originales/ → npm run images
// Salida: assets/img/<nombre>-<ancho>.webp y .avif (400, 800, 1600 px)
import sharp from 'sharp';
import { readdirSync, mkdirSync } from 'node:fs';
import { join, parse } from 'node:path';

const SRC = 'assets/img/originales';
const OUT = 'assets/img';
const WIDTHS = [400, 800, 1600];
mkdirSync(OUT, { recursive: true });

for (const file of readdirSync(SRC).filter(f => /\.(jpe?g|png)$/i.test(f))) {
  const { name } = parse(file);
  for (const w of WIDTHS) {
    const img = sharp(join(SRC, file)).rotate().resize({ width: w, withoutEnlargement: true });
    await img.clone().webp({ quality: 78 }).toFile(join(OUT, `${name}-${w}.webp`));
    await img.clone().avif({ quality: 55 }).toFile(join(OUT, `${name}-${w}.avif`));
  }
  console.log(`✔ ${file}`);
}