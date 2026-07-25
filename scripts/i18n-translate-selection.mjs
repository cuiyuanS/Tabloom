import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { sourceHash } from './i18n-shared.mjs';
import { ENGLISH_SELECTION, SELECTION_TRANSLATIONS } from './i18n-selection-translations.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(ROOT, 'src/i18n/catalogs');

function isPlainObject(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

/** Deeply overlays `patch` onto `target`, returning a new object. */
function deepMerge(target, patch) {
  if (!isPlainObject(patch)) return patch;
  const out = isPlainObject(target) ? { ...target } : {};
  for (const key of Object.keys(patch)) {
    const next = patch[key];
    out[key] =
      isPlainObject(next) && isPlainObject(out[key])
        ? deepMerge(out[key], next)
        : next;
  }
  return out;
}

async function main() {
  const english = JSON.parse(
    await readFile(path.join(CATALOG_DIR, 'en.json'), 'utf8'),
  );
  const hash = sourceHash(english);

  const { readdir } = await import('node:fs/promises');
  const entries = (await readdir(CATALOG_DIR)).filter(
    (name) => name.endsWith('.json') && name !== 'en.json',
  );

  let updated = 0;
  for (const file of entries) {
    const language = file.replace(/\.json$/, '');
    const catalogPath = path.join(CATALOG_DIR, file);
    const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
    const block = SELECTION_TRANSLATIONS[language] ?? ENGLISH_SELECTION;
    const merged = deepMerge(catalog, { selectionClipboard: block });
    merged._meta = { sourceHash: hash };
    await writeFile(
      catalogPath,
      `${JSON.stringify(merged, null, 2)}\n`,
      'utf8',
    );
    updated += 1;
  }

  console.log(
    `Applied selectionClipboard to ${updated} catalogs (hash ${hash.slice(0, 12)}…).`,
  );
}

await main();
