import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildZip } from './zip-writer.mjs';

const scriptRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
function argumentValue(name) {
  const index = args.indexOf(name);
  return index >= 0 ? (args[index + 1] ?? '') : undefined;
}
const hasFlag = (name) => args.includes(name);
const outOverride = argumentValue('--out');
const skipBuild = hasFlag('--no-build');

const manifest = JSON.parse(
  await readFile(path.join(scriptRoot, 'public', 'manifest.json'), 'utf8'),
);
const version = manifest.version;
if (typeof version !== 'string' || version.length === 0) {
  throw new Error('public/manifest.json must contain a version string.');
}

const distRoot = path.join(scriptRoot, 'dist');
const productionRoot =
  process.env.TABLOOM_PUBLIC_ROOT ?? path.join(scriptRoot, '..', 'Tabloom');
const defaultOutput = path.join(
  productionRoot,
  'release',
  `tabloom-${version}-chrome-web-store.zip`,
);
const outputPath = path.resolve(
  outOverride ?? process.env.TABLOOM_ZIP_PATH ?? defaultOutput,
);

if (!skipBuild) {
  console.log('Building the extension…');
  const build = spawnSync('npm', ['run', 'build'], {
    cwd: scriptRoot,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (build.status !== 0) {
    throw new Error(`Build failed with exit code ${build.status ?? 1}.`);
  }
}

async function walkRelative(root) {
  const files = [];
  const queue = [''];
  while (queue.length > 0) {
    const relativeDirectory = queue.shift();
    const directory = path.join(root, relativeDirectory);
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relativePath = relativeDirectory
        ? path.join(relativeDirectory, entry.name)
        : entry.name;
      if (entry.isDirectory()) {
        queue.push(relativePath);
        continue;
      }
      if (!entry.isFile()) {
        throw new Error(`dist contains a special file: ${relativePath}`);
      }
      files.push(relativePath.split(path.sep).join('/'));
    }
  }
  return files.sort();
}

const relativeFiles = await walkRelative(distRoot);
const entries = [];
for (const name of relativeFiles) {
  const data = await readFile(path.join(distRoot, name));
  entries.push({ name, data });
}
if (!entries.some((entry) => entry.name === 'manifest.json')) {
  throw new Error('dist does not contain manifest.json; run a full build.');
}

const archive = buildZip(entries);
await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, archive);

const digest = createHash('sha256').update(archive).digest('hex');
// The production public tree must contain exactly the dist files plus the
// current release zip, so the checksum sidecar is only written for explicit
// outputs such as the CI release artifacts.
if (outOverride !== undefined) {
  await writeFile(
    `${outputPath}.sha256`,
    `${digest}  ${path.basename(outputPath)}\n`,
  );
}

const { size } = await stat(outputPath);
console.log(
  `Packed ${entries.length} files into ${outputPath} (${(size / 1024).toFixed(1)} KiB)`,
);
console.log(`SHA256: ${digest}`);
