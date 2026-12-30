import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applyModern, careerRules, modernOptions, modernizeProfile } from '../src/desktop/modern.ts';
import { gameFolder, prepareProfile, profileHome } from '../src/desktop/historical.ts';

const value=(text:string,key:string)=>text.match(new RegExp('^'+key+' = (.*?)\\r?$','m'))?.[1];
async function home(t:import('node:test').TestContext) {
  const dir=await mkdtemp(join(tmpdir(),'touchline modern '));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  await mkdir(join(dir,'.local','share','touchline'),{recursive:true});
  return dir;
}

test('only options at the Bosman default change; comments, order and line ends stay',()=>{
  const input='# skin = classic|dark (Skin)\r\nskin = classic\r\n# own note\r\nsound = off\r\ngoal_difference = off # mine\r\n';
  const out=applyModern(input);
  assert.equal(value(out.text,'skin'),'dark');
  assert.ok(out.text.startsWith('# skin = classic|dark (Skin)\r\nskin = dark\r\n# own note\r\nsound = off\r\ngoal_difference = on # mine\r\n'));
  assert.ok(!/[^\r]\n/.test(out.text));
  const again=applyModern(out.text);
  assert.deepEqual(again.changed,[]);
  assert.equal(again.text,out.text);
});

test('unknown or duplicated choices are left to the player',()=>{
  const out=applyModern('skin = future\ntable_colours = off\ntable_colours = on\n');
  assert.deepEqual(out.kept.sort(),['skin','table_colours']);
  assert.equal(value(out.text,'skin'),'future');
});

test('the modern profile never touches career rules or reveals hidden information',()=>{
  const forbidden=['season','database','changing_rules','real_new_players','inflation','regen_fixes','no_attribute_masking',
    'show_ability','hidden_attributes','full_player_search','manage_any_team','save_folder','fitness_fix'];
  for(const key of forbidden)assert.ok(!modernOptions.some(o=>o.key===key),key);
  assert.equal(new Set(modernOptions.map(o=>o.key)).size,modernOptions.length);
});

test('new profiles start modern; existing ones change only on request, with a backup',async t=>{
  const root=profileHome(await home(t)), folder=gameFolder(root), path=join(folder,'settings.txt');
  await assert.rejects(modernizeProfile(root,folder),/não existe/);
  await prepareProfile(root);
  assert.equal(value(await readFile(path,'utf8'),'skin'),'dark');
  const old='season = 2001/02\nreal_new_players = off\nskin = classic\n';
  await writeFile(path,old);
  await writeFile(join(folder,'career.sav'),'career');
  await prepareProfile(root);
  assert.equal(await readFile(path,'utf8'),old);
  const result=await modernizeProfile(root,folder);
  assert.equal(result.changed.length,modernOptions.length);
  assert.equal(await readFile(result.backup!,'utf8'),old);
  const now=await readFile(path,'utf8');
  assert.equal(value(now,'real_new_players'),'off');
  assert.equal(await readFile(join(folder,'career.sav'),'utf8'),'career');
  assert.equal((await modernizeProfile(root,folder)).backup,null);
  assert.ok(!(await readdir(folder)).some(f=>f.startsWith('.settings-')));
});

test('only the rules that the user chose are set, for new profiles or on request',async t=>{
  assert.deepEqual(careerRules.map(o=>o.key).sort(),['first_season_tickets','inflation','managers_retire_later','regen_fixes','regen_fresh_skills']);
  const root=profileHome(await home(t)), folder=gameFolder(root), path=join(folder,'settings.txt');
  await prepareProfile(root);
  const fresh=await readFile(path,'utf8');
  for(const {key} of careerRules)assert.equal(value(fresh,key),'on',key);
  for(const key of ['no_dividends','fitness_fix','manager_style_fix'])assert.equal(value(fresh,key),undefined,key);
  const old='skin = classic\ninflation = off\nregen_fixes = off\nno_dividends = off\n';
  await writeFile(path,old);
  await prepareProfile(root);
  assert.equal(await readFile(path,'utf8'),old);
  const result=await modernizeProfile(root,folder,'codespace',careerRules);
  assert.equal(await readFile(result.backup!,'utf8'),old);
  const now=await readFile(path,'utf8');
  for(const {key} of careerRules)assert.equal(value(now,key),'on',key);
  assert.deepEqual([value(now,'skin'),value(now,'no_dividends')],['classic','off']);
  assert.deepEqual((await modernizeProfile(root,folder,'codespace',careerRules)).changed,[]);
});

test('an open session blocks the change',{skip:process.platform!=='linux'},async t=>{
  const root=profileHome(await home(t)), folder=gameFolder(root), path=join(folder,'settings.txt');
  await prepareProfile(root);
  await writeFile(path,'skin = classic\n');
  const holder=spawn('flock',[join(root,'..','remote.lock'),'sh','-c','echo ready; sleep 20'],{detached:true});
  try {
    await once(holder.stdout!,'data');
    await assert.rejects(modernizeProfile(root,folder),/Fecha o jogo/);
  } finally {process.kill(-holder.pid!);}
  assert.equal(await readFile(path,'utf8'),'skin = classic\n');
  await writeFile(join(folder,'.touchline-session.lock'),'');
  await assert.rejects(modernizeProfile(folder,folder,'desktop'),/Fecha o jogo/);
});

test('the npm command runs end to end',{skip:process.platform==='win32'},async t=>{
  const dir=await home(t), path=join(gameFolder(profileHome(dir)),'settings.txt');
  const run=()=>spawnSync(process.execPath,['src/desktop/historical.ts','modernize'],{env:{...process.env,HOME:dir},encoding:'utf8'});
  const missing=run();
  assert.equal(missing.status,1);
  assert.match(missing.stderr,/não existe/);
  await prepareProfile(profileHome(dir));
  await writeFile(path,'skin = classic\n');
  const done=run();
  assert.equal(done.status,0,done.stderr);
  assert.match(done.stdout,/Opções ativadas/);
  assert.equal(value(await readFile(path,'utf8'),'skin'),'dark');
});
