import { link, lstat, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { inspectSave } from '../companion/save-inspect.ts';

// These are the game's existing new-career defaults, not a save editor.
export const defaults = {
  season:'2001/02', database:'3.9.60', changing_rules:'on', real_new_players:'on',
  squad_views:'on', save_backups:'on',
};
export function profileHome(home=homedir()) {
  return join(home,'.local','share','touchline','history-2001');
}
export function gameFolder(root:string) {
  return join(root,'.local','share','cm0102');
}
export async function prepareProfile(root:string) {
  let dir=root;
  for (const component of ['', '.local', 'share', 'cm0102']) {
    dir=join(dir,component);
    await mkdir(dir,{mode:0o700}).catch(e=>{ if(e.code!=='EEXIST')throw e; });
    if(!(await lstat(dir)).isDirectory())throw Error('Pasta do perfil inválida.');
  }
  const path=join(dir,'settings.txt');
  const temp=join(dir,'.profile-'+randomUUID());
  const body=Object.entries(defaults).map(([k,v])=>k+' = '+v+'\n').join('');
  // Publish only a complete file. Never overwrite the settings saved in-game.
  await writeFile(temp,body,{mode:0o600,flag:'wx'});
  let created=true;
  try { await link(temp,path); }
  catch(e) {
    if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;
    created=false;
  } finally {await unlink(temp);}
  const info=await lstat(path);
  if(!info.isFile()||info.size>1024*1024)throw Error('Ficheiro de opções inválido.');
  const current=new Map<string,string>();
  for(const line of (await readFile(path,'utf8')).split(/\r?\n/)) {
    const row=line.match(/^\s*([a-z0-9_]+)\s*=\s*([^#]*?)\s*(?:#.*)?$/i);
    if(row)current.set(row[1].toLowerCase(),row[2]);
  }
  const changed=Object.entries(defaults).filter(([k,v])=>current.get(k)!==v).map(([k])=>k);
  return {created,changed};
}

export async function checkCareers(root:string) {
  const dir=gameFolder(root);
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
    console.log('Antes de iniciar uma nova carreira, confirma 2001/02, 3.9.60, Changing rules e Real regens no jogo.');
  } else if(process.argv[2]==='check') {
    const reports=await checkCareers(root);
    console.log(reports.length?reports.join('\n'):'Sem ficheiros .sav na pasta do perfil histórico.');
  } else throw Error('Usa prepare ou check.');
}
