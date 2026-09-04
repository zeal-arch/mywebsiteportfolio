import fs from 'fs';
import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { resample, prune, dedup, textureCompress } from '@gltf-transform/functions';
import sharp from 'sharp';

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

async function compressMascot() {
  const mascotPath = path.resolve('public/cat/mascot.glb');
  if (!fs.existsSync(mascotPath)) {
    console.log('No mascot.glb found at', mascotPath);
    return;
  }

  const initialSize = fs.statSync(mascotPath).size;
  console.log(`\n=== Compressing mascot.glb (Initial: ${(initialSize / 1024 / 1024).toFixed(2)} MB) ===`);

  const doc = await io.read(mascotPath);

  await doc.transform(
    textureCompress({
      encoder: sharp,
      targetFormat: 'webp',
      resize: [1024, 1024],
      quality: 85,
      effort: 80,
    }),
    dedup(),
    prune()
  );

  const outBuf = await io.writeBinary(doc);
  fs.writeFileSync(mascotPath, Buffer.from(outBuf));

  const finalSize = fs.statSync(mascotPath).size;
  const reduction = ((1 - finalSize / initialSize) * 100).toFixed(1);
  console.log(`✓ mascot.glb compressed: ${(initialSize / 1024 / 1024).toFixed(2)} MB → ${(finalSize / 1024 / 1024).toFixed(2)} MB (-${reduction}%)\n`);
}

async function compressAnimations() {
  const animDir = path.resolve('public/cat/animations');
  if (!fs.existsSync(animDir)) {
    console.log('No animations directory found');
    return;
  }

  const files = fs.readdirSync(animDir).filter(f => f.endsWith('.glb'));
  console.log(`=== Compressing ${files.length} Animation GLB files ===`);

  let totalInitial = 0;
  let totalFinal = 0;
  let processed = 0;

  // Process files with concurrency limit
  const CONCURRENCY = 8;
  const queue = [...files];

  async function worker() {
    while (queue.length > 0) {
      const file = queue.shift();
      if (!file) break;

      const filePath = path.join(animDir, file);
      const initSize = fs.statSync(filePath).size;
      totalInitial += initSize;

      try {
        const doc = await io.read(filePath);
        await doc.transform(
          resample(),
          dedup(),
          prune()
        );
        const outBuf = await io.writeBinary(doc);
        fs.writeFileSync(filePath, Buffer.from(outBuf));
        const finSize = fs.statSync(filePath).size;
        totalFinal += finSize;
      } catch (err) {
        console.error(`Failed on ${file}:`, err.message);
        totalFinal += initSize;
      }

      processed++;
      if (processed % 25 === 0 || processed === files.length) {
        const pct = ((processed / files.length) * 100).toFixed(0);
        console.log(`Progress: ${processed}/${files.length} (${pct}%)`);
      }
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  await Promise.all(workers);

  const reduction = ((1 - totalFinal / totalInitial) * 100).toFixed(1);
  console.log(`\n✓ All animations compressed:`);
  console.log(`  Initial total: ${(totalInitial / 1024 / 1024).toFixed(2)} MB`);
  console.log(`  Final total:   ${(totalFinal / 1024 / 1024).toFixed(2)} MB (-${reduction}%)`);
}

async function main() {
  const startTime = Date.now();
  await compressMascot();
  await compressAnimations();
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n🎉 All 3D models compressed in ${elapsed}s!`);
}

main().catch(console.error);
