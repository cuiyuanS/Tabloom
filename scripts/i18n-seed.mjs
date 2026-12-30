import { access, mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_LOCALES } from '../src/i18n/locales.ts';
import { sourceHash } from './i18n-shared.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(ROOT, 'src/i18n/catalogs');
const CHROME_LOCALE_DIR = path.join(ROOT, 'public/_locales');

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw error;
  }
}

const EXTENSION_NAME = 'Tabloom';
const EXTENSION_DESCRIPTION =
  'Organize tabs by domain, manage every Chrome window, and capture selected text from a multilingual new-tab dashboard.';

async function main() {
  const english = JSON.parse(
    await readFile(path.join(CATALOG_DIR, 'en.json'), 'utf8'),
  );
  const hash = sourceHash(english);

  let seededCatalogs = 0;
  let createdLocales = 0;

  for (const locale of APP_LOCALES) {
    const catalogPath = path.join(CATALOG_DIR, `${locale.language}.json`);
    if (!(await exists(catalogPath))) {
      const seeded = { ...english, _meta: { sourceHash: hash } };
      await writeFile(catalogPath, `${JSON.stringify(seeded, null, 2)}\n`, 'utf8');
      seededCatalogs += 1;
    }

    const messagesPath = path.join(
      CHROME_LOCALE_DIR,
      locale.chromeLocale,
      'messages.json',
    );
    if (!(await exists(messagesPath))) {
      await mkdir(path.dirname(messagesPath), { recursive: true });
      const messages = {
        extensionName: { message: EXTENSION_NAME },
        extensionDescription: { message: EXTENSION_DESCRIPTION },
        actionTitle: { message: EXTENSION_NAME },
      };
      await writeFile(
        messagesPath,
        `${JSON.stringify(messages, null, 2)}\n`,
        'utf8',
      );
      createdLocales += 1;
    }
  }

  console.log(
    `Seeded ${seededCatalogs} English catalogs and created ${createdLocales} Chrome locale directories.`,
  );
}

await main();
