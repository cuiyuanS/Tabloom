import { constants as fsConstants } from 'node:fs';
import { access, rename, rm, stat } from 'node:fs/promises';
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

  const flattened = sharp(imagePath).flatten({ background: '#ffffff' });
  const statistics = await flattened.clone().greyscale().stats();
  const luminance = statistics.channels[0];
  if (
    !luminance ||
    (statistics.entropy < 0.01 && luminance.stdev < 2) ||
    (luminance.max === luminance.min && luminance.stdev === 0)
  ) {
    throw new Error(
      `${label} appears blank or near-empty (entropy=${statistics.entropy.toFixed(4)}, luminance stdev=${(luminance?.stdev ?? 0).toFixed(4)}).`,
    );
  }
  return metadata;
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
