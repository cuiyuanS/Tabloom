/* global PointerEvent, Text, chrome, document, window */

import { createServer } from 'node:http';
import { access, mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
const distDirectory = path.resolve(
  process.env.TABLOOM_DIST_DIR ?? path.join(rootDirectory, 'dist'),
);
const captureDirectory = path.resolve(
  process.env.TABLOOM_CAPTURE_DIR ??
    path.join(rootDirectory, 'docs/chrome-web-store/captures'),
);
const manifestPath = path.join(distDirectory, 'manifest.json');
const timeout = 20_000;
const captureDimensions = { width: 1440, height: 1000 };
const selectionDimensions = { width: 1280, height: 800 };
const fixtureInstant = '2026-07-18T12:00:00.000Z';
const fixtureTimestamp = Date.parse(fixtureInstant);
const fixtureIds = [
  '00000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000003',
  '00000000-0000-4000-8000-000000000004',
  '00000000-0000-4000-8000-000000000005',
];
const outputs = {
  commandCenter: 'command-center.png',
  clipboardPanel: 'clipboard-panel.png',
  selectionPalette: 'selection-palette.png',
  highlightResult: 'highlight-result.png',
  completeWorkflow: 'complete-workflow.png',
};

const clipboardFixtures = [
  {
    text: 'A focused workspace makes it easier to return to what matters.',
    pageTitle: 'Designing a calmer browser workflow',
    url: 'https://example.com/reading/workflow',
    color: 'yellow',
    note: 'Use in the workspace notes.',
    pinned: true,
  },
  {
    text: 'Group related pages before the next research session.',
    pageTitle: 'Research checklist',
    url: 'https://example.com/reading/checklist',
    color: 'green',
    note: '',
    pinned: false,
  },
];

const tabFixtures = [
  {
    hostname: 'design.test',
    pathname: '/systems',
    title: 'Design systems field notes',
  },
  {
    hostname: 'design.test',
    pathname: '/patterns',
    title: 'Interface pattern library',
  },
  {
    hostname: 'development.test',
    pathname: '/release',
    title: 'Release engineering checklist',
  },
  {
    hostname: 'development.test',
    pathname: '/testing',
    title: 'Frontend testing handbook',
  },
  {
    hostname: 'docs.test',
    pathname: '/reference',
    title: 'Browser API reference',
  },
  {
    hostname: 'research.test',
    pathname: '/sources',
    title: 'Research source index',
  },
  {
    hostname: 'design.test',
    pathname: '/systems',
    title: 'Design systems field notes',
  },
];

function getChromeExecutable() {
  const configured = process.env.TABLOOM_CHROME_PATH;
  if (configured && isBrandedStableChrome(configured)) {
    throw new Error(
      `TABLOOM_CHROME_PATH points to branded stable Google Chrome (${configured}), which does not support Playwright's unpacked-extension flags. Use Playwright Chromium via "npx playwright install chromium" or point TABLOOM_CHROME_PATH to Chrome for Testing/Chromium.`,
    );
  }
  return configured ?? chromium.executablePath();
}

function isBrandedStableChrome(executablePath) {
  const normalized = executablePath.replaceAll('\\', '/').toLowerCase();
  if (
    normalized.includes('google chrome for testing') ||
    normalized.includes('/chromium')
  ) {
    return false;
  }
  return (
    normalized.includes('/google chrome.app/') ||
    normalized.endsWith('/google-chrome') ||
    normalized.endsWith('/google-chrome-stable') ||
    (normalized.includes('/google/chrome/application/') &&
      normalized.endsWith('/chrome.exe'))
  );
}

async function requireBrowserExecutable(executablePath) {
  await requireExecutableFile(executablePath, {
    configured: Boolean(process.env.TABLOOM_CHROME_PATH),
    invalidOverrideMessage: `TABLOOM_CHROME_PATH must point to a regular executable Chrome for Testing/Chromium file: ${executablePath}. Fix or unset the override.`,
    missingManagedMessage: `Playwright Chromium is not installed at ${executablePath}. Run "npx playwright install chromium" and retry.`,
  });
}

async function requireProductionBuild() {
  try {
    await access(manifestPath);
  } catch {
    throw new Error(
      `Missing production extension build at ${manifestPath}. Run "npm run build" first or set TABLOOM_DIST_DIR.`,
    );
  }

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch (error) {
    throw new Error(`Unable to parse production manifest at ${manifestPath}.`, {
      cause: error,
    });
  }
  if (manifest.manifest_version !== 3 || !manifest.background?.service_worker) {
    throw new Error(
      `Production manifest at ${manifestPath} is not a Manifest V3 extension with a service worker.`,
    );
  }
}

async function startFixtureServer() {
  const server = createServer((request, response) => {
    const pathname = new URL(request.url ?? '/', 'http://fixture.local')
      .pathname;
    const fixture = tabFixtures.find(
      (candidate) => candidate.pathname === pathname,
    );
    const title = fixture?.title ?? 'A calmer browser workflow';
    const target =
      pathname === '/article'
        ? '<p id="selection-target">A focused workspace makes it easier to return to what matters. Group related pages before the next research session.</p>'
        : `<p>Public sample material for ${title.toLowerCase()}.</p>`;
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    response.end(`<!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>${title}</title>
          <style>
            * { box-sizing: border-box; }
            body { margin: 0; color: #17201d; background: #f3f6f4; font-family: Arial, sans-serif; }
            main { width: min(860px, calc(100% - 64px)); margin: 72px auto; padding: 48px; border-left: 5px solid #087f70; background: #fff; }
            small { color: #087f70; font-weight: 700; text-transform: uppercase; }
            h1 { max-width: 680px; margin: 16px 0 22px; font-size: 44px; line-height: 1.08; }
            p { max-width: 690px; color: #45504c; font-size: 22px; line-height: 1.7; }
          </style>
        </head>
        <body><main><small>Tabloom reading fixture</small><h1>${title}</h1>${target}</main></body>
      </html>`);
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error('The local fixture server did not expose a TCP port.');
  }
  return { server, port: address.port };
}

function installDeterministicEnvironment({ timestamp, ids }) {
  const NativeDate = globalThis.Date;
  class FixtureDate extends NativeDate {
    constructor(...args) {
      super(...(args.length === 0 ? [timestamp] : args));
    }

    static now() {
      return timestamp;
    }
  }
  globalThis.Date = FixtureDate;

  let idIndex = 0;
  Object.defineProperty(globalThis.crypto, 'randomUUID', {
    configurable: true,
    value: () => {
      const id = ids[idIndex];
      if (!id) throw new Error('The deterministic fixture ID pool is empty.');
      idIndex += 1;
      return id;
    },
  });
}

async function installCaptureEnvironment(context, worker) {
  const fixtureEnvironment = {
    timestamp: fixtureTimestamp,
    ids: fixtureIds,
  };
  await context.addInitScript(
    installDeterministicEnvironment,
    fixtureEnvironment,
  );
  await worker.evaluate(installDeterministicEnvironment, fixtureEnvironment);
}

async function closeServer(server) {
  if (!server?.listening) return;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

async function waitForServiceWorker(context) {
  const existing = context.serviceWorkers()[0];
  const worker =
    existing ??
    (await context
      .waitForEvent('serviceworker', { timeout })
      .catch(() => null));
  if (!worker) {
    throw new Error(
      `Tabloom did not load from ${distDirectory}; no extension service worker appeared. Check Chrome extension-loading support.`,
    );
  }
  const workerUrl = new URL(worker.url());
  if (workerUrl.protocol !== 'chrome-extension:' || !workerUrl.hostname) {
    throw new Error(
      `Unable to resolve the Tabloom extension ID from service worker URL ${worker.url()}.`,
    );
  }
  return { extensionId: workerUrl.hostname, worker };
}

async function sendExtensionRequest(page, request) {
  const response = await page.evaluate(
    (message) => chrome.runtime.sendMessage(message),
    request,
  );
  if (!response?.ok) {
    throw new Error(
      `Extension request ${request.type} failed: ${response?.error ?? 'no response'}`,
    );
  }
  return response.data;
}

async function seedExtension(page) {
  await page.evaluate(async () => {
    await chrome.storage.sync.set({ 'smartTabGroups.uiLanguage': 'en' });
    await chrome.storage.local.set({ tabloomOnboarding: 'done' });
  });
  const settings = await sendExtensionRequest(page, {
    type: 'UPDATE_SETTINGS',
    settings: {
      themeMode: 'light',
      accentTheme: 'teal',
      clipboardEnabled: true,
      quickLinks: [
        { id: 'design', title: 'Design', url: 'https://example.com/design' },
        { id: 'docs', title: 'Docs', url: 'https://example.com/docs' },
        {
          id: 'research',
          title: 'Research',
          url: 'https://example.com/research',
        },
      ],
    },
  });
  if (!settings?.clipboardEnabled) {
    throw new Error(
      'The extension service worker did not enable the selection clipboard.',
    );
  }

  const createdClipboardRecords = [];
  for (const fixture of clipboardFixtures) {
    const record = await sendExtensionRequest(page, {
      type: 'ADD_CLIPBOARD_RECORD',
      record: {
        text: fixture.text,
        pageTitle: fixture.pageTitle,
        url: fixture.url,
        color: fixture.color,
      },
    });
    createdClipboardRecords.push(record);
    if (fixture.note) {
      await sendExtensionRequest(page, {
        type: 'UPDATE_CLIPBOARD_NOTE',
        id: record.id,
        note: fixture.note,
      });
    }
    if (fixture.pinned) {
      await sendExtensionRequest(page, {
        type: 'TOGGLE_CLIPBOARD_PIN',
        id: record.id,
      });
    }
  }

  let savedTabs = [];
  for (const item of [
    [
      'A practical tab cleanup checklist',
      'https://example.com/reading/tab-cleanup',
    ],
    [
      'Notes on focused research sessions',
      'https://example.com/reading/research',
    ],
  ]) {
    savedTabs = await sendExtensionRequest(page, {
      type: 'ADD_SAVED_TAB',
      title: item[0],
      url: item[1],
    });
  }

  const state = await page.evaluate(async () => {
    const sync = await chrome.storage.sync.get([
      'smartTabGroups.uiLanguage',
      'settings',
    ]);
    return {
      language: sync['smartTabGroups.uiLanguage'],
      clipboardEnabled: sync.settings?.clipboardEnabled,
    };
  });
  if (state.language !== 'en' || state.clipboardEnabled !== true) {
    throw new Error(
      `English capture settings could not be established (language=${String(state.language)}, clipboardEnabled=${String(state.clipboardEnabled)}).`,
    );
  }
  const expectedSavedIds = fixtureIds.slice(2, 4);
  if (
    createdClipboardRecords.some(
      (record, index) =>
        record.id !== fixtureIds[index] ||
        record.createdAt !== fixtureTimestamp,
    ) ||
    expectedSavedIds.some(
      (id) =>
        !savedTabs.some(
          (tab) => tab.id === id && tab.savedAt === fixtureInstant,
        ),
    )
  ) {
    throw new Error(
      'Production fixture APIs did not preserve the deterministic capture IDs and timestamps.',
    );
  }
}

async function requireDeterministicHighlight(page) {
  const records = await sendExtensionRequest(page, {
    type: 'GET_CLIPBOARD_HISTORY',
  });
  const highlight = records.find(({ id }) => id === fixtureIds[4]);
  if (
    !highlight ||
    highlight.createdAt !== fixtureTimestamp ||
    !highlight.highlightAnchor
  ) {
    throw new Error(
      'The highlighted fixture did not preserve its deterministic ID, timestamp, and anchor.',
    );
  }
}

async function waitForStableUi(page) {
  await page.mouse.move(1, 1);
  await withTimeout(
    page.evaluate(() => document.fonts.ready),
    timeout,
    'Capture font readiness',
  );
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.waitForTimeout(300);
}

async function waitForNewTabUi(page) {
  await page.locator('.command-center').waitFor({ state: 'visible', timeout });
  await page
    .locator('.domain-card')
    .first()
    .waitFor({ state: 'visible', timeout });
  await page
    .locator('.newtab-clipboard-record')
    .first()
    .waitFor({ state: 'visible', timeout });
  await page
    .locator('.saved-row')
    .first()
    .waitFor({ state: 'visible', timeout });
  await page.waitForFunction(
    () => document.documentElement.lang === 'en',
    null,
    {
      timeout,
    },
  );
  await waitForStableUi(page);
}

async function openNewTabCapture(context, extensionId) {
  const page = await context.newPage();
  await page.setViewportSize(captureDimensions);
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto(`chrome-extension://${extensionId}/newtab.html`, {
    waitUntil: 'domcontentloaded',
  });
  await waitForNewTabUi(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await waitForNewTabUi(page);
  return page;
}

async function captureSelectionPalette(context, fixtureUrl, outputDirectory) {
  const page = await context.newPage();
  await page.setViewportSize(selectionDimensions);
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto(fixtureUrl, { waitUntil: 'networkidle' });
  const target = page.locator('#selection-target');
  await target.waitFor({ state: 'visible', timeout });
  await page.waitForTimeout(500);
  await page.waitForFunction(
    () => document.querySelector('#tabloom-selection-clipboard') === null,
  );
  const selectionRect = await target.evaluate((element) => {
    const text = element.firstChild;
    if (!(text instanceof Text))
      throw new Error('Fixture selection text is unavailable.');
    const exact =
      'A focused workspace makes it easier to return to what matters.';
    const end = text.data.indexOf(exact) + exact.length;
    const range = document.createRange();
    range.setStart(text, 0);
    range.setEnd(text, end);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    const rect = range.getBoundingClientRect();
    element.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        button: 0,
        pointerType: 'mouse',
      }),
    );
    return {
      left: rect.left,
      right: rect.right,
      top: rect.top,
      bottom: rect.bottom,
    };
  });
  const paletteHost = page.locator(
    '#tabloom-selection-clipboard[data-tabloom-owner="tabloom-selection-clipboard-v1"]',
  );
  await paletteHost.waitFor({ state: 'attached', timeout });
  await page.waitForFunction(() => {
    const host = document.querySelector('#tabloom-selection-clipboard');
    return host?.getAttribute('data-tabloom-language') === 'en';
  });
  await waitForStableUi(page);
  await writeValidatedPng(
    path.join(outputDirectory, outputs.selectionPalette),
    { ...selectionDimensions, label: outputs.selectionPalette },
    (temporaryPath) => page.screenshot({ path: temporaryPath }),
  );

  const paletteLeft = Math.min(
    Math.max((selectionRect.left + selectionRect.right) / 2 - 143, 12),
    1280 - 286 - 12,
  );
  const below = selectionRect.bottom + 10;
  const paletteTop =
    below + 78 <= 800 - 12 ? below : selectionRect.top - 78 - 10;
  await page.mouse.click(paletteLeft + 26, paletteTop + 46);
  await page
    .locator(
      '[data-tabloom-highlight][data-tabloom-owner="tabloom-selection-clipboard-v1"]',
    )
    .first()
    .waitFor({ state: 'visible', timeout });
  await writeValidatedPng(
    path.join(outputDirectory, outputs.highlightResult),
    { ...selectionDimensions, label: outputs.highlightResult },
    (temporaryPath) => page.screenshot({ path: temporaryPath }),
  );
  return page;
}

async function main() {
  await requireProductionBuild();
  await mkdir(captureDirectory, { recursive: true });

  const executablePath = getChromeExecutable();
  await requireBrowserExecutable(executablePath);

  const stagingDirectory = await mkdtemp(
    path.join(captureDirectory, '.capture-stage-'),
  );
  let profileDirectory;
  let context;
  let fixtureServer;
  try {
    profileDirectory = await mkdtemp(path.join(tmpdir(), 'tabloom-store-'));
    const fixture = await startFixtureServer();
    fixtureServer = fixture.server;
    context = await chromium.launchPersistentContext(profileDirectory, {
      executablePath,
      headless: process.env.TABLOOM_CAPTURE_HEADLESS === '1',
      viewport: captureDimensions,
      ignoreDefaultArgs: ['--disable-extensions'],
      args: [
        `--disable-extensions-except=${distDirectory}`,
        `--load-extension=${distDirectory}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--no-proxy-server',
        '--host-resolver-rules=MAP *.test 127.0.0.1,EXCLUDE localhost',
      ],
    });

    const { extensionId, worker } = await waitForServiceWorker(context);
    await installCaptureEnvironment(context, worker);
    console.log(
      `Loaded Tabloom extension ${extensionId} with Playwright browser ${executablePath}.`,
    );
    const seedPage = await context.newPage();
    await seedPage.goto(`chrome-extension://${extensionId}/newtab.html`, {
      waitUntil: 'domcontentloaded',
    });
    await seedExtension(seedPage);
    await seedPage.close();

    for (const { hostname, pathname, title } of tabFixtures) {
      const page = await context.newPage();
      await page.goto(`http://${hostname}:${fixture.port}${pathname}`, {
        waitUntil: 'domcontentloaded',
      });
      await page.waitForFunction(
        (expectedTitle) => document.title === expectedTitle,
        title,
      );
    }

    const commandCenter = await openNewTabCapture(context, extensionId);
    await writeValidatedPng(
      path.join(stagingDirectory, outputs.commandCenter),
      { ...captureDimensions, label: outputs.commandCenter },
      (temporaryPath) => commandCenter.screenshot({ path: temporaryPath }),
    );
    const clipboardPanel = commandCenter.locator('.newtab-clipboard-panel');
    await clipboardPanel.scrollIntoViewIfNeeded();
    const clipboardBox = await clipboardPanel.boundingBox();
    if (!clipboardBox) {
      throw new Error('Unable to measure the visible new-tab clipboard panel.');
    }
    if (
      clipboardBox.x < 0 ||
      clipboardBox.y < 0 ||
      clipboardBox.x + clipboardBox.width > captureDimensions.width ||
      clipboardBox.y + clipboardBox.height > captureDimensions.height
    ) {
      throw new Error(
        `Clipboard panel bounds exceed the ${captureDimensions.width}x${captureDimensions.height} capture viewport.`,
      );
    }
    const clipboardClip = {
      x: Math.floor(clipboardBox.x),
      y: Math.floor(clipboardBox.y),
      width:
        Math.ceil(clipboardBox.x + clipboardBox.width) -
        Math.floor(clipboardBox.x),
      height:
        Math.ceil(clipboardBox.y + clipboardBox.height) -
        Math.floor(clipboardBox.y),
    };
    await writeValidatedPng(
      path.join(stagingDirectory, outputs.clipboardPanel),
      {
        width: clipboardClip.width,
        height: clipboardClip.height,
        label: outputs.clipboardPanel,
      },
      (temporaryPath) =>
        commandCenter.screenshot({ path: temporaryPath, clip: clipboardClip }),
    );

    const articleUrl = `http://research.test:${fixture.port}/article`;
    await captureSelectionPalette(context, articleUrl, stagingDirectory);
    await requireDeterministicHighlight(commandCenter);

    await commandCenter.reload({ waitUntil: 'domcontentloaded' });
    await commandCenter
      .locator('.newtab-clipboard-record')
      .first()
      .waitFor({ state: 'visible', timeout });
    await commandCenter.waitForFunction(
      () => document.querySelectorAll('.newtab-clipboard-record').length >= 3,
      null,
      { timeout },
    );
    await waitForStableUi(commandCenter);
    await writeValidatedPng(
      path.join(stagingDirectory, outputs.completeWorkflow),
      { ...captureDimensions, label: outputs.completeWorkflow },
      (temporaryPath) => commandCenter.screenshot({ path: temporaryPath }),
    );

    await commitStagedFileSet(
      Object.values(outputs).map((filename) => ({
        stagedPath: path.join(stagingDirectory, filename),
        finalPath: path.join(captureDirectory, filename),
      })),
    );
    console.log(`Captured real Tabloom surfaces in ${captureDirectory}.`);
  } finally {
    await context?.close().catch(() => undefined);
    await closeServer(fixtureServer).catch(() => undefined);
    if (profileDirectory) {
      await rm(profileDirectory, { recursive: true, force: true });
    }
    await rm(stagingDirectory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`Store screenshot capture failed:\n${formatError(error)}`);
  process.exitCode = 1;
});
