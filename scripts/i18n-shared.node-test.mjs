import assert from 'node:assert/strict';
import test from 'node:test';

import {
  assertCatalogParity,
  flattenCatalog,
  maskProtectedTokens,
  restoreProtectedTokens,
  sourceHash,
  unflattenCatalog,
} from './i18n-shared.mjs';

test('protects placeholders, brands, formats, URLs, and email addresses', () => {
  const source =
    'Open {title} in Tabloom, export JSON at https://example.com or mail help@example.com';
  const masked = maskProtectedTokens(source);

  assert.equal(restoreProtectedTokens(masked.text, masked.tokens), source);
  assert.doesNotMatch(
    masked.text,
    /\{title\}|Tabloom|JSON|https:|help@example\.com/,
  );
});

test('rejects missing keys and changed placeholders', () => {
  assert.throws(
    () =>
      assertCatalogParity(
        { title: 'Delete {title}', count: '{count} records' },
        { title: 'Supprimer {name}' },
      ),
    /missing.*count|placeholder.*title/i,
  );
});

test('rejects empty and unexpected translated leaves', () => {
  assert.throws(
    () =>
      assertCatalogParity({ title: 'Title' }, { title: '', extra: 'Extra' }),
    /empty.*title|unexpected.*extra/i,
  );
});

test('source hashes are stable across object key order', () => {
  assert.equal(
    sourceHash({ a: 'A', nested: { b: 'B' } }),
    sourceHash({ nested: { b: 'B' }, a: 'A' }),
  );
});

test('flattening round-trips serializable catalogs', () => {
  const catalog = {
    languageControl: 'Language',
    popup: { grouped: 'Grouped {tabs} tabs into {groups} groups' },
  };

  assert.deepEqual(unflattenCatalog(flattenCatalog(catalog)), catalog);
});

test('rejects missing and duplicated protected markers', () => {
  const masked = maskProtectedTokens('Open {title} in Tabloom');
  assert.throws(
    () =>
      restoreProtectedTokens(
        masked.text.replace(masked.markers[0], ''),
        masked.tokens,
      ),
    /missing protected token/i,
  );
  assert.throws(
    () =>
      restoreProtectedTokens(
        `${masked.text} ${masked.markers[0]}`,
        masked.tokens,
      ),
    /duplicated protected token/i,
  );
});
