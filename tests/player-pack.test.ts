import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validatePack } from '../src/data/player-pack.ts';
import { importPack, parseRows, planImport, report, samePerson } from '../src/desktop/import-pack.ts';

const example=async()=>JSON.parse(await readFile('examples/player-pack-fictional.json','utf8'));
const people='row\tname\tborn\tfirst_name\tsecond_name\tcommon_name\n';
/** Stand-in for the official editor: answers searches and "creates" a folder. */
function fakeEditor(o:{existing?:string;clubs?:string;keepOut?:boolean}={}) {
  const calls:string[][]=[];
  const run=async(args:string[])=>{
    calls.push(args);
    if(args.includes('--tables'))return 'table rows record from\nnation    2  nation  table id 4\n';
    if(args.includes('--dump'))return '# nation 0\nid\t0\nname\tSpain\n# nation 1\nid\t1\nname\tPortugal\nsecond_name\tPortugal\n';
    if(args.includes('--create')) {
      if(args.includes('--out')){await mkdir(args[args.indexOf('--out')+1]);await writeFile(join(args[args.indexOf('--out')+1],'index.dat'),'x');}
      return '';
    }
    if(args[args.indexOf('--search')+1]==='team')
      return 'row\tname\n'+(o.clubs??(args.some(a=>a.includes('Coimbra'))?'159\tAssociação Académica de Coimbra\n':'1194\tSport Lisboa e Benfica\n'));
    const made=args[args.indexOf('--database')+1].endsWith('data')&&!o.keepOut;
    return people+(o.existing??'')+(made?'900\tEnsaio\t1981-03-02\tEnsaio\tTouchline\t\n901\tBalizinha\t1983-11-20\tBaliza\tFictícia\tBalizinha\n':'');
  };
  return {run,calls};
}
async function folder(t:import('node:test').TestContext) {
  const dir=await mkdtemp(join(tmpdir(),'touchline pack '));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  return join(dir,'Databases');
}

test('the fictional example is a valid pack; bad packs are refused with a reason',async()=>{
  const good=await example();
  assert.equal(validatePack(good).players.length,2);
  const bad=async(change:(p:any)=>void,reason:RegExp)=>{const p=await example();change(p);assert.throws(()=>validatePack(p),reason);};
  await bad(p=>{delete p.authorisation;},/authorisation/);
  await bad(p=>{p.id='../fora';},/id inválido/);
  await bad(p=>{p.players[0].born='1981-02-30';},/data de nascimento/);
  await bad(p=>{p.players[0].potentialAbility=100;},/potencial/);
  await bad(p=>{p.players[0].firstName='Ğ';},/não consegue mostrar/);
  await bad(p=>{p.players[0].club='A|B';},/nome inválido/);
  await bad(p=>{p.players[0].ratings={passing:20};},/posição/);
  await bad(p=>{p.players[0].ratings.inflation=3;},/desconhecido/);
  await bad(p=>{p.players[1]={...p.players[0],id:'outro'};},/repetido/);
});

test('people are matched by birth date and name, accents ignored',async()=>{
  const player=(await example()).players[1];
  const row=(r:object)=>({row:'1',name:'',born:'1983-11-20',first_name:'',second_name:'',common_name:'',...r});
  assert.ok(samePerson(player,row({first_name:'BALIZA',second_name:'Ficticia'})));
  assert.ok(samePerson(player,row({first_name:'Outro',second_name:'Nome',common_name:'balizinha'})));
  assert.ok(!samePerson(player,row({first_name:'Baliza',second_name:'Diferente'})));
  assert.ok(!samePerson(player,row({born:'1983-11-21',first_name:'Baliza',second_name:'Fictícia'})));
});

test('an existing person is skipped and an unknown club stops the whole import',async t=>{
  const pack=validatePack(await example());
  const known=fakeEditor({existing:'7\tEnsaio\t1981-03-02\tEnsaio\tTouchline\t\n'});
  const plan=await planImport(pack,known.run,['--database','x']);
  assert.deepEqual(plan.existing.map(e=>e.row),['7']);
  assert.equal(plan.ready.length,1);
  const databases=await folder(t), missing=fakeEditor({clubs:''});
  const result=await importPack({pack,run:missing.run,schema:'s',database:'x',databases,write:true});
  assert.equal(result.plan.problems.length,2);
  assert.ok(!missing.calls.some(c=>c.includes('--create')));
  assert.match(report(result,true),/clube não encontrado/);
  await assert.rejects(readdir(databases),{code:'ENOENT'});
});

test('a database is published once, only after verification, and a check leaves nothing',async t=>{
  const pack=validatePack(await example()), databases=await folder(t), editor=fakeEditor();
  const o={pack,run:editor.run,schema:'s',database:'x',databases};
  assert.equal((await importPack({...o,write:false})).written,false);
  await assert.rejects(readdir(databases),{code:'ENOENT'});
  await assert.rejects(importPack({...o,run:fakeEditor({keepOut:true}).run,write:true}),/verificação final/);
  assert.deepEqual(await readdir(databases),[]);
  const done=await importPack({...o,write:true});
  assert.equal(done.written,true);
  assert.match(report(done,true),/2001\/02/);
  assert.deepEqual(await readdir(databases),['touchline-ensaio-ficticio']);
  assert.deepEqual((await readdir(join(databases,'..'))),['Databases']);
  await assert.rejects(importPack({...o,write:true}),/já existe/);
  const create=editor.calls.find(c=>c.includes('--create'))!;
  assert.ok(create.includes('nation=1')&&create.includes('club=1194')&&create.includes('determination=18'));
  assert.equal(create[create.indexOf('determination=18')-2],'staff');
});

test('unexpected editor output is refused',()=>{
  assert.throws(()=>parseRows('erro'),/inesperada/);
  assert.throws(()=>parseRows('row\tname\n1\n'),/inesperada/);
});
