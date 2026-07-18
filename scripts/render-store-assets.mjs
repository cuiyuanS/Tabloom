/* global document */

import { access, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

import { chromium } from 'playwright-core';
import sharp from 'sharp';

const rootDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const compositionDirectory = path.resolve(
  process.env.TABLOOM_COMPOSITION_DIR ??
    path.join(rootDirectory, 'docs/chrome-web-store/compositions'),
);
const assetDirectory = path.resolve(
  process.env.TABLOOM_ASSET_DIR ??
    path.join(rootDirectory, 'docs/chrome-web-store/assets'),
);
const dimensions = { width: 1280, height: 800 };
const compositions = [
  '01-command-center',
  '02-tabs-and-highlights',
  '03-complete-workflow',
];

function getChromeExecutable() {
  const configured =
    process.env.TABLOOM_CHROME_PATH ??
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  if (configured) return configured;
  if (process.platform === 'darwin') {
    return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  }
  if (process.platform === 'win32') {
    return 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  }
  return '/usr/bin/google-chrome';
}

async function requireInputs() {
  for (const name of compositions) {
    const inputPath = path.join(compositionDirectory, `${name}.html`);
    try {
      await access(inputPath);
    } catch {
      throw new Error(
        `Missing store composition ${inputPath}. Create the Task 3 HTML compositions before rendering.`,
      );
    }
  }
}

async function assertRenderedAsset(outputPath) {
  const image = sharp(outputPath);
  const metadata = await image.metadata();
  if (
    metadata.width !== dimensions.width ||
    metadata.height !== dimensions.height
  ) {
    throw new Error(`${outputPath} must be 1280x800`);
  }

  const { data, info } = await image
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const corner = [data[0], data[1], data[2]];
  let informativePixels = 0;
  for (let index = 0; index < data.length; index += info.channels) {
    const delta =
      Math.abs(data[index] - corner[0]) +
      Math.abs(data[index + 1] - corner[1]) +
      Math.abs(data[index + 2] - corner[2]);
    if (delta > 24) informativePixels += 1;
  }
  const informativeRatio = informativePixels / (info.width * info.height);
  if (informativeRatio < 0.0025) {
    throw new Error(
      `${outputPath} appears blank or near-empty (${(informativeRatio * 100).toFixed(3)}% informative pixels).`,
    );
  }
}

async function main() {
  await requireInputs();
  await mkdir(assetDirectory, { recursive: true });

  const executablePath = getChromeExecutable();
  try {
    await access(executablePath);
  } catch {
    throw new Error(
      `Chrome executable was not found at ${executablePath}. Set TABLOOM_CHROME_PATH to a Chromium or Chrome executable.`,
    );
  }

  const stagingDirectory = await mkdtemp(
    path.join(tmpdir(), 'tabloom-assets-'),
  );
  let browser;
  try {
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage({ viewport: dimensions });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    for (const name of compositions) {
      const inputPath = path.join(compositionDirectory, `${name}.html`);
      await readFile(inputPath, 'utf8');
      await page.goto(pathToFileURL(inputPath).href, { waitUntil: 'load' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        const images = [...document.images];
        await Promise.all(
          images.map(async (image) => {
            if (!image.complete) {
              await new Promise((resolve, reject) => {
                image.addEventListener('load', resolve, { once: true });
                image.addEventListener('error', reject, { once: true });
              });
            }
            await image.decode();
            if (image.naturalWidth === 0 || image.naturalHeight === 0) {
              throw new Error(
                `Referenced image failed to decode: ${image.currentSrc || image.src}`,
              );
            }
          }),
        );
      });
      await page.waitForTimeout(150);
      const stagedPath = path.join(stagingDirectory, `${name}.png`);
      await page.screenshot({ path: stagedPath });
      await assertRenderedAsset(stagedPath);
      await sharp(stagedPath).toFile(path.join(assetDirectory, `${name}.png`));
    }
    console.log(
      `Rendered validated 1280x800 store assets in ${assetDirectory}.`,
    );
  } finally {
    await browser?.close().catch(() => undefined);
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`Store asset render failed: ${error.message}`);
  process.exitCode = 1;
});
