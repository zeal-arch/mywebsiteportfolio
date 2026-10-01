// Compress the mascot model and its animation clips in place.
//
//   node scripts/compress-models.mjs          model + the clips the mascot code can request
//   node scripts/compress-models.mjs --all    model + every clip in public/cat/animations
//
// Geometry and keyframes are stored with EXT_meshopt_compression (+ KHR_mesh_quantization), which
// the browser decodes with the Meshopt decoder: drei's useGLTF enables it by default, and
// useCatAnimationLoader sets it on its GLTFLoader. Safe to re-run: already-compressed files are
// decoded and written again.

import fs from 'fs';
import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { resample, prune, dedup, textureCompress, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

const ALL = process.argv.includes('--all');
const mb = (bytes) => (bytes / 1024 / 1024).toFixed(2);

async function compressMascot() {
  const mascotPath = path.resolve('public/cat/mascot.glb');
  if (!fs.existsSync(mascotPath)) {
    console.log('No mascot.glb found at', mascotPath);
    return;
  }

  const initialSize = fs.statSync(mascotPath).size;
  console.log(`\n=== Compressing mascot.glb (Initial: ${mb(initialSize)} MB) ===`);

  const doc = await io.read(mascotPath);

  // Textures are re-encoded only when needed. WebP is lossy: re-encoding textures that are
  // already WebP at <= 1024 px on every run would lose a little quality each time.
  const needsTextureWork = doc.getRoot().listTextures().some((t) => {
    const [w, h] = t.getSize() ?? [0, 0];
    return t.getMimeType() !== 'image/webp' || w > 1024 || h > 1024;
  });

  await doc.transform(
    ...(needsTextureWork
      ? [textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 85, effort: 80 })]
      : []),
    dedup(),
    prune(),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );

  const outBuf = await io.writeBinary(doc);
  fs.writeFileSync(mascotPath, Buffer.from(outBuf));

  const finalSize = fs.statSync(mascotPath).size;
  const reduction = ((1 - finalSize / initialSize) * 100).toFixed(1);
  console.log(`✓ mascot.glb compressed: ${mb(initialSize)} MB → ${mb(finalSize)} MB (-${reduction}%)\n`);
}

/** Clip names that appear as string literals in the mascot code and exist as files. */
function referencedClips(animDir) {
  const srcDir = path.resolve('src/components/mascot');
  const source = fs.readdirSync(srcDir).map((f) => fs.readFileSync(path.join(srcDir, f), 'utf8')).join('\n');
  const names = new Set([...source.matchAll(/["'`]([A-Za-z0-9_-]+)["'`]/g)].map((m) => m[1]));
  // WalkingCat builds these four from a template: `CAT_LookAt${Dir}`
  ['Up', 'Down', 'Left', 'Right'].forEach((d) => names.add(`CAT_LookAt${d}`));
  return [...names].filter((n) => fs.existsSync(path.join(animDir, `${n}.glb`))).map((n) => `${n}.glb`);
}

async function compressAnimations() {
  const animDir = path.resolve('public/cat/animations');
  if (!fs.existsSync(animDir)) {
    console.log('No animations directory found');
    return;
  }

  const files = ALL ? fs.readdirSync(animDir).filter((f) => f.endsWith('.glb')) : referencedClips(animDir);
  console.log(`=== Compressing ${files.length} animation GLB files (${ALL ? 'all' : 'referenced by the mascot code'}) ===`);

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
          prune(),
          meshopt({ encoder: MeshoptEncoder, level: 'high' }),
        );
        const outBuf = await io.writeBinary(doc);
        fs.writeFileSync(filePath, Buffer.from(outBuf));
        totalFinal += fs.statSync(filePath).size;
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
  console.log(`\n✓ Animations compressed:`);
  console.log(`  Initial total: ${mb(totalInitial)} MB`);
  console.log(`  Final total:   ${mb(totalFinal)} MB (-${reduction}%)`);
}

async function main() {
  const startTime = Date.now();
  await compressMascot();
  await compressAnimations();
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n🎉 3D models compressed in ${elapsed}s!`);
}

main().catch(console.error);
