import assert from 'node:assert/strict';
import { execFile as execFileCallback } from 'node:child_process';
import {
  cp,
  lstat,
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFile = promisify(execFileCallback);
const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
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
  const zipPath = path.join(root, 'tabloom.zip');
  await mkdir(sourceRoot, { recursive: true });
  await copyFixture('package.json', sourceRoot);
  await copyFixture('dist', sourceRoot);
  await copyFixture('docs/chrome-web-store/assets', sourceRoot);
  await copyFixture('docs/chrome-web-store/compositions', sourceRoot);
  await mkdir(path.join(publicRoot, 'store-assets'), { recursive: true });
  await writeFile(
    path.join(publicRoot, 'README.md'),
    [
      'https://chromewebstore.google.com/detail/ljhcfhoahkhngdmgpgpldaacdgimifbh?utm_source=item-share-cb',
      'store-assets/01-command-center.png',
      'store-assets/02-tabs-and-highlights.png',
      'store-assets/03-complete-workflow.png',
    ].join('\n'),
  );
  for (const asset of [
    '01-command-center.png',
    '02-tabs-and-highlights.png',
    '03-complete-workflow.png',
  ]) {
    await cp(
      path.join(sourceRoot, 'docs/chrome-web-store/assets', asset),
      path.join(publicRoot, 'store-assets', asset),
    );
  }
  await writeFile(path.join(publicRoot, 'app.js'), 'export {};\n');
  await writeFile(path.join(publicRoot, 'app.css'), 'body {}\n');
  await writeFile(path.join(publicRoot, 'page.html'), '<main></main>\n');
  await writeFile(path.join(publicRoot, 'data.json'), '{}\n');
  await createZip(distRoot, zipPath);
  return { root, sourceRoot, distRoot, publicRoot, zipPath };
}

async function createZip(directory, zipPath, additions = []) {
  await rm(zipPath, { force: true });
  await execFile('zip', ['-q', '-r', zipPath, '.'], { cwd: directory });
  for (const addition of additions) {
    await execFile('zip', ['-q', zipPath, addition], { cwd: directory });
  }
}

async function createStoredZip(
  zipPath,
  entryName,
  content,
  unixMode = 0o100644,
) {
  const name = Buffer.from(entryName, 'ascii');
  const data = Buffer.from(content, 'utf8');
  const localHeader = Buffer.alloc(30);
  localHeader.writeUInt32LE(0x04034b50, 0);
  localHeader.writeUInt16LE(20, 4);
  localHeader.writeUInt32LE(data.length, 18);
  localHeader.writeUInt32LE(data.length, 22);
  localHeader.writeUInt16LE(name.length, 26);

  const centralHeader = Buffer.alloc(46);
  centralHeader.writeUInt32LE(0x02014b50, 0);
  centralHeader.writeUInt16LE(0x0314, 4);
  centralHeader.writeUInt16LE(20, 6);
  centralHeader.writeUInt32LE(data.length, 20);
  centralHeader.writeUInt32LE(data.length, 24);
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
  assert.notEqual(result.code, 0, result.stdout);
  assert.match(`${result.stdout}${result.stderr}`, expected);
}

test('release validation rejects known artifact and publication bypasses', async (t) => {
  await t.test(
    'accepts a valid controlled fixture and names every PNG',
    async () => {
      const fixture = await createFixture();
      const result = await runValidator(fixture, ['--test-mode']);
      assert.equal(result.code, 0, result.stderr);
      assert.match(result.stdout, /01-command-center\.png/);
      assert.match(result.stdout, /02-tabs-and-highlights\.png/);
      assert.match(result.stdout, /03-complete-workflow\.png/);
    },
  );

  await t.test(
    'fails when the current options page is absent from dist',
    async () => {
      const fixture = await createFixture();
      await rm(path.join(fixture.distRoot, 'options.html'));
      await expectFailure(
        fixture,
        /options_ui\.page references a missing file/,
      );
    },
  );

  await t.test(
    'fails when a current WAR resource is absent from dist',
    async () => {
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
    },
  );

  await t.test(
    'rejects private directories in the public repository',
    async () => {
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
    },
  );

  await t.test(
    'rejects private files anywhere in the public repository',
    async () => {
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
    },
  );

  await t.test('rejects private ZIP entries before extraction', async () => {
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

  await t.test('retains ZIP traversal and symlink protections', async () => {
    const fixture = await createFixture();
    await createStoredZip(fixture.zipPath, '../outside.txt', 'outside\n');
    await expectFailure(fixture, /ZIP contains path traversal/);

    const symlinkFixture = await createFixture();
    await symlink('manifest.json', path.join(symlinkFixture.distRoot, 'link'));
    await execFile('zip', ['-q', '-y', symlinkFixture.zipPath, 'link'], {
      cwd: symlinkFixture.distRoot,
    });
    await expectFailure(symlinkFixture, /ZIP symbolic links are forbidden/);
    assert.equal(
      (
        await lstat(path.join(symlinkFixture.distRoot, 'link'))
      ).isSymbolicLink(),
      true,
    );
  });

  await t.test(
    'ignores inherited path overrides outside explicit test mode',
    async () => {
      const fixture = await createFixture();
      const result = await runValidator(fixture, [], {
        TABLOOM_SOURCE_ROOT: fixture.sourceRoot,
        TABLOOM_DIST_ROOT: fixture.distRoot,
        TABLOOM_PUBLIC_ROOT: fixture.publicRoot,
        TABLOOM_ZIP_PATH: fixture.zipPath,
      });
      assert.notEqual(result.code, 0, result.stdout);
      assert.match(
        `${result.stdout}${result.stderr}`,
        /\/Users\/cui\/work\/Tabloom\/release\/tabloom-0\.1\.2-chrome-web-store\.zip/,
      );
    },
  );
});

test.after(async () => {
  await rm(fixtureRoot, { recursive: true, force: true });
});
