import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, symlink, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkCareers, checkSettings, gameFolder, prepareProfile, profileHome } from '../src/desktop/historical.ts';

async function temporaryHome(t:import('node:test').TestContext) {
  const home=await mkdtemp(join(tmpdir(),'timeline test '));
  t.after(()=>rm(home,{recursive:true,force:true}));
  await mkdir(join(home,'.local','share','touchline'),{recursive:true});
  return home;
}
test('first launch isolates native settings and preserves both the normal and historical careers',async t=>{
  const home=await temporaryHome(t),profile=profileHome(home);
  const original=gameFolder(home), folder=gameFolder(profile);
  await mkdir(original);
  await writeFile(join(original,'settings.txt'),'real_new_players = off');
  await writeFile(join(original,'career.sav'),'normal');
  assert.deepEqual(await prepareProfile(profile),{created:true,changed:[]});
  const settings=join(folder,'settings.txt');
  const data=await readFile(settings,'utf8');
  for(const line of ['season = 2001/02','database = 3.9.60','changing_rules = on','real_new_players = on','squad_views = on','save_backups = on'])
    assert.ok(data.split('\n').includes(line));
  if(process.platform!=='win32')assert.equal((await stat(settings)).mode&0o777,0o600);
  assert.ok(data.includes('save_folder = '+folder+'\n'));
  assert.deepEqual(await checkSettings(profile),[]);
  assert.deepEqual(await checkCareers(profile),[]);
  const adjusted=data.replace('real_new_players = on','real_new_players = off');
  await writeFile(settings,adjusted);
  await writeFile(join(folder,'career.sav'),'historical');
  assert.deepEqual(await prepareProfile(profile),{created:false,changed:['real_new_players']});
  assert.equal(await readFile(settings,'utf8'),adjusted);
  assert.equal(await readFile(join(original,'settings.txt'),'utf8'),'real_new_players = off');
  assert.equal(await readFile(join(original,'career.sav'),'utf8'),'normal');
  assert.match((await checkCareers(profile))[0],/incompleta/);
  assert.equal(await readFile(join(folder,'career.sav'),'utf8'),'historical');
});
test('historical setup refuses a link to the normal home', {skip:process.platform==='win32'},async t=>{
  const home=await temporaryHome(t);
  await symlink(home,profileHome(home));
  await assert.rejects(prepareProfile(profileHome(home)),/inválida/);
});

test('existing historical profile settings are not silently migrated or overwritten',async t=>{
  const home=await temporaryHome(t),profile=profileHome(home);
  const folder=gameFolder(profile);
  await mkdir(folder,{recursive:true});
  const settings=join(folder,'settings.txt');
  const previous='season = 2001/02\ndatabase = 3.9.60\nchanging_rules = on\nreal_new_players = on\nsquad_views = on\nsave_backups = on\n';
  await writeFile(settings,previous);
  assert.deepEqual(await checkSettings(profile),['save_folder']);
  assert.deepEqual(await prepareProfile(profile),{created:false,changed:['save_folder']});
  assert.equal(await readFile(settings,'utf8'),previous);
});

test('read-only diagnostics do not create an uninitialized profile',async t=>{
  const home=await temporaryHome(t),profile=profileHome(home);
  assert.ok((await checkSettings(profile)).includes('save_folder'));
  assert.deepEqual(await checkCareers(profile),[]);
  await assert.rejects(stat(profile),{code:'ENOENT'});
});
