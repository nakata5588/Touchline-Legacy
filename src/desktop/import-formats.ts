import { execFile } from 'node:child_process';
import { copyFile, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildFormats, counts, formatsText, keepStructure, parseCheck, parseRules, validateCompetitionPack, type CompetitionPack, type FormatChange } from '../data/competition-pack.ts';
import { withGameFolder } from './game-data.ts';
import { gameFolder, profileHome } from './historical.ts';

/** Runs the game's own format check, which opens no window, and returns its report. */
export type CheckFormats=(args:string[])=>Promise<string>;
export function gameChecker(program:string,folder?:string):CheckFormats {
  return async args=>{
    // The AppImage unpacks itself and leaves about 1 GB behind, so it gets a folder that goes away.
    const temp=await mkdtemp(join(tmpdir(),'touchline-verificador-'));
    try {
      return await new Promise<string>((done,fail)=>execFile(program,[...(folder?['--game',folder]:[]),...args],
        {maxBuffer:32*1024*1024,env:{...process.env,APPIMAGE_EXTRACT_AND_RUN:'1',TMPDIR:temp}},(error,stdout,stderr)=>{
          // 1 is a refusal and 2 an error: both still come with a report.
          if(!error||stdout.includes('#bosman-format-check'))return done(stdout);
          fail(Error('O verificador do jogo não arrancou: '+(stderr.trim()||error.message).slice(-600)));
        }));
    } finally {await rm(temp,{recursive:true,force:true});}
  };
}
const exists=async(path:string)=>!!(await lstat(path).catch(e=>{if(e.code==='ENOENT')return null;throw e;}));

export interface LostStructure {competition:string;name:string;season:number}
function firstLost(f:{columns:string[];rows:string[][]},ids:string[]):LostStructure[] {
  const at=(name:string)=>f.columns.indexOf(name), out=new Map<string,LostStructure>();
  for(const row of f.rows) {
    const competition=row[at('comp_file')], season=Number(row[at('season')]);
    if(ids.includes(row[at('id')])&&season<(out.get(competition)?.season??Infinity))out.set(competition,{competition,name:row[at('name')],season});
  }
  return [...out.values()];
}

export async function importFormats(o:{pack:CompetitionPack;rules:string;database:string;databases:string;check:CheckFormats;write:boolean}) {
  const target=join(o.databases,'touchline-'+o.pack.id);
  if(await exists(target))throw Error('A base de dados já existe: '+target+'. Muda o id do pacote; nada foi substituído.');
  const files=await readdir(o.database,{withFileTypes:true});
  if(!files.some(f=>f.isFile()&&f.name==='index.dat'))throw Error('Isto não é uma base de dados do jogo: '+o.database);
  if(files.some(f=>f.name.toLowerCase()==='formats.tsv'))throw Error('A base de partida já tem correções de competições. Junta tudo num só pacote.');
  const formats=buildFormats(o.pack,parseRules(o.rules));
  if(o.write)await mkdir(o.databases,{recursive:true,mode:0o700});
  // Same volume as the target when writing, so that the last step is one rename.
  const holder=await mkdtemp(o.write?join(o.databases,'..','.touchline-formats-'):join(tmpdir(),'touchline-verificacao-'));
  try {
    const draft=join(holder,'data');
    await mkdir(draft,{mode:0o700});
    for(const f of files)if(f.isFile())await copyFile(join(o.database,f.name),join(draft,f.name));
    const path=join(draft,'formats.tsv');
    const judge=async(f:typeof formats)=>{
      await writeFile(path,formatsText(f));
      return parseCheck(await o.check(['--check-formats',path,'--year',String(o.pack.startYear),'--database',draft]));
    };
    let verdict=await judge(formats);
    // A league of the file plays its start-year structure for ever: later play-offs or splits cannot stay.
    const structure=[...new Set(verdict.faults.filter(f=>f.code==='shape').map(f=>f.id))];
    const lost=structure.length?firstLost(formats,structure):[];
    if(structure.length&&o.pack.keepStructure)verdict=await judge({...formats,...keepStructure(formats,o.pack.startYear,structure)});
    const done={changes:formats.changes,problems:verdict.problems,lost,target,written:false};
    if(!verdict.pass){if(!done.problems.length)done.problems=['o verificador do jogo não aprovou o ficheiro.'];return done;}
    if(!o.write)return done;
    if(await exists(target))throw Error('A base de dados já existe: '+target);
    await rename(draft,target);
    return {...done,written:true};
  } finally {await rm(holder,{recursive:true,force:true});}
}

const words:Record<keyof typeof counts,string>={clubs:'clubes',up:'subidas',down:'descidas',substitutes:'substituições',bench:'suplentes no banco'};
export function reportFormats(r:{changes:FormatChange[];problems:string[];lost:LostStructure[];target:string;written:boolean},startYear:number) {
  // One line for a run of rows with the same change.
  const groups:{c:FormatChange;last:number}[]=[];
  for(const c of [...r.changes].sort((a,b)=>a.competition.localeCompare(b.competition)||a.field.localeCompare(b.field)||a.season-b.season)) {
    const g=groups.at(-1);
    if(g&&g.c.competition===c.competition&&g.c.field===c.field&&g.c.before===c.before&&g.c.after===c.after&&c.season-g.last<=1)g.last=c.season;
    else groups.push({c,last:c.season});
  }
  const season=(y:number)=>y+'/'+String((y+1)%100).padStart(2,'0');
  const out=groups.map(({c,last})=>c.name+' ('+c.competition+'), '+season(c.season)+(last>c.season?' a '+season(last):'')+': '+
    words[c.field]+' '+(c.before==='unknown'?'valor do jogo':c.before)+' → '+c.after);
  // Without acceptance, the many structure faults become one clear choice.
  for(const l of r.lost)out.push(l.name+' ('+l.competition+'): a partir de '+season(l.season)+' o jogo mudaria de play-off ou de fases; com a correção mantém sempre a estrutura de '+season(startYear)+'.');
  if(r.lost.length&&r.problems.length&&r.problems.every(p=>p.includes(': shape: ')))
    return [...out,'Nada foi escrito. Para aceitar esta perda, acrescenta "keepStructure": true ao pacote.','Inclui sempre a divisão de cima e a de baixo que partilhem um play-off.'].join('\n');
  if(r.problems.length)return [...out,'O jogo recusou o ficheiro (nada foi escrito):',...r.problems.map(p=>'  - '+p)].join('\n');
  out.push('Verificador do jogo: aprovado.');
  if(r.written)out.push('Base de dados: '+r.target,
    'No jogo: carrega na época do ecrã inicial, escolhe Custom database, muda Season para '+season(startYear)+' e deixa Changing rules em On.',
    'Só conta em carreiras novas.');
  else out.push('Nada foi criado. Acrescenta --criar para criar a base de dados.');
  return out.join('\n');
}

async function main() {
  const [file,...rest]=process.argv.slice(2);
  const options=new Map<string,string>();
  let write=false;
  for(let i=0;i<rest.length;i++) {
    if(rest[i]==='--criar'){write=true;continue;}
    if(!['--base','--sobre','--jogo','--executavel','--destino'].includes(rest[i])||!rest[i+1])throw Error('Opção inválida: '+rest[i]);
    options.set(rest[i],rest[++i]);
  }
  if(!file||file.startsWith('--'))throw Error('Uso: npm run dados:competicoes -- pacote.json [--base 3.9.60|3.9.65|3.9.68 | --sobre base-própria] [--criar]');
  const pack=validateCompetitionPack(JSON.parse(await readFile(file,'utf8')));
  const version=options.get('--base')??'3.9.60', own=options.get('--sobre');
  if(!['3.9.60','3.9.65','3.9.68'].includes(version))throw Error('Base desconhecida: '+version);
  if(own!==undefined&&(options.has('--base')||!/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(own)))throw Error('Em --sobre indica só o nome de uma pasta de Databases, sem --base.');
  const data=version==='3.9.68'?'Data':'Data-'+version;
  const game=resolve(options.get('--jogo')??join(homedir(),'.local','opt','touchline','CM0102-Bosman-Edition-0.9.0-x86_64.AppImage'));
  if(!await exists(game))throw Error('Falta o jogo. Corre npm run bosman:provision ou indica --jogo.');
  const isFile=(await lstat(game)).isFile(), program=options.get('--executavel');
  if(!isFile&&!program)throw Error('Com uma pasta em --jogo, indica também --executavel (o programa do jogo).');
  const databases=resolve(options.get('--destino')??join(gameFolder(profileHome()),'Databases'));
  await withGameFolder(game,['Seasons/rules.tsv',...(own?[]:[data+'/*'])],async folder=>{
    const result=await importFormats({pack,rules:await readFile(join(folder,'Seasons','rules.tsv'),'utf8'),
      database:own?join(databases,own):join(folder,data),databases,write,
      check:isFile?gameChecker(game):gameChecker(resolve(program!),game)});
    console.log(pack.title+'\n'+reportFormats(result,pack.startYear));
    if(result.problems.length)process.exitCode=1;
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
  main().catch(e=>{console.error(e instanceof Error?e.message:String(e));process.exitCode=1;});
