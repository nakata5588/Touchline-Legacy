import { execFile } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readFile, readdir, rename, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { personality, plain, validatePack, type PackPlayer, type PlayerPack } from '../data/player-pack.ts';
import { gameFolder, profileHome } from './historical.ts';

export type RunEditor=(args:string[])=>Promise<string>;
export type Row=Record<string,string>;
/** The official editor does every read and write of game data; Touchline never writes .dat files. */
export function editorRunner(editor:string):RunEditor {
  return args=>new Promise((done,fail)=>execFile(editor,args,
    {maxBuffer:32*1024*1024,env:{...process.env,APPIMAGE_EXTRACT_AND_RUN:'1'}},(error,stdout,stderr)=>{
      if(!error)return done(stdout);
      fail(Error('Bosman Editor: '+(stderr.trim()||stdout.trim()||error.message).slice(0,600)));
    }));
}
export function parseRows(output:string):Row[] {
  const lines=output.split(/\r?\n/).filter(Boolean);
  const head=lines.shift()?.split('\t');
  if(!head?.includes('row'))throw Error('Resposta inesperada do Bosman Editor.');
  return lines.map(line=>{
    const cells=line.split('\t');
    if(cells.length!==head.length)throw Error('Resposta inesperada do Bosman Editor.');
    return Object.fromEntries(head.map((h,i)=>[h,cells[i]]));
  });
}
/** Same birth date and compatible names: an existing person, never to be created twice. */
export function samePerson(player:PackPlayer,row:Row) {
  if(row.born!==player.born)return false;
  const [first,second,common]=[row.first_name,row.second_name,row.common_name].map(n=>plain(n??''));
  const mine=[plain(player.firstName),plain(player.secondName),plain(player.commonName??'')];
  if(first===mine[0]&&second===mine[1])return true;
  if(common&&(common===mine[2]||common===mine[0]+' '+mine[1]))return true;
  if(mine[2]&&mine[2]===first+' '+second)return true;
  const words=new Set([first,second,common].join(' ').split(/\s+/).filter(w=>w.length>2));
  return mine.slice(0,2).join(' ').split(/\s+/).filter(w=>w.length>2&&words.has(w)).length>=2;
}

/** The published editor 0.3.0 has no nation search, so read the small nation table row by row. */
async function readNations(run:RunEditor,base:string[]):Promise<Row[]> {
  const count=Number((await run([...base,'--tables'])).match(/^nation\s+(\d+)\s/m)?.[1]);
  if(!Number.isInteger(count)||count<1||count>1000)throw Error('Tabela de países inesperada.');
  const output=await run([...base,...Array.from({length:count},(_,i)=>['--dump','nation',String(i)]).flat(),'--format','tsv']);
  return output.split(/^# nation /m).slice(1).map(block=>({
    row:block.match(/^\d+/)?.[0]??'', name:block.match(/^name\t(.*?)\r?$/m)?.[1]??'',
  }));
}

export interface Plan {ready:{player:PackPlayer;nation:string;club:string}[];existing:{player:PackPlayer;row:string;name:string}[];problems:string[]}
export async function planImport(pack:PlayerPack,run:RunEditor,base:string[]):Promise<Plan> {
  const plan:Plan={ready:[],existing:[],problems:[]};
  let nationRows:Row[]|undefined;
  const cache=new Map<string,Promise<Row[]>>();
  const search=(kind:string,where:string[],columns:string)=>{
    const args=[...base,'--search',kind,...where.flatMap(w=>['--where',w]),'--columns',columns,'--format','tsv'];
    const key=args.join('\n');
    if(!cache.has(key))cache.set(key,run(args).then(parseRows));
    return cache.get(key)!;
  };
  for(const player of pack.players) {
    const who=player.commonName??player.firstName+' '+player.secondName;
    // Staff too: a player-coach or a retired player can hold the same identity.
    const columns='row,name,born,first_name,second_name,common_name';
    const people=[...await search('player',['born='+player.born],columns),...await search('staff',['born='+player.born],columns)];
    const found=people.find(row=>samePerson(player,row));
    if(found){plan.existing.push({player,row:found.row,name:found.name});continue;}
    nationRows??=await readNations(run,base);
    const nations=nationRows.filter(r=>plain(r.name)===plain(player.nation));
    if(nations.length!==1){plan.problems.push(who+': país não encontrado: '+player.nation);continue;}
    let club='none';
    if(player.club!==null) {
      const clubs=(await search('team',['name='+player.club],'row,name')).filter(r=>plain(r.name)===plain(player.club!));
      if(clubs.length!==1){plan.problems.push(who+': clube '+(clubs.length?'ambíguo':'não encontrado')+': '+player.club);continue;}
      club=clubs[0].row;
    }
    plan.ready.push({player,nation:nations[0].row,club});
  }
  return plan;
}
export function createArguments(plan:Plan) {
  const args:string[]=[];
  const set=(table:string,field:string,value:string|number)=>args.push('--set',table,'new',field+'='+value);
  for(const {player,nation,club} of plan.ready) {
    args.push('--create','player');
    set('staff','first_name',player.firstName);set('staff','second_name',player.secondName);
    if(player.commonName)set('staff','common_name',player.commonName);
    set('staff','born',player.born);set('staff','nation',nation);set('staff','club',club);
    set('player','current_ability',player.currentAbility);set('player','potential_ability',player.potentialAbility);
    if(player.reputation)for(const field of ['home_reputation','current_reputation','world_reputation'])set('player',field,player.reputation);
    for(const [key,value] of Object.entries(player.ratings))set(personality.includes(key)?'staff':'player',key,value);
  }
  return args;
}
const exists=async(path:string)=>!!(await lstat(path).catch(e=>{if(e.code==='ENOENT')return null;throw e;}));

export async function importPack(o:{pack:PlayerPack;run:RunEditor;schema:string;database:string;databases:string;write:boolean}) {
  const base=['--schema',o.schema,'--database',o.database];
  const plan=await planImport(o.pack,o.run,base);
  const target=join(o.databases,'touchline-'+o.pack.id);
  if(await exists(target))throw Error('A base de dados já existe: '+target+'. Muda o id do pacote; nada foi substituído.');
  if(plan.problems.length||!plan.ready.length)return {plan,target,written:false};
  const create=[...base,...createArguments(plan)];
  // A check builds the same database in a temporary folder and discards it. Only a complete and
  // verified database gets the name that the game lists.
  if(o.write)await mkdir(o.databases,{recursive:true,mode:0o700});
  const holder=await mkdtemp(o.write?join(o.databases,'..','.touchline-import-'):join(tmpdir(),'touchline-verificacao-'));
  try {
    const draft=join(holder,'data');
    await o.run([...create,'--out',draft]);
    const check=await planImport(o.pack,o.run,['--schema',o.schema,'--database',draft]);
    if(check.existing.length!==o.pack.players.length)throw Error('A verificação final falhou; a base de dados não foi publicada.');
    if(!o.write)return {plan,target,written:false};
    if(await exists(target))throw Error('A base de dados já existe: '+target);
    await rename(draft,target);
  } finally {await rm(holder,{recursive:true,force:true});}
  return {plan,target,written:true};
}

export function report(result:{plan:Plan;target:string;written:boolean},write:boolean) {
  const name=(p:PackPlayer)=>p.commonName??p.firstName+' '+p.secondName;
  const out:string[]=[];
  if(result.plan.ready.length)out.push((result.written?'Criados: ':'Prontos a criar: ')+result.plan.ready.map(r=>name(r.player)).join(', '));
  if(result.plan.existing.length)out.push('Já existem, não duplicados: '+result.plan.existing.map(r=>name(r.player)+' ('+r.name+', linha '+r.row+')').join(', '));
  if(result.plan.problems.length)out.push('Por corrigir (nada foi escrito):',...result.plan.problems.map(p=>'  - '+p));
  else if(result.written)out.push('Base de dados: '+result.target,'No jogo: carrega na época do ecrã inicial, escolhe Custom database e muda Season para a época da base.',
    'Atenção: o jogo propõe 2026/27; para as bases 3.9.x escolhe 2001/02. Só conta em carreiras novas.');
  else if(!result.plan.ready.length)out.push('Não há jogadores novos para criar.');
  else if(!write)out.push('Verificação concluída. A base de dados de teste foi criada e descartada. Acrescenta --criar para criar a base de dados.');
  return out.join('\n');
}

async function main() {
  const [file,...rest]=process.argv.slice(2);
  const options=new Map<string,string>();
  let write=false;
  for(let i=0;i<rest.length;i++) {
    if(rest[i]==='--criar'){write=true;continue;}
    if(!['--base','--jogo','--editor','--destino'].includes(rest[i])||!rest[i+1])throw Error('Opção inválida: '+rest[i]);
    options.set(rest[i],rest[++i]);
  }
  if(!file||file.startsWith('--'))throw Error('Uso: npm run dados:importar -- pacote.json [--base 3.9.60|3.9.65|3.9.68] [--criar]');
  const pack=validatePack(JSON.parse(await readFile(file,'utf8')));
  const version=options.get('--base')??'3.9.60';
  if(!['3.9.60','3.9.65','3.9.68'].includes(version))throw Error('Base desconhecida: '+version);
  const data=version==='3.9.68'?'Data':'Data-'+version;
  const opt=join(homedir(),'.local','opt','touchline');
  const editor=resolve(options.get('--editor')??join(opt,'Bosman-Editor-0.3.0-x86_64.AppImage'));
  const game=resolve(options.get('--jogo')??join(opt,'CM0102-Bosman-Edition-0.9.0-x86_64.AppImage'));
  if(!await exists(editor))throw Error('Falta o Bosman Editor. Corre npm run bosman:editor ou indica --editor.');
  if(!await exists(game))throw Error('Falta o jogo. Corre npm run bosman:provision ou indica --jogo.');
  let folder=game, temp='';
  try {
    if((await lstat(game)).isFile()) {
      // Private temporary copy of the starting data out of the player's own AppImage.
      temp=await mkdtemp(join(tmpdir(),'touchline-jogo-'));
      for(const part of [data+'/*','schema.json'])await new Promise<void>((done,fail)=>execFile(game,['--appimage-extract','usr/share/game/'+part],
        {cwd:temp,maxBuffer:32*1024*1024},e=>e?fail(Error('Não foi possível ler os dados do jogo.')):done()));
      folder=join(temp,'squashfs-root','usr','share','game');
    }
    if(!(await readdir(join(folder,data)).catch(()=>[])).includes('index.dat'))throw Error('Dados do jogo não encontrados: '+data);
    const databases=resolve(options.get('--destino')??join(gameFolder(profileHome()),'Databases'));
    const result=await importPack({pack,run:editorRunner(editor),schema:folder,database:join(folder,data),databases,write});
    console.log(pack.title+'\n'+report(result,write));
    if(result.plan.problems.length)process.exitCode=1;
  } finally {if(temp)await rm(temp,{recursive:true,force:true});}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  main().catch(e=>{console.error(e instanceof Error?e.message:String(e));process.exitCode=1;});
