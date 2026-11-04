import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { deflateRawSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value;
  }
  return table;
})();

function crc32(buffer) {
  let crc = -1;
  for (let index = 0; index < buffer.length; index += 1) {
    crc = CRC_TABLE[(crc ^ buffer[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ -1) >>> 0;
}

const DOS_TIME = 0x6000; // 12:00:00
const DOS_DATE = 0x5c21; // 2026-01-01 — fixed so archives are reproducible.

function zipEntry(name, data) {
  const nameBytes = Buffer.from(name, 'utf8');
  const crc = crc32(data);
  let method = 0;
  let payload = data;
  if (data.length > 0) {
    const deflated = deflateRawSync(data, { level: 9 });
    if (deflated.length < data.length) {
      method = 8;
      payload = deflated;
    }
  }

  const local = Buffer.alloc(30 + nameBytes.length);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(0, 6);
  local.writeUInt16LE(method, 8);
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(payload.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(nameBytes.length, 26);
  local.writeUInt16LE(0, 28);
  nameBytes.copy(local, 30);

  return { name, nameBytes, local, payload, method, crc, size: data.length };
}

function buildZip(files) {
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const file of files) {
    const entry = zipEntry(file.name, file.data);
    chunks.push(entry.local, entry.payload);
    const directory = Buffer.alloc(46 + entry.nameBytes.length);
    directory.writeUInt32LE(0x02014b50, 0);
    directory.writeUInt16LE(20, 4);
    directory.writeUInt16LE(20, 6);
    directory.writeUInt16LE(0, 8);
    directory.writeUInt16LE(entry.method, 10);
    directory.writeUInt16LE(DOS_TIME, 12);
    directory.writeUInt16LE(DOS_DATE, 14);
    directory.writeUInt32LE(entry.crc, 16);
    directory.writeUInt32LE(entry.payload.length, 20);
    directory.writeUInt32LE(entry.size, 24);
    directory.writeUInt16LE(entry.nameBytes.length, 28);
    directory.writeUInt16LE(0, 30);
    directory.writeUInt16LE(0, 32);
    directory.writeUInt16LE(0, 34);
    directory.writeUInt16LE(0, 36);
    directory.writeUInt32LE(0, 38);
    directory.writeUInt32LE(offset, 42);
    entry.nameBytes.copy(directory, 46);
    central.push(directory);
    offset += entry.local.length + entry.payload.length;
  }

  const centralBuffer = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralBuffer.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...chunks, centralBuffer, eocd]);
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
