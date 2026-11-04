import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = process.argv.slice(2).map((entry) => path.resolve(entry));
if (targets.length === 0) {
  console.error('Usage: node scripts/optimize-images.mjs <file-or-dir> [...]');
  process.exit(1);
}

/** Recompresses a JPEG in place at web quality without resizing. */
async function optimizeJpeg(input) {
  const output = await sharp(input)
    .jpeg({ quality: 84, mozjpeg: true, chromaSubsampling: '4:2:0' })
    .toBuffer();
  return { output, note: 'jpeg q84 mozjpeg' };
}

/** Recompresses a screenshot-style PNG to a visually lossless palette. */
async function optimizePng(input) {
  const output = await sharp(input)
    .png({
      palette: true,
      quality: 92,
      compressionLevel: 9,
      effort: 10,
    })
    .toBuffer();
  return { output, note: 'png palette q92' };
}

async function collect(target, files) {
  const metadata = await stat(target);
  if (metadata.isDirectory()) {
    for (const entry of await readdir(target, { withFileTypes: true })) {
      await collect(path.join(target, entry.name), files);
    }
    return;
  }
  if (/\.(jpe?g|png)$/i.test(target)) files.push(target);
}

const files = [];
for (const target of targets) await collect(target, files);

let savedBytes = 0;
let skipped = 0;
for (const file of files) {
  const before = (await stat(file)).size;
  const input = await readFile(file);
  const isJpeg = /\.jpe?g$/i.test(file);
  const { output, note } = isJpeg
    ? await optimizeJpeg(input, before)
    : await optimizePng(input);
  // Keep the original unless the recompression wins by at least 2%.
  if (output.length >= before * 0.98) {
    skipped += 1;
    console.log(`skip  ${path.relative(scriptRoot, file)} (${(before / 1024).toFixed(0)} KiB)`);
    continue;
  }
  await writeFile(file, output);
  savedBytes += before - output.length;
  console.log(
    `saved ${path.relative(scriptRoot, file)}: ${(before / 1024).toFixed(0)} -> ${(output.length / 1024).toFixed(0)} KiB (${note})`,
  );
}

console.log(
  `Done. ${files.length - skipped} files optimized, ${skipped} skipped, ${(savedBytes / 1024).toFixed(0)} KiB saved.`,
);
