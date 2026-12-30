import { access, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_LOCALES } from '../src/i18n/locales.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(ROOT, 'src/i18n/catalogs');
const MANIFEST_PATH = path.join(ROOT, 'src/i18n/generated/catalogManifest.ts');
const LOADERS_PATH = path.join(ROOT, 'src/i18n/generated/catalogLoaders.ts');

async function exists(filePath) {
  try { await access(filePath); return true; }
  catch (error) { if (error?.code === 'ENOENT') return false; throw error; }
}

async function main() {
  const available = [];
  for (const locale of APP_LOCALES) {
    if (await exists(path.join(CATALOG_DIR, `${locale.language}.json`))) available.push(locale);
  }

  // Static manifest: full in-process catalog map used by the content script,
  // which cannot rely on dynamic chunk imports in every execution context.
  const content = [
    "import type { MessageCatalog } from '../catalog';",
    ...available.map((locale, index) => `import catalog${index} from '../catalogs/${locale.language}.json';`),
    "import type { AppLanguage } from '../locales';",
    '',
    'export const CATALOGS: Partial<Record<AppLanguage, MessageCatalog>> = {',
    ...available.map((locale, index) => `  '${locale.language}': catalog${index},`),
    '};',
    '',
  ].join('\n');
  await writeFile(MANIFEST_PATH, content, 'utf8');

  // Lazy loaders: one small chunk per locale so the UI entry points only fetch
  // the active catalog. English stays static because it doubles as the
  // synchronous fallback while another locale is still loading.
  const loaders = [
    "import type { MessageCatalog } from '../catalog';",
    "import enCatalog from '../catalogs/en.json';",
    "import type { AppLanguage } from '../locales';",
    '',
    'export const ENGLISH_CATALOG = enCatalog as MessageCatalog;',
    '',
    'export const CATALOG_LOADERS: Readonly<',
    '  Record<AppLanguage, () => Promise<{ default: MessageCatalog }>>',
    '> = {',
    ...available.map(
      (locale) =>
        locale.language === 'en'
          ? `  'en': () => Promise.resolve({ default: enCatalog }),`
          : `  '${locale.language}': () => import('../catalogs/${locale.language}.json'),`
    ),
    '};',
    '',
  ].join('\n');
  await writeFile(LOADERS_PATH, loaders, 'utf8');

  console.log(
    `Generated catalog manifest (${available.length} static) and loaders (${available.length} lazy) locales.`,
  );
}

await main();
