import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_LOCALES } from '../src/i18n/locales.ts';
import { assertCatalogParity, sourceHash } from './i18n-shared.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(ROOT, 'src/i18n/catalogs');
const CHROME_LOCALE_DIR = path.join(ROOT, 'public/_locales');

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

function validateManifestMessages(messages, locale) {
  const required = ['actionTitle', 'extensionDescription', 'extensionName'];
  const optional = ['extensionFullDescription'];
  const keys = Object.keys(messages).sort();
  const allowed = new Set([...required, ...optional]);
  for (const key of keys) {
    if (!allowed.has(key)) {
      throw new Error(
        `${locale}: unexpected manifest message key ${key}; allowed: ${[...allowed].sort().join(', ')}`,
      );
    }
  }
  for (const key of required) {
    if (
      typeof messages[key]?.message !== 'string' ||
      messages[key].message.trim() === ''
    ) {
      throw new Error(`${locale}: empty manifest message ${key}`);
    }
  }
  if (
    messages.extensionFullDescription !== undefined &&
    (typeof messages.extensionFullDescription?.message !== 'string' ||
      messages.extensionFullDescription.message.trim() === '')
  ) {
    throw new Error(`${locale}: empty manifest message extensionFullDescription`);
  }
  if (messages.extensionName.message.length > 45) {
    throw new Error(
      `${locale}: extensionName exceeds Chrome Web Store 45-character limit (${messages.extensionName.message.length})`,
    );
  }
  if (messages.extensionDescription.message.length > 132) {
    throw new Error(
      `${locale}: extensionDescription exceeds Chrome Web Store 132-character limit (${messages.extensionDescription.message.length})`,
    );
  }
}

async function main() {
  if (APP_LOCALES.length !== 55) {
    throw new Error(
      `Expected 55 registered locales, found ${APP_LOCALES.length}.`,
    );
  }
  const languages = new Set(APP_LOCALES.map(({ language }) => language));
  const chromeLocales = new Set(
    APP_LOCALES.map(({ chromeLocale }) => chromeLocale),
  );
  if (languages.size !== 55 || chromeLocales.size !== 55) {
    throw new Error('Locale registry contains duplicate identifiers.');
  }

  const english = await readJson(path.join(CATALOG_DIR, 'en.json'));
  const hash = sourceHash(english);
  const missing = [];
  const errors = [];
  for (const locale of APP_LOCALES) {
    const catalogPath = path.join(CATALOG_DIR, `${locale.language}.json`);
    const messagesPath = path.join(
      CHROME_LOCALE_DIR,
      locale.chromeLocale,
      'messages.json',
    );
    try {
      const catalog = await readJson(catalogPath);
      assertCatalogParity(english, catalog);
      if (locale.language !== 'en' && catalog._meta?.sourceHash !== hash) {
        throw new Error('missing or stale source hash');
      }
    } catch (error) {
      if (error?.code === 'ENOENT') missing.push(`catalog ${locale.language}`);
      else errors.push(`${locale.language} catalog: ${error.message}`);
    }
    try {
      validateManifestMessages(
        await readJson(messagesPath),
        locale.chromeLocale,
      );
    } catch (error) {
      if (error?.code === 'ENOENT')
        missing.push(`_locales/${locale.chromeLocale}`);
      else errors.push(`${locale.chromeLocale} manifest: ${error.message}`);
    }
  }

  const catalogFiles = (await readdir(CATALOG_DIR, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
    .map((entry) => entry.name.replace(/\.json$/, ''));
  const localeDirectories = (
    await readdir(CHROME_LOCALE_DIR, { withFileTypes: true })
  )
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
  for (const name of catalogFiles) {
    if (!languages.has(name)) errors.push(`Unsupported catalog file: ${name}`);
  }
  for (const name of localeDirectories) {
    if (!chromeLocales.has(name))
      errors.push(`Unsupported Chrome locale directory: ${name}`);
  }

  if (missing.length > 0 || errors.length > 0) {
    const details = [
      missing.length > 0
        ? `Missing locale artifacts:\n- ${missing.join('\n- ')}`
        : '',
      errors.length > 0
        ? `Invalid locale artifacts:\n- ${errors.join('\n- ')}`
        : '',
    ].filter(Boolean);
    throw new Error(details.join('\n'));
  }
  console.log(
    'Validated 55 application catalogs and 55 Chrome locale directories.',
  );
}

await main();
