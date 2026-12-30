import { access, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const outputDirectory = fileURLToPath(
  new URL('../public/icons/', import.meta.url),
);
const sizes = [16, 32, 48, 128];

const source = `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="surface" x1="16" y1="8" x2="112" y2="120" gradientUnits="userSpaceOnUse">
      <stop stop-color="#2563EB"/>
      <stop offset="1" stop-color="#0891B2"/>
    </linearGradient>
  </defs>
  <rect x="8" y="8" width="112" height="112" rx="26" fill="url(#surface)"/>
  <rect x="28" y="30" width="72" height="20" rx="8" fill="white" fill-opacity=".98"/>
  <rect x="28" y="57" width="58" height="18" rx="7" fill="white" fill-opacity=".82"/>
  <rect x="28" y="82" width="44" height="16" rx="7" fill="white" fill-opacity=".66"/>
  <circle cx="91" cy="91" r="10" fill="#FDE047"/>
</svg>`;

async function fileExists(target) {
  try {
    await access(target);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generate deterministic PNG extension icons from a single vector source.
 * Existing committed icons are kept so routine builds do not dirty the tree;
 * pass `--force` after changing the source artwork.
 */
async function generateIcons() {
  await mkdir(outputDirectory, { recursive: true });
  const force = process.argv.includes('--force');

  await Promise.all(
    sizes.map(async (size) => {
      const target = `${outputDirectory}/icon-${size}.png`;
      if (!force && (await fileExists(target))) return;
      await sharp(Buffer.from(source))
        .resize(size, size)
        .png()
        .toFile(target);
    }),
  );
}

await generateIcons();
