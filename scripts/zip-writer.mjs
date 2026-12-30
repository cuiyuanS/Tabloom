import { readdir, readFile, readlink, lstat } from 'node:fs/promises';
import path from 'node:path';
import { deflateRawSync } from 'node:zlib';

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

export function crc32(buffer) {
  let crc = -1;
  for (let index = 0; index < buffer.length; index += 1) {
    crc = CRC_TABLE[(crc ^ buffer[index]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ -1) >>> 0;
}

const DOS_TIME = 0x6000; // 12:00:00
const DOS_DATE = 0x5c21; // 2026-01-01 — fixed so archives are reproducible.

function zipEntry(name, rawData, unixMode = 0) {
  // Normalize strings too (symlink targets come back from readlink as text).
  const data = Buffer.isBuffer(rawData)
    ? rawData
    : Buffer.from(String(rawData), 'utf8');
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

  return { name, nameBytes, local, payload, method, crc, size: data.length, unixMode };
}

/**
 * Builds a deterministic ZIP archive. Entries are `{ name, data, unixMode? }`
 * with forward-slash names and no directory entries; fixed timestamps keep
 * the byte output — and therefore the SHA256 digest — reproducible.
 */
export function buildZip(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;

  for (const entry of entries) {
    const built = zipEntry(entry.name, entry.data, entry.unixMode);
    chunks.push(built.local, built.payload);
    const directory = Buffer.alloc(46 + built.nameBytes.length);
    directory.writeUInt32LE(0x02014b50, 0);
    directory.writeUInt16LE(20, 4);
    directory.writeUInt16LE(20, 6);
    directory.writeUInt16LE(0, 8);
    directory.writeUInt16LE(built.method, 10);
    directory.writeUInt16LE(DOS_TIME, 12);
    directory.writeUInt16LE(DOS_DATE, 14);
    directory.writeUInt32LE(built.crc, 16);
    directory.writeUInt32LE(built.payload.length, 20);
    directory.writeUInt32LE(built.size, 24);
    directory.writeUInt16LE(built.nameBytes.length, 28);
    directory.writeUInt16LE(0, 30);
    directory.writeUInt16LE(0, 32);
    directory.writeUInt16LE(0, 34);
    directory.writeUInt16LE(0, 36);
    directory.writeUInt32LE((built.unixMode << 16) >>> 0, 38);
    directory.writeUInt32LE(offset, 42);
    built.nameBytes.copy(directory, 46);
    central.push(directory);
    offset += built.local.length + built.payload.length;
  }

  const centralBuffer = Buffer.concat(central);
  const endOfCentralDirectory = Buffer.alloc(22);
  endOfCentralDirectory.writeUInt32LE(0x06054b50, 0);
  endOfCentralDirectory.writeUInt16LE(0, 4);
  endOfCentralDirectory.writeUInt16LE(0, 6);
  endOfCentralDirectory.writeUInt16LE(entries.length, 8);
  endOfCentralDirectory.writeUInt16LE(entries.length, 10);
  endOfCentralDirectory.writeUInt32LE(centralBuffer.length, 12);
  endOfCentralDirectory.writeUInt32LE(offset, 16);
  endOfCentralDirectory.writeUInt16LE(0, 20);

  return Buffer.concat([...chunks, centralBuffer, endOfCentralDirectory]);
}

/**
 * Walks a directory tree into ZIP entries sorted by name. Symbolic links are
 * preserved as link entries so downstream validators can reject them.
 */
export async function collectZipEntries(directory) {
  const entries = [];
  const queue = [''];
  while (queue.length > 0) {
    const relativeDirectory = queue.shift();
    const directoryPath = path.join(directory, relativeDirectory);
    for (const dirent of await readdir(directoryPath, { withFileTypes: true })) {
      const name = relativeDirectory
        ? `${relativeDirectory}/${dirent.name}`
        : dirent.name;
      const absolute = path.join(directoryPath, dirent.name);
      if (dirent.isSymbolicLink()) {
        entries.push({
          name,
          data: await readlink(absolute),
          unixMode: 0o120644,
        });
        continue;
      }
      if (dirent.isDirectory()) {
        queue.push(name);
        continue;
      }
      entries.push({ name, data: await readFile(absolute) });
    }
  }
  return entries.sort((left, right) => left.name.localeCompare(right.name));
}

/** Builds ZIP entries for just the given relative paths under a root. */
export async function entriesForPaths(directory, relativePaths) {
  return Promise.all(
    relativePaths.map(async (relativePath) => {
      const absolute = path.join(directory, relativePath);
      const stats = await lstat(absolute);
      return {
        name: relativePath.split(path.sep).join('/'),
        data: await readFile(absolute),
        unixMode: stats.isSymbolicLink() ? 0o120644 : 0o100644,
      };
    }),
  );
}
