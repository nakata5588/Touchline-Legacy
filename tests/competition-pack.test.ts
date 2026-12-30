import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildFormats, formatsText, parseCheck, parseRules, validateCompetitionPack } from '../src/data/competition-pack.ts';
import { importFormats, reportFormats } from '../src/desktop/import-formats.ts';

const columns=('id season nation comp_file comp tier name clubs up down subs_used bench playoffs split format clubs_text up_text down_text '+
  'subs_used_text bench_text playoffs_text split_text format_text real_season foreign work_permit registration windows notes sources').split(' ');
/** Invented rules table: 2001 to 2019, with a play-off in both divisions from 2005 and a known bench only in 2019. */
function rules() {
  const rows:string[][]=[];
  const add=(v:Record<string,string>)=>rows.push(columns.map(c=>v[c]??'na'));
  for(let season=2001;season<=2019;season++) {
    const late=season>=2005;
    for(const [file,up,down] of [['por_prm','na','3'],['por_second','3','2']])
      add({id:file+season,season:String(season),comp_file:file,name:file==='por_prm'?'Liga A':'Liga B',clubs:'18',up,down,subs_used:'3',bench:season===2019?'7':'unknown',
        playoffs:late?'text':'na',playoffs_text:late?'16th plays off':'n/a',down_text:late&&file==='por_prm'?down+' and a play-off':down});
  }
  add({id:'outra',season:'2001',comp_file:'eng_prm',clubs:'20'});
  return '#bosman-rules\t1\t'+rows.length+'\n'+[columns,...rows].map(r=>r.join('\t')).join('\n')+'\n';
}
const example=async()=>JSON.parse(await readFile('examples/competition-pack-fictional.json','utf8'));
const cell=(rows:string[][],id:string,name:string)=>rows.find(r=>r[0]===id)![columns.indexOf(name)];
const passed='#bosman-format-check\t1\nresult\tpass\t0\n';
/** Stand-in for the game's check: refuses play-offs that the start year does not have. */
const checker=(calls:string[][]=[])=>async(args:string[])=>{
  calls.push(args);
  const rows=(await readFile(args[1],'utf8')).split('\n').slice(2,-1).map(l=>l.split('\t'));
  const bad=rows.filter(r=>r[columns.indexOf('playoffs')]==='text'||/play-off/.test(r[columns.indexOf('down_text')]));
  return bad.length?'#bosman-format-check\t1\n'+bad.map(r=>'fault\t9\t'+r[0]+'\tshape\tother shape\n').join('')+'result\trefused\t'+bad.length+'\n':passed;
};
async function place(t:import('node:test').TestContext) {
  const dir=await mkdtemp(join(tmpdir(),'touchline formats '));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const database=join(dir,'base');
  await mkdir(database);
  await writeFile(join(database,'index.dat'),'dados');
  return {dir,database,databases:join(dir,'Databases')};
}

test('the fictional example is valid; bad competition packs are refused with a reason',async()=>{
  assert.equal(validateCompetitionPack(await example()).corrections.length,3);
  const bad=async(change:(p:any)=>void,reason:RegExp)=>{const p=await example();change(p);assert.throws(()=>validateCompetitionPack(p),reason);};
  await bad(p=>{p.version=2;},/não reconhecido/);
  await bad(p=>{p.id='../fora';},/id inválido/);
  await bad(p=>{delete p.authorisation;},/authorisation/);
  await bad(p=>{p.startYear=1992;},/2001/);
  await bad(p=>{p.corrections[0].competition='POR;x';},/competição inválida/);
  await bad(p=>{p.corrections[0].to=2000;},/to/);
  await bad(p=>{p.corrections[0].changes={};},/sem alterações/);
  await bad(p=>{p.corrections[0].changes.bench=12;},/0 a 9/);
  await bad(p=>{p.corrections[0].changes.prize=1;},/desconhecido/);
  await bad(p=>{delete p.corrections[0].source;},/fonte/);
});

test('a correction changes only its seasons, and every later season is kept in the file',async()=>{
  const pack=validateCompetitionPack(await example()), built=buildFormats(pack,parseRules(rules()));
  assert.equal(built.rows.length,38);
  assert.equal(cell(built.rows,'por_prm2003','down'),'2');
  assert.equal(cell(built.rows,'por_prm2003','down_text'),'2');
  assert.equal(cell(built.rows,'por_prm2003','bench'),'5');
  assert.equal(cell(built.rows,'por_prm2004','down'),'3');
  assert.equal(cell(built.rows,'por_prm2004','bench'),'7');
  assert.equal(cell(built.rows,'por_second2004','bench'),'unknown');
  assert.equal(cell(built.rows,'por_second2003','up'),'2');
  assert.equal(cell(built.rows,'por_second2003','down'),'2');
  const lines=formatsText(built).split('\n');
  assert.equal(lines[0],'#bosman-formats\t1\t38');
  assert.ok(lines.slice(1,-1).every(l=>l.split('\t').length===30));
  assert.equal(lines.at(-1),'');
});

test('corrections that the rules table cannot hold are refused',async()=>{
  const table=parseRules(rules());
  const bad=async(change:(p:any)=>void,reason:RegExp)=>{const p=await example();change(p);assert.throws(()=>buildFormats(validateCompetitionPack(p),table),reason);};
  await bad(p=>{p.corrections[0].competition='por_nada';},/não tem esta competição/);
  await bad(p=>{p.corrections[0].from=2030;delete p.corrections[0].to;},/época 2030/);
  await bad(p=>{p.corrections[0].to=2019;},/época 2020/);
  await bad(p=>{p.corrections[0].changes={up:2};},/não se aplica/);
  await bad(p=>{p.corrections[2]=p.corrections[0];},/já foi corrigido/);
  await bad(p=>{p.corrections=[{...p.corrections[0],changes:{down:3}}];},/não muda nada/);
  // The game holds the last known number, so an end that restores 'unknown' would not end.
  await bad(p=>{p.corrections.splice(1,1);},/bench não acabaria em 2003[\s\S]*a partir de 2004/);
  await bad(p=>{p.corrections[1].to=2010;},/bench não acabaria em 2010/);
  assert.throws(()=>parseRules(rules().replace('\t39\n','\t40\n')),/inesperada/);
  assert.throws(()=>parseRules('outra coisa'),/inesperada/);
});

test('losing later play-offs needs explicit acceptance',async t=>{
  const at=await place(t), input=await example();
  delete input.keepStructure;
  const o={rules:rules(),database:at.database,databases:at.databases,check:checker(),write:true};
  const refused=await importFormats({...o,pack:validateCompetitionPack(input)});
  assert.equal(refused.written,false);
  assert.deepEqual(refused.lost.map(l=>[l.competition,l.season]),[['por_prm',2005],['por_second',2005]]);
  assert.match(reportFormats(refused,2001),/2005\/06[\s\S]*keepStructure/);
  assert.deepEqual(await readdir(at.databases),[]);
  const done=await importFormats({...o,pack:validateCompetitionPack({...input,keepStructure:true})});
  assert.equal(done.written,true);
  const written=(await readFile(join(done.target,'formats.tsv'),'utf8')).split('\n').slice(2,-1).map(l=>l.split('\t'));
  assert.equal(cell(written,'por_prm2005','playoffs'),'na');
  assert.equal(cell(written,'por_prm2005','down'),'3');
  assert.match(reportFormats(done,2001),/Changing rules/);
});

test('a database with corrections is published once, and only after the game approves',async t=>{
  const at=await place(t), pack=validateCompetitionPack(await example()), calls:string[][]=[];
  const o={pack,rules:rules(),database:at.database,databases:at.databases,check:checker(calls)};
  assert.equal((await importFormats({...o,write:false})).written,false);
  await assert.rejects(readdir(at.databases),{code:'ENOENT'});
  assert.deepEqual(calls[0].slice(2,5),['--year','2001','--database']);
  const other=await importFormats({...o,write:true,check:async()=>'#bosman-format-check\t1\nfault\t3\tx\tcap\ttoo many\nresult\trefused\t1\n'});
  assert.equal(other.written,false);
  assert.match(reportFormats(other,2001),/recusou[\s\S]*too many/);
  await assert.rejects(importFormats({...o,write:true,check:async()=>'nada'}),/inesperada/);
  assert.deepEqual(await readdir(at.databases),[]);
  const done=await importFormats({...o,write:true});
  assert.deepEqual((await readdir(done.target)).sort(),['formats.tsv','index.dat']);
  assert.deepEqual((await readdir(at.dir)).sort(),['Databases','base']);
  await assert.rejects(importFormats({...o,write:true}),/já existe/);
  const again=validateCompetitionPack({...pack,id:'segundo-ensaio'});
  await assert.rejects(importFormats({...o,pack:again,database:done.target,write:true}),/já tem correções/);
});

test('only a clean pass from the game counts',()=>{
  assert.equal(parseCheck('registo\n'+passed).pass,true);
  assert.equal(parseCheck('#bosman-format-check\t1\n').pass,false);
  assert.equal(parseCheck('#bosman-format-check\t1\nerror\tsem tabela\nresult\terror\t0\n').pass,false);
  assert.throws(()=>parseCheck(''),/inesperada/);
});
