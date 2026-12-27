import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { once } from 'node:events';
import { inventorySaveFolder, launchExistingGame, resolveGameExecutable, saveFolder } from '../src/desktop/bosman.ts';

test('documented installed-game save locations can be supplied explicitly', () => {
  assert.equal(saveFolder('win32','home','app-data'),join('app-data','cm0102'));
  assert.equal(saveFolder('darwin','home'),join('home','Library','Application Support','cm0102'));
  assert.equal(saveFolder('linux','home'),join('home','.local','share','cm0102'));
  assert.throws(() => saveFolder('win32','home',''),/APPDATA/);
});

test('inventory is read-only and excludes subdirectories', async () => {
  const folder = await mkdtemp(join(tmpdir(),'tl-bosman-'));
  try {
    await writeFile(join(folder,'fictional-save.dat'),'synthetic test data');
    await mkdir(join(folder,'subfolder'));
    const files = await inventorySaveFolder(folder);
    assert.deepEqual(files.map(f=>f.name),['fictional-save.dat']);
    assert.equal(files[0].size,19);
    assert.equal(await readFile(join(folder,'fictional-save.dat'),'utf8'),'synthetic test data');
    await assert.rejects(resolveGameExecutable(folder),/regular file/);
    await assert.rejects(resolveGameExecutable(join(folder,'not-present')));
  } finally { await rm(folder,{recursive:true,force:true}); }
});

test('launches an explicitly supplied local executable without a shell', async () => {
  if(process.platform === 'win32') return; // Windows uses the same spawn adapter; test fixture is POSIX.
  const folder = await mkdtemp(join(tmpdir(),'tl-launch-'));
  try {
    const path = join(folder,'fictional test launcher');
    const output = join(folder,'launched.txt');
    await writeFile(path,'#!/bin/sh\nprintf launched > launched.txt\n', {mode:0o700});
    const child = await launchExistingGame(path);
    const [code] = await once(child,'exit');
    assert.equal(code,0);
    assert.equal(await readFile(output,'utf8'),'launched');
  } finally { await rm(folder,{recursive:true,force:true}); }
});
