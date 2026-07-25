import {
  mkdir,
  readFile,
  rename,
  stat,
  unlink,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_LOCALES } from '../src/i18n/locales.ts';
import {
  assertCatalogParity,
  flattenCatalog,
  maskProtectedTokens,
  restoreProtectedTokens,
  sourceHash,
  unflattenCatalog,
} from './i18n-shared.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(ROOT, 'src/i18n/catalogs');
const OVERRIDE_DIR = path.join(CATALOG_DIR, 'overrides');
const MANIFEST_PATH = path.join(ROOT, 'src/i18n/generated/catalogManifest.ts');
const CHROME_LOCALE_DIR = path.join(ROOT, 'public/_locales');
const CACHE_DIR = path.join(ROOT, '.i18n-cache');
const TRANSLATE_ENDPOINT =
  'https://translate.googleapis.com/translate_a/single';
const MAX_BATCH_LENGTH = 3500;
const RETRY_DELAYS = [500, 1000, 2000];

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await readFile(filePath, 'utf8'));
  } catch (error) {
    if (error?.code === 'ENOENT') return fallback;
    throw error;
  }
}

async function exists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') return false;
    throw error;
  }
}

async function atomicWriteJson(filePath, value) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const temporary = `${filePath}.tmp-${process.pid}`;
  try {
    await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
    await rename(temporary, filePath);
  } finally {
    await unlink(temporary).catch((error) => {
      if (error?.code !== 'ENOENT') throw error;
    });
  }
}

function googleTarget(language) {
  if (language === 'fil') return 'tl';
  return language;
}

function isEnglishVariant(language) {
  return language === 'en' || language.startsWith('en-');
}

function createBatches(entries) {
  const batches = [];
  let current = [];
  for (const entry of entries) {
    const candidate = [...current, entry];
    const payload = createBatchPayload(candidate).payload;
    if (
      current.length === 0 &&
      encodeURIComponent(payload).length > MAX_BATCH_LENGTH
    ) {
      throw new Error(`Translation entry exceeds batch limit: ${entry.key}`);
    }
    if (
      current.length > 0 &&
      encodeURIComponent(payload).length > MAX_BATCH_LENGTH
    ) {
      batches.push(current);
      current = [entry];
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

function createBatchPayload(entries) {
  const masked = entries.map((entry, index) => {
    const protectedValue = maskProtectedTokens(entry.source);
    return {
      ...entry,
      ...protectedValue,
      segmentMarker: `__TABLOOM_SEGMENT_${index}__`,
    };
  });
  return {
    masked,
    payload: masked
      .map((entry) => `${entry.segmentMarker}\n${entry.text}`)
      .join('\n'),
  };
}

async function fetchTranslation(payload, target) {
  const url = new URL(TRANSLATE_ENDPOINT);
  url.search = new URLSearchParams({
    client: 'gtx',
    sl: 'en',
    tl: target,
    dt: 't',
    q: payload,
  }).toString();

  let lastError;
  for (let attempt = 0; attempt <= RETRY_DELAYS.length; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;
        if (!retryable) {
          throw Object.assign(
            new Error(
              `Translation request failed with HTTP ${response.status}.`,
            ),
            { nonRetryable: true },
          );
        }
        throw Object.assign(
          new Error(`Transient translation failure: HTTP ${response.status}.`),
          { retryable: true },
        );
      }
      const body = await response.json();
      if (!Array.isArray(body?.[0]))
        throw new Error('Unexpected translation response.');
      return body[0].map((segment) => segment[0] ?? '').join('');
    } catch (error) {
      lastError = error;
      if (error?.nonRetryable === true || attempt === RETRY_DELAYS.length) {
        break;
      }
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAYS[attempt]),
      );
    }
  }
  throw lastError;
}

function parseBatchTranslation(translated, masked) {
  return masked.map((entry, index) => {
    const start = translated.indexOf(entry.segmentMarker);
    const nextMarker = masked[index + 1]?.segmentMarker;
    const end = nextMarker
      ? translated.indexOf(nextMarker, start + entry.segmentMarker.length)
      : translated.length;
    if (start < 0 || end < 0) {
      throw new Error(`Missing translation segment marker for ${entry.key}.`);
    }
    const value = translated
      .slice(start + entry.segmentMarker.length, end)
      .replace(/^\s+|\s+$/g, '');
    return [entry.key, restoreProtectedTokens(value, entry.tokens)];
  });
}

async function translateEntries(entries, target, checkpoint) {
  const completed = { ...checkpoint.entries };
  for (const batch of createBatches(entries)) {
    const { masked, payload } = createBatchPayload(batch);
    const translated = await fetchTranslation(payload, target);
    Object.assign(
      completed,
      Object.fromEntries(parseBatchTranslation(translated, masked)),
    );
    checkpoint.entries = completed;
    await atomicWriteJson(checkpoint.path, {
      sourceHash: checkpoint.sourceHash,
      sources: checkpoint.sources,
      entries: completed,
    });
  }
  return completed;
}

function mergeFlatCatalog(base, override) {
  return { ...base, ...override };
}

async function translateCatalog(locale, english, hash) {
  const catalogPath = path.join(CATALOG_DIR, `${locale.language}.json`);
  const overridePath = path.join(OVERRIDE_DIR, `${locale.language}.json`);
  const existing = await readJson(catalogPath, null);
  if (existing?._meta?.sourceHash === hash) {
    assertCatalogParity(english, existing);
    return existing;
  }

  const sourceFlat = flattenCatalog(english);
  const overrides = flattenCatalog(await readJson(overridePath, {}));
  const cachePath = path.join(CACHE_DIR, `${locale.language}.json`);
  const cache = await readJson(cachePath, {
    sourceHash: hash,
    entries: {},
    sources: {},
  });
  if (cache.sourceHash !== hash) {
    for (const key of Object.keys(cache.entries)) {
      if (cache.sources?.[key] !== sourceFlat[key]) delete cache.entries[key];
    }
    cache.sourceHash = hash;
  }
  cache.sources = sourceFlat;
  cache.path = cachePath;

  const legacyReviewed =
    locale.language === 'zh-CN' && existing && existing._meta === undefined
      ? flattenCatalog(existing)
      : {};
  const completed = mergeFlatCatalog(cache.entries, legacyReviewed);
  const pending = [];
  for (const [key, source] of Object.entries(sourceFlat)) {
    if (Object.hasOwn(overrides, key)) {
      completed[key] = overrides[key];
    } else if (isEnglishVariant(locale.language)) {
      completed[key] = source;
    } else if (!Object.hasOwn(completed, key)) {
      pending.push({ key, source });
    }
  }

  const translated = await translateEntries(
    pending,
    googleTarget(locale.language),
    cache,
  );
  const catalog = {
    _meta: { sourceHash: hash },
    ...unflattenCatalog({ ...translated, ...completed, ...overrides }),
  };
  assertCatalogParity(english, catalog);
  return catalog;
}

function manifestSource(messages) {
  return Object.fromEntries(
    Object.entries(messages).map(([key, value]) => [key, value.message]),
  );
}

function validateManifestMessages(messages) {
  const expected = ['actionTitle', 'extensionDescription', 'extensionName'];
  const keys = Object.keys(messages).sort();
  if (keys.join('\0') !== expected.join('\0')) {
    throw new Error(`Invalid manifest message keys: ${keys.join(', ')}`);
  }
  for (const key of expected) {
    if (
      typeof messages[key]?.message !== 'string' ||
      messages[key].message.trim() === ''
    ) {
      throw new Error(`Invalid manifest message: ${key}`);
    }
  }
}

async function translateManifest(locale, englishMessages) {
  if (locale.language === 'en') return englishMessages;
  const source = manifestSource(englishMessages);
  const entries = Object.entries(source).map(([key, value]) => ({
    key,
    source: value,
  }));
  let translated;
  if (isEnglishVariant(locale.language)) {
    translated = source;
  } else {
    const cachePath = path.join(CACHE_DIR, `${locale.language}-manifest.json`);
    const hash = sourceHash(source);
    const cached = await readJson(cachePath, {
      sourceHash: hash,
      entries: {},
      sources: {},
    });
    if (cached.sourceHash !== hash) {
      cached.sourceHash = hash;
      cached.entries = {};
    }
    const checkpoint = { ...cached, path: cachePath, sources: source };
    const pending = entries.filter(
      ({ key }) => !Object.hasOwn(checkpoint.entries, key),
    );
    translated = await translateEntries(
      pending,
      googleTarget(locale.language),
      checkpoint,
    );
  }
  if (locale.language === 'zh-CN' || locale.language === 'zh-TW') {
    translated.extensionName = '页序';
    translated.actionTitle = '页序';
  }
  const messages = Object.fromEntries(
    Object.entries(translated).map(([key, message]) => [key, { message }]),
  );
  validateManifestMessages(messages);
  return messages;
}

async function writeLocale(locale, catalog, manifestMessages) {
  const catalogPath = path.join(CATALOG_DIR, `${locale.language}.json`);
  const messagesPath = path.join(
    CHROME_LOCALE_DIR,
    locale.chromeLocale,
    'messages.json',
  );
  await atomicWriteJson(catalogPath, catalog);
  await atomicWriteJson(messagesPath, manifestMessages);
}

async function regenerateCatalogManifest() {
  const available = [];
  for (const locale of APP_LOCALES) {
    const filePath = path.join(CATALOG_DIR, `${locale.language}.json`);
    if (await exists(filePath)) available.push(locale);
  }
  const imports = available.map(
    (locale, index) =>
      `import catalog${index} from '../catalogs/${locale.language}.json';`,
  );
  const entries = available.map(
    (locale, index) => `  '${locale.language}': catalog${index},`,
  );
  const content = `${[
    "import type { MessageCatalog } from '../catalog';",
    ...imports,
    "import type { AppLanguage } from '../locales';",
    '',
    'export const CATALOGS: Partial<Record<AppLanguage, MessageCatalog>> = {',
    ...entries,
    '};',
    '',
  ].join('\n')}`;
  await writeFile(MANIFEST_PATH, content, 'utf8');
}

function selectedLocales(arguments_) {
  if (arguments_.includes('--all'))
    return APP_LOCALES.filter(({ language }) => language !== 'en');
  const index = arguments_.indexOf('--locale');
  const requested = index >= 0 ? arguments_[index + 1] : undefined;
  const locale = APP_LOCALES.find(({ language }) => language === requested);
  if (!locale || locale.language === 'en') {
    throw new Error('Use --all or --locale <non-English application locale>.');
  }
  return [locale];
}

async function main() {
  const locales = selectedLocales(process.argv.slice(2));
  const english = await readJson(path.join(CATALOG_DIR, 'en.json'));
  const englishManifest = await readJson(
    path.join(CHROME_LOCALE_DIR, 'en', 'messages.json'),
  );
  const hash = sourceHash(english);
  await mkdir(CACHE_DIR, { recursive: true });

  let nextLocale = 0;
  const worker = async () => {
    while (nextLocale < locales.length) {
      const locale = locales[nextLocale];
      nextLocale += 1;
      process.stdout.write(`Translating ${locale.language}... `);
      const catalog = await translateCatalog(locale, english, hash);
      const messages = await translateManifest(locale, englishManifest);
      await writeLocale(locale, catalog, messages);
      process.stdout.write('done\n');
    }
  };
  await Promise.all([worker(), worker()]);
  await regenerateCatalogManifest();
}

await main();
