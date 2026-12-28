import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { desktopProfile, desktopGameEnv, prepareDesktop } from '../src/desktop/windows.ts';
import { checkSettings, checkCareers } from '../src/desktop/historical.ts';

test('desktop profile shares the native historical defaults and never changes the regular career',async t=>{
  const local=await mkdtemp(join(tmpdir(),'touchline desktop '));
  t.after(()=>rm(local,{recursive:true,force:true}));
  const normal=join(local,'cm0102');
  await mkdir(normal);
  await writeFile(join(normal,'career.sav'),'normal career');
  const root=desktopProfile(local);
  assert.deepEqual(await prepareDesktop(root),{created:true,changed:[]});
  const settings=await readFile(join(root,'settings.txt'),'utf8');
  assert.match(settings,/real_new_players = on/);
  assert.match(settings,/changing_rules = on/);
  assert.ok(settings.includes('save_folder = '+(process.platform==='win32'?root.replaceAll('\\','/'):root)));
  assert.deepEqual(await checkSettings(root,'desktop'),[]);
  assert.deepEqual(await checkCareers(root,'desktop'),[]);
  await writeFile(join(root,'settings.txt'),settings.replace('changing_rules = on','changing_rules = off'));
  assert.deepEqual(await prepareDesktop(root),{created:false,changed:['changing_rules']});
  assert.equal(await readFile(join(normal,'career.sav'),'utf8'),'normal career');
  assert.equal(await readFile(join(root,'settings.txt'),'utf8'),settings.replace('changing_rules = on','changing_rules = off'));
});
test('desktop environment override is child-only and diagnoses missing profile without creating it',async t=>{
  const local=await mkdtemp(join(tmpdir(),'touchline desktop '));
  t.after(()=>rm(local,{recursive:true,force:true}));
  const root=desktopProfile(local);
  const parent={RECOMP_USER_DIR:'normal',OTHER:'preserved'};
  assert.deepEqual(desktopGameEnv(root,parent),{RECOMP_USER_DIR:root.replaceAll('\\','/'),OTHER:'preserved'});
  assert.equal(parent.RECOMP_USER_DIR,'normal');
  assert.ok((await checkSettings(root,'desktop')).includes('save_folder'));
  await assert.rejects(stat(root),{code:'ENOENT'});
  assert.throws(()=>desktopProfile('relative'),/LOCALAPPDATA/);
});
