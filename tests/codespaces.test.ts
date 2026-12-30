import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const linux64 = process.platform === 'linux' && process.arch === 'x64';
const launcher = 'scripts/bosman-codespace.sh';

test('default start launches Bosman only; synthetic web demo is opt-in', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(pkg.scripts.start, 'bash scripts/bosman-codespace.sh');
  assert.match(pkg.scripts['demo:web'], /scripts\/serve\.mjs/);
  assert.doesNotMatch(readFileSync(launcher, 'utf8'), /demo:web|scripts\/serve\.mjs/);
});

test('shell entrypoints pass bash syntax validation', { skip: !linux64 }, () => {
  for (const script of [launcher, 'scripts/bosman-setup.sh', 'scripts/bosman-provision.sh']) {
    const run = spawnSync('bash', ['-n', script], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
  }
});

test('missing AppImage fails closed with setup instructions and no fallback', { skip: !linux64 }, () => {
  const home = mkdtempSync(join(tmpdir(), 'touchline-remote-'));
  try {
    const run = spawnSync('bash', [launcher], {
      env: { ...process.env, HOME: home, BOSMAN_APPIMAGE: join(home, 'missing.AppImage') },
      encoding: 'utf8', timeout: 5000,
    });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /AppImage missing or not executable/);
    assert.match(run.stderr, /docs\/CODESPACES.md/);
    assert.doesNotMatch(run.stdout, /localhost:6080/);
  } finally { rmSync(home, { recursive: true, force: true }); }
});

test('unverified executable is rejected without running it, even at a path with spaces', { skip: !linux64 }, () => {
  const home = mkdtempSync(join(tmpdir(), 'touchline-remote-'));
  try {
    const image = join(home, 'wrong file.AppImage');
    const marker = join(home, 'ran');
    writeFileSync(image, '#!/bin/sh\ntouch "$HOME/ran"\n', { mode: 0o700 });
    const run = spawnSync('bash', [launcher], {
      env: { ...process.env, HOME: home, BOSMAN_APPIMAGE: image },
      encoding: 'utf8', timeout: 5000,
    });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /SHA-256 mismatch/);
    assert.equal(existsSync(marker), false);
    assert.doesNotMatch(run.stdout, /localhost:6080/);
  } finally { rmSync(home, { recursive: true, force: true }); }
});

test('private provisioning refuses to overwrite a different existing file', { skip: !linux64 }, () => {
  const home = mkdtempSync(join(tmpdir(), 'touchline-remote-'));
  try {
    const dir = join(home, '.local', 'opt', 'touchline');
    mkdirSync(dir, { recursive: true });
    const file = join(dir, 'CM0102-Bosman-Edition-0.9.0-x86_64.AppImage');
    writeFileSync(file, 'previous private file');
    const run = spawnSync('bash', ['scripts/bosman-provision.sh'], {
      env: { ...process.env, HOME: home }, encoding: 'utf8', timeout: 5000,
    });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /refusing to overwrite/);
    assert.equal(readFileSync(file, 'utf8'), 'previous private file');
  } finally { rmSync(home, { recursive: true, force: true }); }
});
