import { constants as fsConstants } from 'node:fs';
import { access, mkdtemp, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';

import sharp from 'sharp';

export async function requireExecutableFile(
  executablePath,
  { configured, missingManagedMessage, invalidOverrideMessage },
) {
  try {
    const metadata = await stat(executablePath);
    if (!metadata.isFile()) throw new Error('Path is not a regular file.');
    await access(executablePath, fsConstants.X_OK);
  } catch (error) {
    throw new Error(
      configured ? invalidOverrideMessage : missingManagedMessage,
      { cause: error },
    );
  }
}

export async function withTimeout(action, timeoutMs, description) {
  let timer;
  try {
    return await Promise.race([
      action,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(`${description} timed out after ${timeoutMs}ms.`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export async function validatePng(
  imagePath,
  { width, height, label = imagePath },
) {
  const metadata = await sharp(imagePath).metadata();
  if (
    metadata.format !== 'png' ||
    !Number.isInteger(metadata.width) ||
    !Number.isInteger(metadata.height) ||
    metadata.width <= 0 ||
    metadata.height <= 0
  ) {
    throw new Error(`${label} is not a nonzero PNG image.`);
  }
  if (width !== undefined && metadata.width !== width) {
    throw new Error(
      `${label} must be ${width}px wide; got ${metadata.width}px.`,
    );
  }
  if (height !== undefined && metadata.height !== height) {
    throw new Error(
      `${label} must be ${height}px high; got ${metadata.height}px.`,
    );
  }

  const margin = Math.max(
    2,
    Math.floor(Math.min(metadata.width, metadata.height) * 0.01),
  );
  const interiorWidth = metadata.width - margin * 2;
  const interiorHeight = metadata.height - margin * 2;
  if (interiorWidth <= 0 || interiorHeight <= 0) {
    throw new Error(`${label} is too small for interior image validation.`);
  }
  const interior = sharp(imagePath)
    .flatten({ background: '#ffffff' })
    .greyscale()
    .extract({
      left: margin,
      top: margin,
      width: interiorWidth,
      height: interiorHeight,
    });
  const statistics = await interior.clone().stats();
  const luminance = statistics.channels[0];
  const { data: pixels } = await interior.clone().raw().toBuffer({
    resolveWithObject: true,
  });
  const histogram = new Uint32Array(32);
  for (const pixel of pixels) histogram[pixel >> 3] += 1;
  const dominantPixels = Math.max(...histogram);
  const meaningfulCoverage = 1 - dominantPixels / pixels.length;
  const { data: grid } = await interior
    .clone()
    .resize(32, 20, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const gridMean = grid.reduce((sum, value) => sum + value, 0) / grid.length;
  const gridVariance =
    grid.reduce((sum, value) => sum + (value - gridMean) ** 2, 0) / grid.length;
  const gridStdev = Math.sqrt(gridVariance);
  if (
    !luminance ||
    statistics.entropy < 0.015 ||
    luminance.stdev < 2 ||
    meaningfulCoverage < 0.003 ||
    gridStdev < 1.5
  ) {
    throw new Error(
      `${label} appears blank or near-empty (interior entropy=${statistics.entropy.toFixed(4)}, luminance stdev=${(luminance?.stdev ?? 0).toFixed(4)}, meaningful coverage=${(meaningfulCoverage * 100).toFixed(3)}%, grid stdev=${gridStdev.toFixed(4)}).`,
    );
  }
  return metadata;
}

export async function commitStagedFileSet(entries) {
  if (entries.length === 0) return;
  const finalDirectory = path.dirname(entries[0].finalPath);
  if (
    entries.some(({ finalPath }) => path.dirname(finalPath) !== finalDirectory)
  ) {
    throw new Error('All staged store files must share one final directory.');
  }
  const backupDirectory = await mkdtemp(
    path.join(finalDirectory, '.store-assets-backup-'),
  );
  const backups = [];
  const installed = [];
  let preserveBackup = false;
  try {
    for (const { finalPath } of entries) {
      try {
        const metadata = await stat(finalPath);
        if (!metadata.isFile()) {
          throw new Error(
            `Existing output is not a regular file: ${finalPath}`,
          );
        }
      } catch (error) {
        if (error?.code === 'ENOENT') continue;
        throw error;
      }
      const backupPath = path.join(backupDirectory, path.basename(finalPath));
      await rename(finalPath, backupPath);
      backups.push({ backupPath, finalPath });
    }
    for (const { stagedPath, finalPath } of entries) {
      await rename(stagedPath, finalPath);
      installed.push(finalPath);
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const finalPath of [...installed].reverse()) {
      await rm(finalPath, { force: true }).catch((rollbackError) => {
        rollbackErrors.push(rollbackError);
      });
    }
    for (const { backupPath, finalPath } of [...backups].reverse()) {
      await rename(backupPath, finalPath).catch((rollbackError) => {
        rollbackErrors.push(rollbackError);
      });
    }
    if (rollbackErrors.length > 0) {
      preserveBackup = true;
      throw new AggregateError(
        [error, ...rollbackErrors],
        `Store output commit failed and rollback was incomplete. Recoverable backups remain in ${backupDirectory}.`,
      );
    }
    throw new Error(
      'Store output commit failed; existing files were restored.',
      {
        cause: error,
      },
    );
  } finally {
    if (!preserveBackup) {
      await rm(backupDirectory, { recursive: true, force: true });
    }
  }
}

export async function writeValidatedPng(
  outputPath,
  validation,
  writeTemporaryFile,
) {
  const temporaryPath = path.join(
    path.dirname(outputPath),
    `.${path.basename(outputPath)}.${process.pid}.${Date.now()}.tmp.png`,
  );
  try {
    await writeTemporaryFile(temporaryPath);
    const metadata = await validatePng(temporaryPath, validation);
    await rename(temporaryPath, outputPath);
    return metadata;
  } finally {
    await rm(temporaryPath, { force: true });
  }
}

export function formatError(error) {
  const lines = [];
  const seen = new Set();
  let current = error;
  while (current !== undefined && current !== null && !seen.has(current)) {
    seen.add(current);
    if (current instanceof Error) {
      lines.push(current.stack ?? `${current.name}: ${current.message}`);
      current = current.cause;
    } else {
      lines.push(String(current));
      break;
    }
  }
  return lines.join('\nCaused by:\n');
}
