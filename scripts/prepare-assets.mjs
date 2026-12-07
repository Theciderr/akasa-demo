import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('public/assets', { recursive: true });
const crops = [
  ['183027', 'architecture-sheet', 77, 271, 650, 620],
  ['183037', 'working-sheet', 25, 221, 727, 659],
  ['183044', 'structural-sheet', 43, 164, 729, 709],
  ['183054', 'interior-sheet', 34, 232, 731, 605],
  ['183104', 'visualisation-sheet', 61, 216, 647, 668],
  ['183104', 'exterior', 63, 190, 643, 290],
  ['183104', 'living', 63, 487, 356, 196],
  ['183104', 'dining', 427, 487, 279, 196],
  ['183104', 'courtyard', 63, 691, 326, 191],
  ['183124', 'timeline-sheet', 64, 258, 648, 249]
];
for (const [timestamp, name, left, top, width, height] of crops) {
  await sharp(`Screenshot 2026-12-07 ${timestamp}.png`)
    .extract({ left, top, width, height })
    .webp({ quality: 89 })
    .toFile(`public/assets/${name}.webp`);
}
await sharp('Navy blue AKÁSA studio wordmark.png').trim().resize({ width: 400 }).webp({ quality: 100 }).toFile('public/assets/wordmark.webp');
for (const [name, sourceFile] of [['architectural', 'Screenshot 2026-12-07 123745.png'], ['structural', 'Screenshot 2026-12-07 123830.png']]) {
  await sharp(sourceFile).extract(name === 'architectural' ? { left: 20, top: 185, width: 666, height: 637 } : { left: 22, top: 117, width: 706, height: 720 }).webp({ quality: 90 }).toFile(`public/assets/${name}.webp`);
}
for (const [name, query] of [
  ['manrope', 'Manrope:wght@200..800'],
  ['cormorant', 'Cormorant+Garamond:wght@300..700'],
  ['cormorant-italic', 'Cormorant+Garamond:ital,wght@1,300..700']
]) {
  const cssResponse = await fetch(`https://fonts.googleapis.com/css2?family=${query}&display=swap`, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' } });
  if (!cssResponse.ok) throw new Error(`Font CSS request failed: ${name}`);
  const css = await cssResponse.text();
  const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)];
  if (!urls.length) throw new Error(`No font URL: ${name}`);
  const response = await fetch(urls.at(-1)[1]);
  if (!response.ok) throw new Error(`Font download failed: ${name}`);
  await writeFile(`public/assets/${name}.woff2`, Buffer.from(await response.arrayBuffer()));
}
console.log('Prepared supplied brand imagery, concept crops and locally hosted fonts.');
