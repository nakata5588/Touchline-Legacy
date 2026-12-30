import { execFile } from 'node:child_process';
import { copyFile, lstat, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { constants } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

/**
 * Native Bosman options that are off by default and give the modern views the project asks for.
 * Display and squad-management aids only: none is a rule option (those belong to a new career),
 * and none reveals information the manager would not have. See docs/MATRIZ-FUNCIONALIDADES.md.
 */
export type NativeOption={key:string;native:string;value:string;label:string};
export const modernOptions:NativeOption[]=[
  {key:'skin',native:'classic',value:'dark',label:'Jogo em 2D, momentum e repetição dos golos'},
  {key:'saved_teams',native:'off',value:'on',label:'Guardar e carregar equipas'},
  {key:'tactics_pick',native:'off',value:'on',label:'Escolher o onze no ecrã de táticas'},
  {key:'position_fit',native:'off',value:'on',label:'Adequação às posições no perfil'},
  {key:'key_attributes',native:'off',value:'on',label:'Atributos-chave da posição em destaque'},
  {key:'position_colours',native:'off',value:'on',label:'Cores de adequação no onze'},
  {key:'scout_rating',native:'off',value:'on',label:'Última avaliação do olheiro no perfil'},
  {key:'staff_attributes',native:'off',value:'on',label:'Perfil do treinador e do presidente'},
  {key:'clean_sheets',native:'off',value:'on',label:'Jogos sem sofrer golos'},
  {key:'goal_difference',native:'off',value:'on',label:'Diferença de golos nas tabelas'},
  {key:'table_colours',native:'off',value:'on',label:'Lugares europeus e de descida a cores'},
  {key:'rating_colours',native:'off',value:'on',label:'Classificações de jogo a cores'},
  {key:'rating_decimals',native:'off',value:'on',label:'Classificações de jogo com decimais'},
  {key:'assist_icons',native:'off',value:'on',label:'Assistências nas classificações do jogo'},
  {key:'pause_minor_injury',native:'off',value:'on',label:'Pausa após lesão ligeira'},
];

/**
 * Native rule options that the user chose for long careers on 30 December 2026. The game fixes them when a career begins,
 * so they reach new careers only. Not chosen: no_dividends, fitness_fix and manager_style_fix. See docs/REGRAS-DE-CARREIRA.md.
 */
export const careerRules:NativeOption[]=[
  {key:'inflation',native:'off',value:'on',label:'Inflação pelo crescimento real de 2001/02 a 2026/27'},
  {key:'first_season_tickets',native:'off',value:'on',label:'Dinheiro dos lugares anuais na primeira época'},
  {key:'managers_retire_later',native:'off',value:'on',label:'Reforma mais tardia dos treinadores'},
  {key:'regen_fresh_skills',native:'off',value:'on',label:'Capacidades dos jogadores novos ao nível de 2001'},
  {key:'regen_fixes',native:'off',value:'on',label:'Correções dos jogadores novos'},
];

const row=/^(\s*)([a-z0-9_]+)(\s*=[ \t]*)([^#\r\n]*?)([ \t]*(?:#.*)?)$/i;
const same=(actual:string,native:string)=>{
  const word=actual.trim().toLowerCase();
  return word===native||(native==='off'&&(word==='no'||word==='false'));
};

/** Pure edit of settings text. Only options still at Bosman's own default change. */
export function applyModern(text:string,options:NativeOption[]=modernOptions) {
  const eol=text.includes('\r\n')?'\r\n':'\n';
  const lines=text.split(/\r?\n/);
  const seen=new Map<string,number[]>();
  lines.forEach((line,i)=>{
    const m=line.match(row);
    if(m)seen.set(m[2].toLowerCase(),[...(seen.get(m[2].toLowerCase())??[]),i]);
  });
  const changed:string[]=[], active:string[]=[], kept:string[]=[], missing:string[]=[];
  for(const option of options) {
    const at=seen.get(option.key);
    if(!at){missing.push(option.key);continue;}
    if(at.length>1){kept.push(option.key);continue;} // ambiguous file: leave it to the player
    const m=lines[at[0]].match(row)!;
    if(m[4].trim().toLowerCase()===option.value)active.push(option.key);
    else if(same(m[4],option.native)){
      lines[at[0]]=m[1]+m[2]+m[3]+option.value+m[5];
      changed.push(option.key);
    } else kept.push(option.key);
  }
  if(missing.length) {
    while(lines.length&&lines.at(-1)==='')lines.pop();
    for(const key of missing)lines.push(key+' = '+options.find(o=>o.key===key)!.value);
    lines.push('');
    changed.push(...missing);
  }
  return {text:changed.length?lines.join(eol):text,changed,active,kept};
}

/** True while the game or a launcher session may still use the profile. */
async function sessionActive(root:string,layout:'codespace'|'desktop') {
  if(layout==='desktop')
    return !!(await lstat(join(root,'.touchline-session.lock')).catch(()=>null));
  const lock=join(root,'..','remote.lock');
  if(!(await lstat(lock).catch(()=>null)))return false;
  return new Promise<boolean>((resolve,reject)=>execFile('flock',['-n','-E','75',lock,'true'],e=>{
    if(!e)return resolve(false);
    if(e.code===75)return resolve(true);
    reject(Error('Não foi possível confirmar se o jogo está fechado.'));
  }));
}

export async function modernizeProfile(root:string,folder:string,layout:'codespace'|'desktop'='codespace',options:NativeOption[]=modernOptions) {
  const path=join(folder,'settings.txt');
  const info=await lstat(path).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
  if(!info)throw Error('O perfil ainda não existe. Inicia primeiro a carreira histórica.');
  if(!info.isFile()||info.size>1024*1024)throw Error('Ficheiro de opções inválido.');
  if(await sessionActive(root,layout))throw Error('Fecha o jogo antes de mudar as opções.');
  const before=await readFile(path);
  const text=before.toString('utf8');
  if(!Buffer.from(text,'utf8').equals(before))throw Error('Ficheiro de opções com codificação inesperada; nada foi alterado.');
  const result=applyModern(text,options);
  if(!result.changed.length)return {...result,backup:null};
  const backup=join(folder,'settings-antes-'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt');
  await copyFile(path,backup,constants.COPYFILE_EXCL);
  const temp=join(folder,'.settings-'+randomUUID());
  await writeFile(temp,result.text,{mode:0o600,flag:'wx'});
  try {
    if(!(await readFile(path)).equals(before))throw Error('As opções mudaram entretanto; tenta de novo com o jogo fechado.');
    await rename(temp,path);
  } catch(e) {await unlink(temp).catch(()=>{});throw e;}
  return {...result,backup};
}

export function describe(result:{changed:string[];kept:string[];backup:string|null},options:NativeOption[]=modernOptions) {
  const label=(key:string)=>options.find(o=>o.key===key)!.label;
  const out=result.changed.length
    ?['Opções ativadas:',...result.changed.map(k=>'  + '+label(k)+' ('+k+')')]
    :[(options===careerRules?'As regras escolhidas':'As vistas modernas')+' já estão ativas. Nada foi alterado.'];
  if(result.kept.length)out.push('Mantidas como as escolheste: '+result.kept.join(', '));
  if(result.backup)out.push('Cópia das opções anteriores: '+result.backup);
  out.push(options===careerRules?'Só valem para carreiras novas. As carreiras gravadas ficam como estão.':'Podes desligar cada uma no jogo, em Bosman Edition Options.');
  return out.join('\n');
}
