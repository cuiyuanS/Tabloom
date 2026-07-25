import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  lstat,
  mkdtemp,
  open,
  readFile,
  readdir,
  realpath,
  rm,
  writeFile,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { formatError, validatePng } from './store-tooling-utils.mjs';

const execFileAsync = promisify(execFile);
const scriptRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const manifestPath = path.join(scriptRoot, 'public', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
if (typeof manifest.version !== 'string' || manifest.version.length === 0) {
  throw new Error(`manifest.json at ${manifestPath} must contain a nonempty version string.`);
}
const releaseVersion = manifest.version;
const productionPublicRoot =
  process.env.TABLOOM_PUBLIC_ROOT ?? path.join(scriptRoot, '..', 'Tabloom');
const productionZipPath =
  process.env.TABLOOM_ZIP_PATH ??
  path.join(
    productionPublicRoot,
    'release',
    `tabloom-${releaseVersion}-chrome-web-store.zip`,
  );
const webStoreUrl =
  'https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb';
const storeAssets = [
  {
    name: '01-command-center',
    headline: 'Turn tab overload into a clear workspace.',
    support: 'Group every window by site. Save and highlight what matters.',
  },
  {
    name: '02-tabs-and-highlights',
    headline: 'Tabs organized. Ideas captured.',
    support: 'A calmer way to browse, group, highlight, and return.',
  },
  {
    name: '03-complete-workflow',
    headline: 'Your browser, finally in order.',
    support: 'Group tabs. Capture highlights. Pick up where you left off.',
  },
  {
    name: '04-small-promo-tile-440x280',
    headline: 'Tabs organized. Ideas captured.',
    width: 440,
    height: 280,
  },
  {
    name: '05-marquee-promo-tile-1400x560',
    headline: 'Turn tab overload into a clear workspace.',
    support: 'Group tabs. Capture highlights. Return to what matters.',
    width: 1400,
    height: 560,
  },
];
const maximumEntries = 10_000;
const maximumArchiveBytes = 64 * 1024 * 1024;
const maximumCompressedBytes = 64 * 1024 * 1024;
const maximumUncompressedBytes = 512 * 1024 * 1024;
const maximumEntryUncompressedBytes = 100 * 1024 * 1024;
const maximumCompressionRatio = 1000;

function requireSupportedArguments() {
  const args = new Set(process.argv.slice(2));
  if (args.size !== process.argv.length - 2) {
    throw new Error('Release validation arguments must not be repeated.');
  }
  for (const argument of args) {
    if (!['--source-only', '--test-mode'].includes(argument)) {
      throw new Error(
        `Unsupported release validation argument: ${argument}. Use no arguments, --source-only, or the explicit --test-mode fixture guard.`,
      );
    }
  }
  return {
    sourceOnly: args.has('--source-only'),
    testMode: args.has('--test-mode'),
  };
}

function resolveRoots(testMode) {
  if (!testMode) {
    return {
      sourceRoot: scriptRoot,
      distRoot: path.join(scriptRoot, 'dist'),
      publicRoot: productionPublicRoot,
      zipPath: productionZipPath,
    };
  }

  const sourceRoot = path.resolve(
    process.env.TABLOOM_SOURCE_ROOT ?? scriptRoot,
  );
  const publicRoot = path.resolve(
    process.env.TABLOOM_PUBLIC_ROOT ?? productionPublicRoot,
  );
  return {
    sourceRoot,
    distRoot: path.resolve(
      process.env.TABLOOM_DIST_ROOT ?? path.join(sourceRoot, 'dist'),
    ),
    publicRoot,
    zipPath: path.resolve(
      process.env.TABLOOM_ZIP_PATH ??
        path.join(
          publicRoot,
          'release',
          `tabloom-${releaseVersion}-chrome-web-store.zip`,
        ),
    ),
  };
}

function forbiddenReleasePath(relativePath, isDirectory) {
  const segments = relativePath.split(/[\\/]/);
  const lowerSegments = segments.map((segment) => segment.toLowerCase());
  const basename = lowerSegments.at(-1);
  if (
    lowerSegments.some((segment) =>
      [
        '.git',
        'docs',
        'private',
        'secrets',
        'env',
        'src',
        'node_modules',
        'superpowers',
      ].includes(segment),
    ) ||
    lowerSegments.some(
      (segment) =>
        segment.includes('credential') ||
        segment.includes('secret') ||
        segment.includes('private-key') ||
        segment === 'id_rsa' ||
        segment.startsWith('id_rsa.'),
    )
  ) {
    return 'private or source entry';
  }
  if (isDirectory) return undefined;
  if (
    ['.ts', '.tsx', '.map', '.pem', '.key', '.p12', '.pfx'].some((extension) =>
      basename.endsWith(extension),
    ) ||
    basename === '.env' ||
    basename.startsWith('.env.') ||
    ['.npmrc', '.yarnrc', '.pypirc', '.netrc', '_auth'].includes(basename)
  ) {
    return 'private or source entry';
  }
  return undefined;
}

function storeImageSummary() {
  return storeAssets.map(({ name }) => `${name}.png`).join(', ');
}

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function sameFileIdentity(left, right) {
  return (
    left.dev === right.dev &&
    left.ino === right.ino &&
    left.size === right.size &&
    left.mtimeMs === right.mtimeMs
  );
}

async function readStableBoundedFile(
  filePath,
  label,
  maximumBytes,
  scannedMetadata,
) {
  const handle = await open(filePath, 'r').catch((error) => {
    throw new Error(`${label} is missing or unreadable: ${filePath}`, {
      cause: error,
    });
  });
  try {
    const before = await handle.stat();
    if (!before.isFile()) {
      throw new Error(`${label} must be a regular file: ${filePath}`);
    }
    if (!sameFileIdentity(before, scannedMetadata)) {
      throw new Error(`${label} changed after the public repository scan.`);
    }
    if (before.size > maximumBytes) {
      throw new Error(`${label} exceeds the allowed 64 MiB size.`);
    }
    const content = Buffer.alloc(before.size);
    let offset = 0;
    while (offset < content.length) {
      const { bytesRead } = await handle.read(
        content,
        offset,
        content.length - offset,
        offset,
      );
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    const extra = Buffer.alloc(1);
    const { bytesRead: extraBytesRead } = await handle.read(
      extra,
      0,
      1,
      before.size,
    );
    const after = await handle.stat();
    if (
      offset !== content.length ||
      extraBytesRead !== 0 ||
      !sameFileIdentity(before, after)
    ) {
      throw new Error(`${label} changed while it was being read.`);
    }
    return content;
  } finally {
    await handle.close();
  }
}

function isWithinRoot(root, candidate) {
  const relative = path.relative(root, candidate);
  return (
    relative === '' ||
    (!relative.startsWith('..') && !path.isAbsolute(relative))
  );
}

async function requireRealDirectory(directory, label) {
  const metadata = await lstat(directory).catch((error) => {
    throw new Error(`${label} is missing or unreadable: ${directory}`, {
      cause: error,
    });
  });
  if (!metadata.isDirectory() || metadata.isSymbolicLink()) {
    throw new Error(`${label} must be a real directory: ${directory}`);
  }
}

function normalizeLocalReference(reference, label) {
  if (typeof reference !== 'string' || reference.length === 0) {
    throw new Error(`${label} must be a nonempty local path string.`);
  }
  if (
    reference.includes('\0') ||
    reference.includes('\\') ||
    path.posix.isAbsolute(reference) ||
    /^[A-Za-z]:/.test(reference) ||
    /^[a-z][a-z\d+.-]*:/i.test(reference)
  ) {
    throw new Error(
      `${label} contains an unsafe or non-local path: ${reference}`,
    );
  }
  const segments = reference.split('/');
  if (
    segments.some(
      (segment) => segment === '' || segment === '..' || segment === '.',
    )
  ) {
    throw new Error(
      `${label} contains path traversal or an invalid segment: ${reference}`,
    );
  }
  return segments.join(path.sep);
}

async function requireRegularFileWithin(root, relativePath, label) {
  await requireRealDirectory(root, `${label} root`);

  const normalized = normalizeLocalReference(relativePath, label);
  let current = root;
  for (const segment of normalized.split(path.sep)) {
    current = path.join(current, segment);
    const metadata = await lstat(current).catch((error) => {
      throw new Error(`${label} references a missing file: ${relativePath}`, {
        cause: error,
      });
    });
    if (metadata.isSymbolicLink()) {
      throw new Error(
        `${label} must not traverse a symbolic link: ${relativePath}`,
      );
    }
  }
  const metadata = await lstat(current);
  if (!metadata.isFile()) {
    throw new Error(`${label} must reference a regular file: ${relativePath}`);
  }
  const canonicalRoot = await realpath(root);
  const canonicalFile = await realpath(current);
  if (!isWithinRoot(canonicalRoot, canonicalFile)) {
    throw new Error(`${label} escapes its allowed root: ${relativePath}`);
  }
  return current;
}

async function walkRegularFiles(root, label) {
  await requireRealDirectory(root, `${label} root`);
  const queue = [''];
  const files = new Map();
  let entryCount = 0;
  while (queue.length > 0) {
    const relativeDirectory = queue.shift();
    const directory = path.join(root, relativeDirectory);
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      entryCount += 1;
      if (entryCount > maximumEntries) {
        throw new Error(`${label} exceeds ${maximumEntries} entries.`);
      }
      const relativePath = path.join(relativeDirectory, entry.name);
      const absolutePath = path.join(root, relativePath);
      const metadata = await lstat(absolutePath);
      if (metadata.isSymbolicLink()) {
        throw new Error(`${label} must not contain symlinks: ${relativePath}`);
      }
      if (metadata.isDirectory()) {
        queue.push(relativePath);
      } else if (metadata.isFile()) {
        files.set(relativePath.split(path.sep).join('/'), {
          absolutePath,
          size: metadata.size,
        });
      } else {
        throw new Error(`${label} contains a special file: ${relativePath}`);
      }
    }
  }
  return files;
}

async function readJson(filePath, label) {
  let source;
  try {
    source = await readFile(filePath, 'utf8');
  } catch (error) {
    throw new Error(`${label} is missing or unreadable: ${filePath}`, {
      cause: error,
    });
  }
  try {
    return JSON.parse(source);
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${filePath}`, {
      cause: error,
    });
  }
}

function requireJsonObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must contain a JSON object.`);
  }
  return value;
}

function collectStringLeaves(value, label, references, allowGlob = false) {
  if (typeof value === 'string') {
    references.push({ allowGlob, label, path: value });
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry, index) =>
      collectStringLeaves(entry, `${label}[${index}]`, references, allowGlob),
    );
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, entry] of Object.entries(value)) {
      collectStringLeaves(entry, `${label}.${key}`, references, allowGlob);
    }
    return;
  }
  if (value !== undefined) {
    throw new Error(`${label} must contain only local path strings.`);
  }
}

function collectManifestReferences(manifest) {
  const references = [];
  const add = (value, label) => {
    if (value !== undefined) collectStringLeaves(value, label, references);
  };
  const addPathEntries = (value, label) => {
    if (value === undefined) return;
    if (!Array.isArray(value)) {
      throw new Error(`${label} must be an array when present.`);
    }
    value.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error(`${label}[${index}] must be an object.`);
      }
      if (typeof entry.path !== 'string' || entry.path.length === 0) {
        throw new Error(`${label}[${index}].path must be a nonempty string.`);
      }
      add(entry.path, `${label}[${index}].path`);
    });
  };
  add(manifest.action?.default_popup, 'action.default_popup');
  add(manifest.action?.default_icon, 'action.default_icon');
  add(manifest.background?.service_worker, 'background.service_worker');
  add(manifest.chrome_url_overrides, 'chrome_url_overrides');
  add(manifest.options_page, 'options_page');
  add(manifest.options_ui?.page, 'options_ui.page');
  add(manifest.sandbox?.pages, 'sandbox.pages');
  add(manifest.side_panel?.default_path, 'side_panel.default_path');
  add(manifest.devtools_page, 'devtools_page');
  add(manifest.icons, 'icons');
  add(manifest.storage?.managed_schema, 'storage.managed_schema');
  add(manifest.theme?.images, 'theme.images');
  addPathEntries(
    manifest.declarative_net_request?.rule_resources,
    'declarative_net_request.rule_resources',
  );
  addPathEntries(manifest.nacl_modules, 'nacl_modules');
  if (manifest.content_scripts !== undefined) {
    if (!Array.isArray(manifest.content_scripts)) {
      throw new Error('content_scripts must be an array when present.');
    }
    manifest.content_scripts.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error(`content_scripts[${index}] must be an object.`);
      }
      add(entry.js, `content_scripts[${index}].js`);
      add(entry.css, `content_scripts[${index}].css`);
    });
  }
  if (manifest.web_accessible_resources !== undefined) {
    if (!Array.isArray(manifest.web_accessible_resources)) {
      throw new Error(
        'web_accessible_resources must be an array when present.',
      );
    }
    manifest.web_accessible_resources.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error(
          `web_accessible_resources[${index}] must be an object.`,
        );
      }
      if (!Array.isArray(entry.resources)) {
        throw new Error(
          `web_accessible_resources[${index}].resources must be an array.`,
        );
      }
      collectStringLeaves(
        entry.resources,
        `web_accessible_resources[${index}].resources`,
        references,
        true,
      );
    });
  }
  return references;
}

async function expandManifestReference(root, reference) {
  const { allowGlob, label, path: referencePath } = reference;
  if (!allowGlob || !referencePath.includes('*')) {
    return [referencePath];
  }
  if ([...referencePath].some((character) => '?[]{}'.includes(character))) {
    throw new Error(`${label} uses an unsupported wildcard expression.`);
  }
  const normalized = normalizeLocalReference(referencePath, label)
    .split(path.sep)
    .join('/');
  const escaped = normalized
    .split('*')
    .map((segment) => segment.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'))
    .join('.*');
  const matcher = new RegExp(`^${escaped}$`);
  const files = await walkRegularFiles(root, 'Manifest root');
  const matches = [...files.keys()].filter((candidate) =>
    matcher.test(candidate),
  );
  if (matches.length === 0) {
    throw new Error(`${label} wildcard matched no files: ${referencePath}`);
  }
  return matches;
}

async function validateManifestRoot(root, expectedVersion, label) {
  const manifestPath = await requireRegularFileWithin(
    root,
    'manifest.json',
    `${label} manifest`,
  );
  const manifest = requireJsonObject(
    await readJson(manifestPath, `${label} manifest`),
    `${label} manifest`,
  );
  if (manifest.version !== expectedVersion) {
    throw new Error(
      `${label} manifest version must equal package version ${expectedVersion}; got ${String(manifest.version)}.`,
    );
  }
  const references = collectManifestReferences(manifest);
  let referenceCount = 0;
  for (const reference of references) {
    const paths = await expandManifestReference(root, reference);
    for (const referencePath of paths) {
      await requireRegularFileWithin(
        root,
        referencePath,
        `${label} ${reference.label}`,
      );
      referenceCount += 1;
    }
  }
  return { manifest, referenceCount };
}

async function validateSourceArtifacts(sourceRoot) {
  await requireRealDirectory(sourceRoot, 'Source repository');
  const packagePath = await requireRegularFileWithin(
    sourceRoot,
    'package.json',
    'Source package.json',
  );
  const packageJson = requireJsonObject(
    await readJson(packagePath, 'Source package.json'),
    'Source package.json',
  );
  if (packageJson.version !== releaseVersion) {
    throw new Error(
      `package.json version must be ${releaseVersion}; got ${String(packageJson.version)}.`,
    );
  }

  const assetRoot = path.join(sourceRoot, 'docs/chrome-web-store/assets');
  await requireRealDirectory(assetRoot, 'Store asset directory');
  const entries = await readdir(assetRoot, { withFileTypes: true }).catch(
    (error) => {
      throw new Error(`Store asset directory is missing: ${assetRoot}`, {
        cause: error,
      });
    },
  );
  const pngNames = entries
    .filter((entry) => entry.name.toLowerCase().endsWith('.png'))
    .map((entry) => entry.name)
    .sort();
  const expectedNames = storeAssets.map(({ name }) => `${name}.png`).sort();
  if (JSON.stringify(pngNames) !== JSON.stringify(expectedNames)) {
    throw new Error(
      `Store asset directory must contain exactly these ${expectedNames.length} PNGs: ${expectedNames.join(', ')}; found ${pngNames.join(', ') || 'none'}.`,
    );
  }
  for (const asset of storeAssets) {
    const filename = `${asset.name}.png`;
    const imagePath = await requireRegularFileWithin(
      assetRoot,
      filename,
      `Store image ${filename}`,
    );
    const metadata = await lstat(imagePath);
    if (metadata.size === 0) {
      throw new Error(`Store image ${filename} must not be empty.`);
    }
    await validatePng(imagePath, {
      width: asset.width ?? 1280,
      height: asset.height ?? 800,
      label: `Store image ${filename}`,
    });
    const compositionPath = await requireRegularFileWithin(
      path.join(sourceRoot, 'docs/chrome-web-store/compositions'),
      `${asset.name}.html`,
      `Composition ${asset.name}`,
    );
    const composition = await readFile(compositionPath, 'utf8');
    for (const requiredText of [asset.headline, asset.support].filter(
      (text) => typeof text === 'string' && text.length > 0,
    )) {
      if (!composition.includes(requiredText)) {
        throw new Error(
          `Composition ${asset.name} is missing exact approved text: ${requiredText}`,
        );
      }
    }
  }
  return packageJson.version;
}

function decodeArchiveName(bytes) {
  if (bytes.length === 0 || bytes.some((byte) => byte < 0x20 || byte > 0x7e)) {
    throw new Error('ZIP entry names must be nonempty printable ASCII.');
  }
  return String.fromCharCode(...bytes);
}

function validateZipExtraFields(buffer, start, length, entryName) {
  const end = start + length;
  let offset = start;
  while (offset < end) {
    if (offset + 4 > end) {
      throw new Error(`ZIP entry ${entryName} has a malformed extra field.`);
    }
    const fieldId = buffer.readUInt16LE(offset);
    const fieldLength = buffer.readUInt16LE(offset + 2);
    offset += 4;
    if (offset + fieldLength > end) {
      throw new Error(`ZIP entry ${entryName} has a truncated extra field.`);
    }
    if (fieldId === 0x7075) {
      throw new Error(
        `ZIP entry ${entryName} uses a forbidden Unicode path override.`,
      );
    }
    if (fieldId === 0x0001) {
      throw new Error(`ZIP entry ${entryName} uses a forbidden ZIP64 field.`);
    }
    offset += fieldLength;
  }
}

function parseZipEntries(buffer) {
  const minimumEocdOffset = Math.max(0, buffer.length - 65_557);
  let eocdOffset = -1;
  for (
    let offset = buffer.length - 22;
    offset >= minimumEocdOffset;
    offset -= 1
  ) {
    if (
      buffer.readUInt32LE(offset) === 0x06054b50 &&
      offset + 22 + buffer.readUInt16LE(offset + 20) === buffer.length
    ) {
      eocdOffset = offset;
      break;
    }
  }
  if (eocdOffset < 0)
    throw new Error('ZIP end-of-central-directory record is missing.');
  const disk = buffer.readUInt16LE(eocdOffset + 4);
  const centralDisk = buffer.readUInt16LE(eocdOffset + 6);
  const diskEntries = buffer.readUInt16LE(eocdOffset + 8);
  const entryCount = buffer.readUInt16LE(eocdOffset + 10);
  const centralSize = buffer.readUInt32LE(eocdOffset + 12);
  const centralOffset = buffer.readUInt32LE(eocdOffset + 16);
  if (
    disk !== 0 ||
    centralDisk !== 0 ||
    diskEntries !== entryCount ||
    entryCount === 0xffff ||
    centralSize === 0xffffffff ||
    centralOffset === 0xffffffff
  ) {
    throw new Error('Multi-disk and ZIP64 release archives are not supported.');
  }
  if (entryCount === 0 || entryCount > maximumEntries) {
    throw new Error(`ZIP entry count must be between 1 and ${maximumEntries}.`);
  }
  if (centralOffset + centralSize !== eocdOffset) {
    throw new Error('ZIP central directory is outside the archive bounds.');
  }

  const entries = [];
  let offset = centralOffset;
  let totalCompressed = 0;
  let totalUncompressed = 0;
  const localRanges = [];
  for (let index = 0; index < entryCount; index += 1) {
    if (
      offset + 46 > buffer.length ||
      buffer.readUInt32LE(offset) !== 0x02014b50
    ) {
      throw new Error(`ZIP central-directory entry ${index} is malformed.`);
    }
    const flags = buffer.readUInt16LE(offset + 8);
    const compressionMethod = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const uncompressedSize = buffer.readUInt32LE(offset + 24);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const externalAttributes = buffer.readUInt32LE(offset + 38);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const end = offset + 46 + nameLength + extraLength + commentLength;
    if (
      end > eocdOffset ||
      localOffset + 30 > centralOffset ||
      localOffset >= centralOffset
    ) {
      throw new Error(`ZIP entry ${index} points outside the archive.`);
    }
    if ((flags & 0x1) !== 0)
      throw new Error('Encrypted ZIP entries are forbidden.');
    if ((flags & 0x8) !== 0) {
      throw new Error(
        `ZIP entry ${index} uses a forbidden data descriptor; sizes must be in the headers.`,
      );
    }
    if (![0, 8].includes(compressionMethod)) {
      throw new Error(
        `ZIP entry ${index} uses unsupported compression method ${compressionMethod}.`,
      );
    }
    const nameBytes = buffer.subarray(offset + 46, offset + 46 + nameLength);
    const name = decodeArchiveName(nameBytes);
    validateZipExtraFields(buffer, offset + 46 + nameLength, extraLength, name);
    if (buffer.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`ZIP entry ${name} has an invalid local header.`);
    }
    const localFlags = buffer.readUInt16LE(localOffset + 6);
    const localCompressionMethod = buffer.readUInt16LE(localOffset + 8);
    const localCrc = buffer.readUInt32LE(localOffset + 14);
    const localCompressedSize = buffer.readUInt32LE(localOffset + 18);
    const localUncompressedSize = buffer.readUInt32LE(localOffset + 22);
    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const localNameStart = localOffset + 30;
    const localNameEnd = localNameStart + localNameLength;
    if (
      localFlags !== flags ||
      localCompressionMethod !== compressionMethod ||
      localCrc !== buffer.readUInt32LE(offset + 16) ||
      localCompressedSize !== compressedSize ||
      localUncompressedSize !== uncompressedSize ||
      localNameEnd + localExtraLength > buffer.length ||
      !buffer.subarray(localNameStart, localNameEnd).equals(nameBytes)
    ) {
      throw new Error(
        `ZIP entry ${name} has mismatched local and central headers.`,
      );
    }
    validateZipExtraFields(buffer, localNameEnd, localExtraLength, name);
    const dataStart = localNameEnd + localExtraLength;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > centralOffset) {
      throw new Error(
        `ZIP entry ${name} data extends into the central directory.`,
      );
    }
    if (
      compressedSize > maximumCompressedBytes ||
      uncompressedSize > maximumEntryUncompressedBytes
    ) {
      throw new Error(`ZIP entry exceeds the allowed size limits: ${name}`);
    }
    if (
      compressedSize === 0
        ? uncompressedSize > 0
        : uncompressedSize / compressedSize > maximumCompressionRatio
    ) {
      throw new Error(`ZIP entry has an unsafe compression ratio: ${name}`);
    }
    const unixMode = externalAttributes >>> 16;
    if ((unixMode & 0o170000) === 0o120000) {
      throw new Error(`ZIP symbolic links are forbidden: ${name}`);
    }
    totalCompressed += compressedSize;
    if (totalCompressed > maximumCompressedBytes) {
      throw new Error('ZIP exceeds the allowed compressed size limit.');
    }
    totalUncompressed += uncompressedSize;
    if (totalUncompressed > maximumUncompressedBytes) {
      throw new Error('ZIP expands beyond the allowed 512 MiB release limit.');
    }
    localRanges.push({ end: dataEnd, start: localOffset });
    entries.push({
      name,
      compressedSize,
      uncompressedSize,
      dataStart,
      dataEnd,
      isDirectory: name.endsWith('/'),
    });
    offset = end;
  }
  if (offset !== centralOffset + centralSize) {
    throw new Error('ZIP central-directory size does not match its entries.');
  }
  localRanges.sort((left, right) => left.start - right.start);
  for (let index = 1; index < localRanges.length; index += 1) {
    if (localRanges[index - 1].end > localRanges[index].start) {
      throw new Error('ZIP local file data overlaps another entry.');
    }
  }
  return entries;
}

function validateArchiveEntryName(name) {
  if (
    name.includes('\\') ||
    name.startsWith('/') ||
    /^[A-Za-z]:/.test(name) ||
    name.startsWith('dist/')
  ) {
    throw new Error(`ZIP contains an unsafe or wrapped entry: ${name}`);
  }
  const trimmed = name.endsWith('/') ? name.slice(0, -1) : name;
  const segments = trimmed.split('/');
  if (
    segments.some(
      (segment) =>
        segment === '' ||
        segment === '.' ||
        segment === '..' ||
        segment.endsWith('.') ||
        segment.endsWith(' '),
    )
  ) {
    throw new Error(
      `ZIP contains path traversal or an invalid segment: ${name}`,
    );
  }
  const reason = forbiddenReleasePath(trimmed, name.endsWith('/'));
  if (reason) {
    throw new Error(`ZIP contains a forbidden ${reason}: ${name}`);
  }
}

async function validateZip(expectedVersion, zipPath, distRoot) {
  const archiveMetadata = await lstat(zipPath).catch((error) => {
    throw new Error(
      `Release ZIP is missing: ${zipPath}. This is expected before Tasks 5-6; use --source-only for pre-publication validation.`,
      { cause: error },
    );
  });
  if (!archiveMetadata.isFile() || archiveMetadata.isSymbolicLink()) {
    throw new Error(
      `Release ZIP must be a regular, non-symlink file: ${zipPath}`,
    );
  }
  if (archiveMetadata.size > maximumArchiveBytes) {
    throw new Error(
      `Release ZIP exceeds the allowed 64 MiB archive size: ${zipPath}`,
    );
  }
  let archive;
  try {
    archive = await readFile(zipPath);
  } catch (error) {
    throw new Error(
      `Release ZIP is missing: ${zipPath}. This is expected before Tasks 5-6; use --source-only for pre-publication validation.`,
      { cause: error },
    );
  }
  if (archive.length !== archiveMetadata.size) {
    throw new Error('Release ZIP changed while it was being validated.');
  }
  const entries = parseZipEntries(archive);
  const entryNames = entries.map((entry) => entry.name);
  const uniqueEntries = new Set(entryNames);
  const caseInsensitiveEntries = new Set(
    entryNames.map((entry) => entry.toLowerCase()),
  );
  if (
    uniqueEntries.size !== entryNames.length ||
    caseInsensitiveEntries.size !== entryNames.length
  ) {
    throw new Error('ZIP contains duplicate or case-colliding entry names.');
  }
  entryNames.forEach(validateArchiveEntryName);
  if (!uniqueEntries.has('manifest.json')) {
    throw new Error('ZIP must contain manifest.json at its root.');
  }

  const validationRoot = await mkdtemp(
    path.join(os.tmpdir(), 'tabloom-release-validation-'),
  );
  const archiveCopy = path.join(validationRoot, 'release.zip');
  const extractionRoot = path.join(validationRoot, 'extracted');
  try {
    await writeFile(archiveCopy, archive, { flag: 'wx', mode: 0o600 });
    await execFileAsync('unzip', ['-qq', archiveCopy, '-d', extractionRoot], {
      timeout: 30_000,
      maxBuffer: 1024 * 1024,
    }).catch((error) => {
      throw new Error(`Failed to safely extract release ZIP: ${zipPath}`, {
        cause: error,
      });
    });
    await validateManifestRoot(
      extractionRoot,
      expectedVersion,
      'Extracted ZIP',
    );
    const extractedFiles = await walkRegularFiles(
      extractionRoot,
      'Extracted ZIP',
    );
    const expectedFiles = entries.filter((entry) => !entry.isDirectory);
    const expectedNames = new Set(expectedFiles.map((entry) => entry.name));
    if (
      extractedFiles.size !== expectedFiles.length ||
      [...extractedFiles.keys()].some((name) => !expectedNames.has(name))
    ) {
      throw new Error('Extracted ZIP files do not match declared entries.');
    }
    let extractedBytes = 0;
    for (const entry of expectedFiles) {
      const extracted = extractedFiles.get(entry.name);
      if (!extracted || extracted.size !== entry.uncompressedSize) {
        throw new Error(
          `Extracted ZIP file size does not match declaration: ${entry.name}`,
        );
      }
      extractedBytes += extracted.size;
    }
    if (
      extractedBytes !==
      expectedFiles.reduce((total, entry) => total + entry.uncompressedSize, 0)
    ) {
      throw new Error('Extracted ZIP size does not match declared total.');
    }
    const distFiles = await walkRegularFiles(distRoot, 'dist');
    const unexpectedFiles = [...extractedFiles.keys()].filter(
      (relativePath) => !distFiles.has(relativePath),
    );
    const missingFiles = [...distFiles.keys()].filter(
      (relativePath) => !extractedFiles.has(relativePath),
    );
    if (unexpectedFiles.length > 0 || missingFiles.length > 0) {
      throw new Error(
        `ZIP file set does not match dist; unexpected: ${unexpectedFiles.join(', ') || 'none'}; missing: ${missingFiles.join(', ') || 'none'}.`,
      );
    }
    for (const [relativePath, distFile] of distFiles) {
      const extractedFile = extractedFiles.get(relativePath);
      const [distContent, extractedContent] = await Promise.all([
        readFile(distFile.absolutePath),
        readFile(extractedFile.absolutePath),
      ]);
      if (!distContent.equals(extractedContent)) {
        throw new Error(`ZIP build file does not match dist: ${relativePath}`);
      }
    }
    return { digest: sha256(archive) };
  } finally {
    await rm(validationRoot, { recursive: true, force: true });
  }
}

async function scanPublicTree(publicRoot) {
  await requireRealDirectory(publicRoot, 'Public repository');
  const queue = [''];
  const files = new Map();
  let entryCount = 0;
  while (queue.length > 0) {
    const relativeDirectory = queue.shift();
    const directory = path.join(publicRoot, relativeDirectory);
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (relativeDirectory === '' && entry.name === '.git') continue;
      entryCount += 1;
      if (entryCount > maximumEntries) {
        throw new Error(`Public repository exceeds ${maximumEntries} entries.`);
      }
      const relativePath = path.join(relativeDirectory, entry.name);
      const metadata = await lstat(path.join(publicRoot, relativePath));
      if (metadata.isSymbolicLink()) {
        throw new Error(
          `Public repository must not contain symlinks: ${relativePath}`,
        );
      }
      if (!metadata.isDirectory() && !metadata.isFile()) {
        throw new Error(
          `Public repository contains a special file: ${relativePath}`,
        );
      }
      const reason = forbiddenReleasePath(relativePath, metadata.isDirectory());
      if (reason) {
        throw new Error(
          `Public repository contains forbidden ${reason}: ${relativePath}`,
        );
      }
      if (metadata.isDirectory()) {
        queue.push(relativePath);
      } else {
        files.set(relativePath.split(path.sep).join('/'), {
          absolutePath: path.join(publicRoot, relativePath),
          dev: metadata.dev,
          ino: metadata.ino,
          mtimeMs: metadata.mtimeMs,
          size: metadata.size,
        });
      }
    }
  }
  return files;
}

async function validatePublicRepository(
  publicRoot,
  distRoot,
  validatedZipDigest,
) {
  const publicFiles = await scanPublicTree(publicRoot);
  const distFiles = await walkRegularFiles(distRoot, 'dist');
  const releaseName = `release/tabloom-${releaseVersion}-chrome-web-store.zip`;
  const allowedFiles = new Set([
    ...distFiles.keys(),
    ...storeAssets.map(({ name }) => `store-assets/${name}.png`),
    releaseName,
  ]);
  for (const relativePath of publicFiles.keys()) {
    if (!allowedFiles.has(relativePath)) {
      throw new Error(
        `Public repository contains unexpected public file: ${relativePath}`,
      );
    }
  }
  for (const relativePath of allowedFiles) {
    if (!publicFiles.has(relativePath)) {
      throw new Error(
        `Public repository is missing required file: ${relativePath}`,
      );
    }
  }
  const releaseFile = publicFiles.get(releaseName);
  const releaseContent = await readStableBoundedFile(
    releaseFile.absolutePath,
    'Public release ZIP',
    maximumArchiveBytes,
    releaseFile,
  );
  const releaseDigest = sha256(releaseContent);
  if (releaseDigest !== validatedZipDigest) {
    throw new Error(
      `Public release ZIP does not match validated ZIP: ${releaseName}`,
    );
  }
  for (const [relativePath, distFile] of distFiles) {
    if (relativePath === 'README.md') continue;
    const publicFile = publicFiles.get(relativePath);
    const [distContent, publicContent] = await Promise.all([
      readFile(distFile.absolutePath),
      readFile(publicFile.absolutePath),
    ]);
    if (!distContent.equals(publicContent)) {
      throw new Error(`Public build file does not match dist: ${relativePath}`);
    }
  }
  const readmePath = await requireRegularFileWithin(
    publicRoot,
    'README.md',
    'Public README',
  );
  const readme = await readFile(readmePath, 'utf8');
  if (!readme.includes(webStoreUrl)) {
    throw new Error(
      `Public README is missing the exact Web Store URL: ${webStoreUrl}`,
    );
  }
  const assetRoot = path.join(publicRoot, 'store-assets');
  for (const asset of storeAssets) {
    const relativeImage = `store-assets/${asset.name}.png`;
    if (!readme.includes(relativeImage)) {
      throw new Error(
        `Public README is missing image reference: ${relativeImage}`,
      );
    }
    const imagePath = await requireRegularFileWithin(
      assetRoot,
      `${asset.name}.png`,
      `Public store image ${asset.name}`,
    );
    await validatePng(imagePath, {
      width: asset.width ?? 1280,
      height: asset.height ?? 800,
      label: `Public store image ${asset.name}.png`,
    });
  }
}

async function main() {
  const { sourceOnly, testMode } = requireSupportedArguments();
  const { sourceRoot, distRoot, publicRoot, zipPath } = resolveRoots(testMode);
  const version = await validateSourceArtifacts(sourceRoot);
  const distResult = await validateManifestRoot(distRoot, version, 'dist');
  if (sourceOnly) {
    console.log(
      `Release source validation passed: ${storeImageSummary()}, manifest version ${version}, and ${distResult.referenceCount} dist manifest references. Full ZIP/public checks were skipped by --source-only.`,
    );
    return;
  }
  const validatedZip = await validateZip(version, zipPath, distRoot);
  await validatePublicRepository(publicRoot, distRoot, validatedZip.digest);
  console.log(
    `Release validation passed: ${storeImageSummary()}, manifest version ${version}, ${distResult.referenceCount} dist manifest references, ZIP boundary, and public repository boundary.`,
  );
}

main().catch((error) => {
  console.error(`Release validation failed:\n${formatError(error)}`);
  process.exitCode = 1;
});
