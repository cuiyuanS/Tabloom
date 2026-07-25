import { access, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { APP_LOCALES } from '../src/i18n/locales.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CATALOG_DIR = path.join(ROOT, 'src/i18n/catalogs');
const MANIFEST_PATH = path.join(ROOT, 'src/i18n/generated/catalogManifest.ts');

async function exists(filePath) {
  try { await access(filePath); return true; }
  catch (error) { if (error?.code === 'ENOENT') return false; throw error; }
}

async function main() {
  const available = [];
  for (const locale of APP_LOCALES) {
    if (await exists(path.join(CATALOG_DIR, `${locale.language}.json`))) available.push(locale);
  }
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
  console.log(`Generated catalog manifest for ${available.length} locales.`);
}

await main();
