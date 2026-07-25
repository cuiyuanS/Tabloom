import { createHash } from 'node:crypto';

const PLACEHOLDER_PATTERN = /\{([A-Za-z][A-Za-z0-9]*)\}/g;
const PROTECTED_PATTERN =
  /https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|\{[A-Za-z][A-Za-z0-9]*\}|\b(?:Tabloom|GitHub|Chrome|Markdown|JSON)\b/g;

function isPlainObject(value) {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

/** Flattens a nested string catalog into dotted paths. */
export function flattenCatalog(catalog, prefix = '') {
  if (!isPlainObject(catalog))
    throw new TypeError('Catalog must be an object.');
  const result = {};
  for (const key of Object.keys(catalog).sort()) {
    if (prefix === '' && key === '_meta') continue;
    const value = catalog[key];
    const path = prefix === '' ? key : `${prefix}.${key}`;
    if (typeof value === 'string') {
      result[path] = value;
    } else if (isPlainObject(value)) {
      Object.assign(result, flattenCatalog(value, path));
    } else {
      throw new TypeError(
        `Catalog value at ${path} must be a string or object.`,
      );
    }
  }
  return result;
}

/** Restores a dotted-path catalog to its nested representation. */
export function unflattenCatalog(flatCatalog) {
  if (!isPlainObject(flatCatalog)) {
    throw new TypeError('Flat catalog must be an object.');
  }
  const result = {};
  for (const [path, value] of Object.entries(flatCatalog)) {
    if (typeof value !== 'string') {
      throw new TypeError(`Flat catalog value at ${path} must be a string.`);
    }
    const parts = path.split('.');
    let target = result;
    parts.forEach((part, index) => {
      if (!part)
        throw new TypeError(`Invalid empty catalog path segment: ${path}`);
      if (index === parts.length - 1) {
        if (Object.hasOwn(target, part)) {
          throw new TypeError(`Duplicate catalog path: ${path}`);
        }
        target[part] = value;
        return;
      }
      if (!Object.hasOwn(target, part)) target[part] = {};
      if (!isPlainObject(target[part])) {
        throw new TypeError(`Conflicting catalog path: ${path}`);
      }
      target = target[part];
    });
  }
  return result;
}

function stableValue(value) {
  if (Array.isArray(value)) return value.map(stableValue);
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, stableValue(value[key])]),
    );
  }
  return value;
}

/** Computes a stable hash for a serializable catalog. */
export function sourceHash(catalog) {
  return createHash('sha256')
    .update(JSON.stringify(stableValue(catalog)))
    .digest('hex');
}

function placeholderNames(value) {
  return [...value.matchAll(PLACEHOLDER_PATTERN)]
    .map((match) => match[1])
    .sort();
}

/** Validates translated key, value, and placeholder parity against a source catalog. */
export function assertCatalogParity(source, translated) {
  const sourceFlat = flattenCatalog(source);
  const translatedFlat = flattenCatalog(translated);
  const sourceKeys = Object.keys(sourceFlat);
  const translatedKeys = Object.keys(translatedFlat);

  for (const key of sourceKeys) {
    if (!Object.hasOwn(translatedFlat, key)) {
      throw new Error(`Missing catalog key: ${key}`);
    }
    if (translatedFlat[key].trim() === '') {
      throw new Error(`Empty catalog value: ${key}`);
    }
    const sourcePlaceholders = placeholderNames(sourceFlat[key]);
    const translatedPlaceholders = placeholderNames(translatedFlat[key]);
    if (sourcePlaceholders.join('\0') !== translatedPlaceholders.join('\0')) {
      throw new Error(
        `Placeholder mismatch at ${key}: expected ${sourcePlaceholders.join(', ')}, received ${translatedPlaceholders.join(', ')}`,
      );
    }
  }
  for (const key of translatedKeys) {
    if (!Object.hasOwn(sourceFlat, key)) {
      throw new Error(`Unexpected catalog key: ${key}`);
    }
  }
}

/** Replaces translation-sensitive tokens with stable markers. */
export function maskProtectedTokens(value) {
  const tokens = [];
  const markers = [];
  const text = value.replace(PROTECTED_PATTERN, (token) => {
    const marker = `__TABLOOM_TOKEN_${tokens.length}__`;
    tokens.push(token);
    markers.push(marker);
    return marker;
  });
  return { text, tokens, markers };
}

/** Restores protected markers and rejects damaged translator output. */
export function restoreProtectedTokens(value, tokens) {
  let result = value;
  tokens.forEach((token, index) => {
    const marker = `__TABLOOM_TOKEN_${index}__`;
    const occurrences = result.split(marker).length - 1;
    if (occurrences === 0)
      throw new Error(`Missing protected token: ${marker}`);
    if (occurrences > 1)
      throw new Error(`Duplicated protected token: ${marker}`);
    result = result.replace(marker, token);
  });
  if (/__TABLOOM_TOKEN_\d+__/.test(result)) {
    throw new Error('Unexpected protected token marker.');
  }
  return result;
}
