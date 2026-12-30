import { execFile as execFileCallback } from 'node:child_process';
import {
  cp,
  lstat,
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  truncate,
  writeFile,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { buildZip, collectZipEntries, entriesForPaths } from './zip-writer.mjs';
import { afterAll, describe, expect, it } from 'vitest';

const execFile = promisify(execFileCallback);
const hasSystemUnzip = await new Promise((resolve) => {
  execFileCallback('unzip', ['-v'], (error) => resolve(error === null));
});
const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const manifest = JSON.parse(
  await readFile(path.join(repositoryRoot, 'public', 'manifest.json'), 'utf8'),
);
const fixtureZipName = `tabloom-${manifest.version}-chrome-web-store.zip`;
const validatorPath = path.join(repositoryRoot, 'scripts/validate-release.mjs');
const fixtureRoot = await mkdtemp(
  path.join(os.tmpdir(), 'tabloom-release-test-'),
);

async function copyFixture(relativePath, targetRoot) {
  const source = path.join(repositoryRoot, relativePath);
  const target = path.join(targetRoot, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(source, target, { recursive: true });
}

async function createFixture() {
  const root = await mkdtemp(path.join(fixtureRoot, 'fixture-'));
  const sourceRoot = path.join(root, 'source');
  const distRoot = path.join(sourceRoot, 'dist');
  const publicRoot = path.join(root, 'public');
  const zipPath = path.join(publicRoot, 'release', fixtureZipName);
  await mkdir(sourceRoot, { recursive: true });
  await copyFixture('package.json', sourceRoot);
  await copyFixture('dist', sourceRoot);
  await copyFixture('docs/chrome-web-store/assets', sourceRoot);
  await copyFixture('docs/chrome-web-store/compositions', sourceRoot);
  await cp(distRoot, publicRoot, { recursive: true });
  await mkdir(path.join(publicRoot, 'store-assets'), { recursive: true });
  await writeFile(
    path.join(publicRoot, 'README.md'),
    [
      'https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb',
      'store-assets/01-command-center.png',
      'store-assets/02-tabs-and-highlights.png',
      'store-assets/03-complete-workflow.png',
      'store-assets/04-small-promo-tile-440x280.png',
      'store-assets/05-marquee-promo-tile-1400x560.png',
    ].join('\n'),
  );
  for (const asset of [
    '01-command-center.png',
    '02-tabs-and-highlights.png',
    '03-complete-workflow.png',
    '04-small-promo-tile-440x280.png',
    '05-marquee-promo-tile-1400x560.png',
  ]) {
    await cp(
      path.join(sourceRoot, 'docs/chrome-web-store/assets', asset),
      path.join(publicRoot, 'store-assets', asset),
    );
  }
  await mkdir(path.dirname(zipPath), { recursive: true });
  await createZip(distRoot, zipPath);
  return { root, sourceRoot, distRoot, publicRoot, zipPath };
}

async function createZip(directory, zipPath, additions = []) {
  // Mirror the zip CLI: the archive always contains the full dist tree, and
  // additions insert or replace those entries (used to inject stale files).
  const byName = new Map(
    (await collectZipEntries(directory)).map((entry) => [entry.name, entry]),
  );
  for (const entry of await entriesForPaths(directory, additions)) {
    byName.set(entry.name, entry);
  }
  await rm(zipPath, { force: true });
  await writeFile(zipPath, buildZip([...byName.values()]));
}

async function addRuleResource(fixture) {
  const manifestPath = path.join(fixture.distRoot, 'manifest.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest.declarative_net_request = {
    rule_resources: [
      { id: 'ruleset_1', enabled: true, path: 'rules/rules.json' },
    ],
  };
  const manifestSource = `${JSON.stringify(manifest, null, 2)}\n`;
  await writeFile(manifestPath, manifestSource);
  await mkdir(path.join(fixture.distRoot, 'rules'), { recursive: true });
  await writeFile(
    path.join(fixture.distRoot, 'rules/rules.json'),
    '[{"id":1,"action":{"type":"block"},"condition":{"urlFilter":"ads"}}]\n',
  );
  await writeFile(
    path.join(fixture.publicRoot, 'manifest.json'),
    manifestSource,
  );
}

async function writeFixtureManifest(fixture, update) {
  const manifestPath = path.join(fixture.distRoot, 'manifest.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  update(manifest);
  const manifestSource = `${JSON.stringify(manifest, null, 2)}\n`;
  await writeFile(manifestPath, manifestSource);
  await writeFile(
    path.join(fixture.publicRoot, 'manifest.json'),
    manifestSource,
  );
}

async function createStoredZip(
  zipPath,
  entryName,
  content,
  unixMode = 0o100644,
  options = {},
) {
  const name = Buffer.from(entryName, 'ascii');
  const data = Buffer.from(content, 'utf8');
  const {
    compressionMethod = 0,
    compressedSize = data.length,
    uncompressedSize = data.length,
  } = options;
  const localHeader = Buffer.alloc(30);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt16LE(compressionMethod, 8);
  localHeader.writeUInt32LE(compressedSize, 18);
  localHeader.writeUInt32LE(uncompressedSize, 22);
  localHeader.writeUInt16LE(name.length, 26);

  const centralHeader = Buffer.alloc(46);
  centralHeader.writeUInt32LE(0x02014b50, 0);
  centralHeader.writeUInt16LE(0x0314, 4);
  centralHeader.writeUInt16LE(20, 6);
  centralHeader.writeUInt16LE(compressionMethod, 10);
  centralHeader.writeUInt32LE(compressedSize, 20);
  centralHeader.writeUInt32LE(uncompressedSize, 24);
  centralHeader.writeUInt16LE(name.length, 28);
  centralHeader.writeUInt32LE((unixMode << 16) >>> 0, 38);

  const centralOffset = localHeader.length + name.length + data.length;
  const endOfCentralDirectory = Buffer.alloc(22);
  endOfCentralDirectory.writeUInt32LE(0x06054b50, 0);
  endOfCentralDirectory.writeUInt16LE(1, 8);
  endOfCentralDirectory.writeUInt16LE(1, 10);
  endOfCentralDirectory.writeUInt32LE(centralHeader.length + name.length, 12);
  endOfCentralDirectory.writeUInt32LE(centralOffset, 16);
  await writeFile(
    zipPath,
    Buffer.concat([
      localHeader,
      name,
      data,
      centralHeader,
      name,
      endOfCentralDirectory,
    ]),
  );
}

async function runValidator(fixture, args = [], environment = {}) {
  try {
    const result = await execFile('node', [validatorPath, ...args], {
      env: {
        ...process.env,
        TABLOOM_SOURCE_ROOT: fixture.sourceRoot,
        TABLOOM_DIST_ROOT: fixture.distRoot,
        TABLOOM_PUBLIC_ROOT: fixture.publicRoot,
        TABLOOM_ZIP_PATH: fixture.zipPath,
        ...environment,
      },
    });
    return { code: 0, ...result };
  } catch (error) {
    return {
      code: error.code ?? 1,
      stdout: error.stdout ?? '',
      stderr: error.stderr ?? '',
    };
  }
}

async function expectFailure(fixture, expected, args = ['--test-mode']) {
  const result = await runValidator(fixture, args);
  expect(result.code, result.stdout).not.toBe(0);
  expect(`${result.stdout}${result.stderr}`).toMatch(expected);
}

// The release validator extracts fixture archives with the system `unzip`
// binary used in Linux CI; Windows without unzip skips this suite explicitly.
describe.skipIf(!hasSystemUnzip)('release validation', { timeout: 60000 }, () => {
  it('accepts a valid controlled fixture and names every PNG', async () => {
    const fixture = await createFixture();
    const result = await runValidator(fixture, ['--test-mode']);
    expect(result.code, result.stderr).toBe(0);
    expect(result.stdout).toMatch(/01-command-center\.png/);
    expect(result.stdout).toMatch(/02-tabs-and-highlights\.png/);
    expect(result.stdout).toMatch(/03-complete-workflow\.png/);
    expect(result.stdout).toMatch(/04-small-promo-tile-440x280\.png/);
    expect(result.stdout).toMatch(/05-marquee-promo-tile-1400x560\.png/);
  });

  it('fails when the current options page is absent from dist', async () => {
    const fixture = await createFixture();
    await rm(path.join(fixture.distRoot, 'options.html'));
    await expectFailure(fixture, /options_ui\.page references a missing file/);
  });

  it('fails when a current WAR resource is absent from dist', async () => {
    const fixture = await createFixture();
    const manifest = JSON.parse(
      await readFile(path.join(fixture.distRoot, 'manifest.json'), 'utf8'),
    );
    const resource = manifest.web_accessible_resources[0].resources[0];
    await rm(path.join(fixture.distRoot, resource));
    await expectFailure(
      fixture,
      /web_accessible_resources\[0\]\.resources\[0\] references a missing file/,
    );
  });

  it('fails when a declarative rule resource is absent from dist', async () => {
    const fixture = await createFixture();
    await addRuleResource(fixture);
    await rm(path.join(fixture.distRoot, 'rules/rules.json'));
    await expectFailure(
      fixture,
      /declarative_net_request\.rule_resources\[0\]\.path references a missing file/,
      ['--test-mode', '--source-only'],
    );
  });

  it('fails when the ZIP omits a declared rule resource', async () => {
    const fixture = await createFixture();
    await addRuleResource(fixture);
    await rm(path.join(fixture.distRoot, 'rules/rules.json'));
    await createZip(fixture.distRoot, fixture.zipPath);
    await writeFile(
      path.join(fixture.distRoot, 'rules/rules.json'),
      '[{"id":1,"action":{"type":"block"},"condition":{"urlFilter":"ads"}}]\n',
    );
    await expectFailure(
      fixture,
      /Extracted ZIP declarative_net_request\.rule_resources\[0\]\.path references a missing file/,
    );
  });

  it('fails when a managed storage schema is absent from dist', async () => {
    const fixture = await createFixture();
    await writeFixtureManifest(fixture, (manifest) => {
      manifest.storage = { managed_schema: 'schemas/managed.json' };
    });
    await mkdir(path.join(fixture.distRoot, 'schemas'), { recursive: true });
    await writeFile(
      path.join(fixture.distRoot, 'schemas/managed.json'),
      '{"type":"object"}\n',
    );
    await rm(path.join(fixture.distRoot, 'schemas/managed.json'));
    await expectFailure(
      fixture,
      /storage\.managed_schema references a missing file/,
      ['--test-mode', '--source-only'],
    );
  });

  it('fails when the ZIP omits its managed storage schema', async () => {
    const fixture = await createFixture();
    await writeFixtureManifest(fixture, (manifest) => {
      manifest.storage = { managed_schema: 'schemas/managed.json' };
    });
    await mkdir(path.join(fixture.distRoot, 'schemas'), { recursive: true });
    await writeFile(
      path.join(fixture.distRoot, 'schemas/managed.json'),
      '{"type":"object"}\n',
    );
    await rm(path.join(fixture.distRoot, 'schemas/managed.json'));
    await createZip(fixture.distRoot, fixture.zipPath);
    await writeFile(
      path.join(fixture.distRoot, 'schemas/managed.json'),
      '{"type":"object"}\n',
    );
    await expectFailure(
      fixture,
      /Extracted ZIP storage\.managed_schema references a missing file/,
    );
  });

  it('fails when an array-valued theme image is absent', async () => {
    const fixture = await createFixture();
    await writeFixtureManifest(fixture, (manifest) => {
      manifest.theme = {
        images: {
          theme_frame: 'theme/frame.png',
          additional_backgrounds: ['theme/background.png'],
        },
      };
    });
    await mkdir(path.join(fixture.distRoot, 'theme'), { recursive: true });
    await writeFile(path.join(fixture.distRoot, 'theme/frame.png'), 'frame\n');
    await expectFailure(
      fixture,
      /theme\.images\.additional_backgrounds\[0\] references a missing file/,
      ['--test-mode', '--source-only'],
    );
  });

  it('rejects private directories in the public repository', async () => {
    for (const relativePath of [
      'private/secret.txt',
      'env/config.json',
      'docs/notes.txt',
      'Secrets/secret.txt',
      'SRC/entry.js',
      'NODE_MODULES/library.js',
    ]) {
      const fixture = await createFixture();
      const target = path.join(fixture.publicRoot, relativePath);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, 'private\n');
      await expectFailure(fixture, /forbidden private or source entry/);
    }
  });

  it('rejects private files anywhere in the public repository', async () => {
    for (const relativePath of [
      'leak.ts',
      'nested/leak.tsx',
      'nested/leak.map',
      'secret.pem',
      'nested/private.key',
      'nested/certificate.p12',
      'nested/certificate.pfx',
      '.env',
      'nested/.env.production',
      'nested/credentials.txt',
      'nested/secrets.json',
      'nested/id_rsa',
    ]) {
      const fixture = await createFixture();
      const target = path.join(fixture.publicRoot, relativePath);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, 'private\n');
      await expectFailure(fixture, /forbidden private or source entry/);
    }
  });

  it('rejects private ZIP entries before extraction', async () => {
    for (const relativePath of ['leak.ts', 'secret.pem']) {
      const fixture = await createFixture();
      await writeFile(path.join(fixture.distRoot, relativePath), 'private\n');
      await createZip(fixture.distRoot, fixture.zipPath, [relativePath]);
      await expectFailure(
        fixture,
        /ZIP contains a forbidden private or source entry/,
      );
    }
  });

  it('rejects extra and stale files present only in the ZIP', async () => {
    for (const relativePath of ['extra.js', 'assets/old-hash.js']) {
      const fixture = await createFixture();
      const extraPath = path.join(fixture.distRoot, relativePath);
      await mkdir(path.dirname(extraPath), { recursive: true });
      await writeFile(extraPath, 'stale\n');
      await createZip(fixture.distRoot, fixture.zipPath, [relativePath]);
      await rm(extraPath);
      await expectFailure(fixture, /ZIP file set does not match dist/);
    }
  });

  it('rejects ZIP build content that differs from dist', async () => {
    const fixture = await createFixture();
    const popupPath = path.join(fixture.distRoot, 'popup.html');
    const originalPopup = await readFile(popupPath);
    await writeFile(popupPath, '<main>modified archive only</main>\n');
    await createZip(fixture.distRoot, fixture.zipPath);
    await writeFile(popupPath, originalPopup);
    await expectFailure(
      fixture,
      /ZIP build file does not match dist: popup\.html/,
    );
  });

  it('rejects mismatched local and central ZIP sizes', async () => {
    const fixture = await createFixture();
    const archive = await readFile(fixture.zipPath);
    archive.writeUInt32LE(archive.readUInt32LE(22) + 1, 22);
    await writeFile(fixture.zipPath, archive);
    await expectFailure(fixture, /mismatched local and central headers/);
  });

  it('rejects declared-zero and large deflate compression ratios', async () => {
    for (const sizes of [
      { compressedSize: 0, uncompressedSize: 1 },
      { compressedSize: 1, uncompressedSize: 100 * 1024 * 1024 },
    ]) {
      const fixture = await createFixture();
      await createStoredZip(fixture.zipPath, 'manifest.json', 'x', 0o100644, {
        compressionMethod: 8,
        ...sizes,
      });
      await expectFailure(fixture, /unsafe compression ratio/);
    }
  });

  it('rejects archives larger than the release limit before reading', async () => {
    const fixture = await createFixture();
    await truncate(fixture.zipPath, 64 * 1024 * 1024 + 1);
    await expectFailure(fixture, /exceeds the allowed 64 MiB/);
  });

  it('retains ZIP traversal protection', async () => {
    const fixture = await createFixture();
    await createStoredZip(fixture.zipPath, '../outside.txt', 'outside\n');
    await expectFailure(fixture, /ZIP contains path traversal/);
  });

  // Creating symlinks on Windows needs elevated privileges, so this check
  // runs on Linux CI only.
  it('retains ZIP symlink protection', { skip: process.platform === 'win32' }, async () => {
    const symlinkFixture = await createFixture();
    await symlink('manifest.json', path.join(symlinkFixture.distRoot, 'link'));
    await writeFile(
      symlinkFixture.zipPath,
      buildZip(await collectZipEntries(symlinkFixture.distRoot)),
    );
    await expectFailure(symlinkFixture, /ZIP symbolic links are forbidden/);
    expect(
      (
        await lstat(path.join(symlinkFixture.distRoot, 'link'))
      ).isSymbolicLink(),
    ).toBe(true);
  });

  it('rejects arbitrary and stale public files', async () => {
    for (const relativePath of [
      'components/App.jsx',
      'stray.mjs',
      'stray.py',
      'assets/old-hash.js',
    ]) {
      const fixture = await createFixture();
      const target = path.join(fixture.publicRoot, relativePath);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, 'stale\n');
      await expectFailure(fixture, /unexpected public file/);
    }
  });

  it('rejects public build content that differs from dist', async () => {
    const fixture = await createFixture();
    await writeFile(path.join(fixture.publicRoot, 'manifest.json'), '{}\n');
    await expectFailure(fixture, /does not match dist/);
  });

  it('rejects a same-size public release ZIP with different content', async () => {
    const fixture = await createFixture();
    const validatedZip = path.join(fixture.root, 'validated.zip');
    await cp(fixture.zipPath, validatedZip);
    const publicArchive = await readFile(fixture.zipPath);
    publicArchive[0] ^= 0xff;
    await writeFile(fixture.zipPath, publicArchive);
    fixture.zipPath = validatedZip;
    await expectFailure(
      fixture,
      /Public release ZIP does not match validated ZIP/,
    );
  });

  it('rejects an oversized public release ZIP before reading it', async () => {
    const fixture = await createFixture();
    const validatedZip = path.join(fixture.root, 'validated.zip');
    await cp(fixture.zipPath, validatedZip);
    await truncate(fixture.zipPath, 64 * 1024 * 1024 + 1);
    fixture.zipPath = validatedZip;
    await expectFailure(
      fixture,
      /Public release ZIP exceeds the allowed 64 MiB/,
    );
  });

  it('expands safe WAR wildcard resources', async () => {
    const fixture = await createFixture();
    const manifestPath = path.join(fixture.distRoot, 'manifest.json');
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    manifest.web_accessible_resources[0].resources = ['assets/*.js'];
    const manifestSource = `${JSON.stringify(manifest, null, 2)}\n`;
    await writeFile(manifestPath, manifestSource);
    await writeFile(
      path.join(fixture.publicRoot, 'manifest.json'),
      manifestSource,
    );
    await createZip(fixture.distRoot, fixture.zipPath);

    const result = await runValidator(fixture, ['--test-mode']);
    expect(result.code, result.stderr).toBe(0);
  });

  it('ignores inherited path overrides outside explicit test mode', async () => {
    const fixture = await createFixture();
    const hostileRoot = path.join(fixture.root, 'hostile');
    const result = await runValidator(fixture, ['--source-only'], {
      TABLOOM_SOURCE_ROOT: path.join(hostileRoot, 'source'),
      TABLOOM_DIST_ROOT: path.join(hostileRoot, 'dist'),
      TABLOOM_PUBLIC_ROOT: path.join(hostileRoot, 'public'),
      TABLOOM_ZIP_PATH: path.join(hostileRoot, 'tabloom.zip'),
    });
    expect(result.code, result.stderr).toBe(0);
    expect(result.stdout).toContain('Release source validation passed:');
    expect(result.stdout).toContain('01-command-center.png');
    expect(result.stdout).toContain('02-tabs-and-highlights.png');
    expect(result.stdout).toContain('03-complete-workflow.png');
    expect(result.stdout).toContain('04-small-promo-tile-440x280.png');
    expect(result.stdout).toContain('05-marquee-promo-tile-1400x560.png');
    expect(result.stdout).toContain(
      `manifest version ${manifest.version}`,
    );
  });
});

afterAll(async () => {
  await rm(fixtureRoot, { recursive: true, force: true });
});
