import { link, lstat, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { inspectSave } from '../companion/save-inspect.ts';
import { applyModern, careerRules, describe, modernizeProfile } from './modern.ts';

// These are the game's existing new-career defaults, not a save editor.
export const defaults = {
  season:'2001/02', database:'3.9.60', changing_rules:'on', real_new_players:'on',
  squad_views:'on', save_backups:'on',
};
export function profileHome(home=homedir()) {
  return join(home,'.local','share','touchline','history-2001');
}
export type ProfileLayout = 'codespace' | 'desktop';
export function gameFolder(root:string, layout:ProfileLayout='codespace') {
  return layout==='desktop'?root:join(root,'.local','share','cm0102');
}
export function expectedSettings(root:string,layout:ProfileLayout='codespace'):Record<string,string> {
  const folder=gameFolder(root,layout);
  // A new installation may otherwise choose Documents. Avoid ambiguous settings syntax.
  if(/[\r\n#]/.test(folder))throw Error('O caminho do perfil contém caracteres incompatíveis.');
  return {...defaults,save_folder:process.platform==='win32'?folder.replaceAll('\\','/'):folder};
}
export async function prepareProfile(root:string,layout:ProfileLayout='codespace') {
  let dir=root;
  for (const component of layout==='desktop'?['']:['', '.local', 'share', 'cm0102']) {
    dir=join(dir,component);
    await mkdir(dir,{mode:0o700}).catch(e=>{ if(e.code!=='EEXIST')throw e; });
    if(!(await lstat(dir)).isDirectory())throw Error('Pasta do perfil inválida.');
  }
  const path=join(dir,'settings.txt');
  const temp=join(dir,'.profile-'+randomUUID());
  // A new profile starts with the modern native views and the chosen rules. Existing profiles opt in with historico:modernizar and historico:regras.
  const body=applyModern(applyModern(Object.entries(expectedSettings(root,layout)).map(([k,v])=>k+' = '+v+'\n').join('')).text,careerRules).text;
  // Publish only a complete file. Never overwrite the settings saved in-game.
  await writeFile(temp,body,{mode:0o600,flag:'wx'});
  let created=true;
  try { await link(temp,path); }
  catch(e) {
    if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;
    created=false;
  } finally {await unlink(temp);}
  const changed=await checkSettings(root,layout);
  return {created,changed};
}

/** Read the persisted settings without creating or changing files. */
export async function checkSettings(root:string,layout:ProfileLayout='codespace') {
  const path=join(gameFolder(root,layout),'settings.txt');
  const expected=expectedSettings(root,layout);
  const info=await lstat(path).catch(e=>{if(e.code==='ENOENT')return null;throw e;});
  if(!info)return Object.keys(expected);
  if(!info.isFile()||info.size>1024*1024)throw Error('Ficheiro de opções inválido.');
  const current=new Map<string,string>();
  for(const line of (await readFile(path,'utf8')).split(/\r?\n/)) {
    const row=line.match(/^\s*([a-z0-9_]+)\s*=\s*([^#]*?)\s*(?:#.*)?$/i);
    if(row)current.set(row[1].toLowerCase(),row[2]);
  }
  return Object.entries(expected).filter(([k,v])=>{
    const actual=current.get(k);
    if(k==='save_folder'&&process.platform==='win32')return actual?.replaceAll('\\','/')!==v;
    return actual!==v;
  }).map(([k])=>k);
}

export async function checkCareers(root:string,layout:ProfileLayout='codespace') {
  const dir=gameFolder(root,layout);
  const files=await readdir(dir,{withFileTypes:true}).catch(e=>{
    if(e.code!=='ENOENT')throw e;
    return [];
  });
  const reports:string[]=[];
  for(const entry of files) {
    if(!entry.isFile()||!/[.]sav$/i.test(entry.name))continue;
    const name=JSON.stringify(entry.name);
    try {
      const save=await inspectSave(join(dir,entry.name));
      const flag=(value?:boolean|null)=>value==null?'por confirmar':value?'sim':'não';
      const season=save.season?.startYear;
      const start=season?season+'/'+String(season+1).slice(-2):'por confirmar';
      reports.push(name+' · início '+start+' · regras dinâmicas: '+flag(save.season?.changingRules)
        +' · Real Regens (leitura experimental): '+flag(save.realRegens));
    } catch {reports.push(name+' · gravação incompleta ou formato desconhecido.');}
  }
  return reports;
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const root=profileHome();
  if(process.argv[2]==='prepare') {
    const profile=await prepareProfile(root);
    console.log(profile.created?'Perfil histórico criado.':'Perfil histórico existente. Opções preservadas.');
    console.log('Pasta do perfil:',gameFolder(root));
    if(profile.changed.length)console.warn('Confirma no jogo as opções diferentes ou ausentes:',profile.changed.join(', '));
    if(profile.changed.includes('save_folder'))console.warn('Confirma Save folder nas opções do jogo e reinicia se necessário; não gravar na pasta habitual.');
    console.log('Antes de iniciar uma nova carreira, confirma 2001/02, 3.9.60, Changing rules e Real regens no jogo.');
  } else if(process.argv[2]==='check') {
    const changed=await checkSettings(root);
    console.log('Pasta esperada para o teste:',gameFolder(root));
    if(changed.length)console.warn('Opções diferentes ou ausentes:',changed.join(', '));
    else console.log('As opções do perfil correspondem ao teste inicial (não comprova o estado de uma carreira).');
    if(changed.includes('save_folder'))console.warn('Confirma a pasta de gravações nas opções do jogo; não grava na pasta habitual.');
    const reports=await checkCareers(root);
    console.log(reports.length?reports.join('\n'):'Sem ficheiros .sav na pasta do perfil histórico.');
  } else if(process.argv[2]==='modernize') {
    try {console.log(describe(await modernizeProfile(root,gameFolder(root))));}
    catch(e){console.error(e instanceof Error?e.message:String(e));process.exitCode=1;}
  } else if(process.argv[2]==='rules') {
    try {console.log(describe(await modernizeProfile(root,gameFolder(root),'codespace',careerRules),careerRules));}
    catch(e){console.error(e instanceof Error?e.message:String(e));process.exitCode=1;}
  } else throw Error('Usa prepare, check, modernize ou rules.');
}
