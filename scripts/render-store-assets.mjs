/* global document */

import { access, mkdir, mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

import {
  commitStagedFileSet,
  formatError,
  requireExecutableFile,
  withTimeout,
  writeValidatedPng,
} from './store-tooling-utils.mjs';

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
const readinessTimeout = Number.parseInt(
  process.env.TABLOOM_RENDER_TIMEOUT_MS ?? '15000',
  10,
);
const compositions = [
  { name: '01-command-center', width: 1280, height: 800 },
  { name: '02-tabs-and-highlights', width: 1280, height: 800 },
  { name: '03-complete-workflow', width: 1280, height: 800 },
  { name: '04-small-promo-tile-440x280', width: 440, height: 280 },
  { name: '05-marquee-promo-tile-1400x560', width: 1400, height: 560 },
];

function getChromeExecutable() {
  return process.env.TABLOOM_CHROME_PATH ?? chromium.executablePath();
}

async function requireBrowserExecutable(executablePath) {
  await requireExecutableFile(executablePath, {
    configured: Boolean(process.env.TABLOOM_CHROME_PATH),
    invalidOverrideMessage: `TABLOOM_CHROME_PATH must point to a regular executable browser file: ${executablePath}. Fix or unset the override.`,
    missingManagedMessage: `Playwright Chromium is not installed at ${executablePath}. Run "npx playwright install chromium" and retry.`,
  });
}

async function requireInputs() {
  for (const { name } of compositions) {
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

function requireValidTimeout() {
  if (!Number.isFinite(readinessTimeout) || readinessTimeout < 100) {
    throw new Error(
      'TABLOOM_RENDER_TIMEOUT_MS must be an integer of at least 100ms.',
    );
  }
}

async function waitForDocumentAssets(page) {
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
}

async function main() {
  await requireInputs();
  requireValidTimeout();
  await mkdir(assetDirectory, { recursive: true });

  const executablePath = getChromeExecutable();
  await requireBrowserExecutable(executablePath);

  const stagingDirectory = await mkdtemp(
    path.join(assetDirectory, '.render-stage-'),
  );
  let browser;
  try {
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage({ viewport: dimensions });
    const blockedRequests = new Set();
    await page.route('**/*', async (route) => {
      const requestUrl = route.request().url();
      const protocol = new URL(requestUrl).protocol;
      if (
        protocol === 'file:' ||
        protocol === 'data:' ||
        protocol === 'blob:'
      ) {
        await route.continue();
        return;
      }
      blockedRequests.add(requestUrl);
      await route.abort('blockedbyclient');
    });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    for (const { name, width, height } of compositions) {
      blockedRequests.clear();
      await page.setViewportSize({ width, height });
      const inputPath = path.join(compositionDirectory, `${name}.html`);
      await page.goto(pathToFileURL(inputPath).href, {
        waitUntil: 'load',
        timeout: readinessTimeout,
      });
      if (blockedRequests.size > 0) {
        throw new Error(
          `Composition ${name} attempted blocked network request(s): ${[...blockedRequests].join(', ')}`,
        );
      }
      await withTimeout(
        (async () => {
          await waitForDocumentAssets(page);
          await page.waitForTimeout(150);
          await waitForDocumentAssets(page);
        })(),
        readinessTimeout,
        `Composition ${name} font/image readiness`,
      );
      if (blockedRequests.size > 0) {
        throw new Error(
          `Composition ${name} attempted blocked network request(s): ${[...blockedRequests].join(', ')}`,
        );
      }
      const outputPath = path.join(stagingDirectory, `${name}.png`);
      await writeValidatedPng(
        outputPath,
        { width, height, label: name },
        (temporaryPath) => page.screenshot({ path: temporaryPath }),
      );
    }
    await commitStagedFileSet(
      compositions.map(({ name }) => ({
        stagedPath: path.join(stagingDirectory, `${name}.png`),
        finalPath: path.join(assetDirectory, `${name}.png`),
      })),
    );
    console.log(
      `Rendered validated store assets (3 screenshots + 2 promo tiles) in ${assetDirectory}.`,
    );
  } finally {
    await browser?.close().catch(() => undefined);
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`Store asset render failed:\n${formatError(error)}`);
  process.exitCode = 1;
});
