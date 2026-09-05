import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function compressDirectory(dirPath, maxWidth = 1200, quality = 85) {
  if (!fs.existsSync(dirPath)) return;
  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (ext === '.png' || ext === '.jpg' || ext === '.jpeg') {
      const inputPath = path.join(dirPath, file);
      const baseName = path.basename(file, ext);
      const outputPath = path.join(dirPath, `${baseName}.webp`);

      const beforeSize = fs.statSync(inputPath).size;
      await sharp(inputPath)
        .resize({ width: maxWidth, withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toFile(outputPath);

      const afterSize = fs.statSync(outputPath).size;
      const reduction = (((beforeSize - afterSize) / beforeSize) * 100).toFixed(1);
      console.log(`✓ Converted ${file} -> ${baseName}.webp (${(beforeSize / 1024).toFixed(1)} KB -> ${(afterSize / 1024).toFixed(1)} KB, -${reduction}%)`);
    }
  }
}

async function main() {
  console.log('--- Compressing Project Images ---');
  await compressDirectory('public/projects', 1200, 85);
  console.log('\n--- Compressing Theme Toggle Images ---');
  await compressDirectory('public/theme-toggle', 512, 85);
  console.log('\nDone!');
}

main().catch(console.error);
