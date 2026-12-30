import { once } from 'node:events';
import { lstat, mkdir, open, unlink } from 'node:fs/promises';
import { dirname, extname, isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchExistingGame, resolveGameExecutable } from './bosman.ts';
import { checkCareers, checkSettings, prepareProfile } from './historical.ts';
import { careerRules, describe, modernizeProfile } from './modern.ts';

/** Use local user storage, never the default Bosman user directory or the repo. */
export function desktopProfile(localAppData=process.env.LOCALAPPDATA) {
  if(!localAppData||!isAbsolute(localAppData))throw Error('LOCALAPPDATA não disponível ou inválido.');
  return join(localAppData,'TouchlineLegacy','history-2001');
}

export function desktopGameEnv(root:string, parent:NodeJS.ProcessEnv=process.env):NodeJS.ProcessEnv {
  // The upstream published runtime accepts this directory override. 0.9.0 Windows must be verified.
  return {...parent, RECOMP_USER_DIR:root.replaceAll('\\','/')};
}

export async function prepareDesktop(root:string) {
  const parent=dirname(root);
  await mkdir(parent,{mode:0o700}).catch(e=>{if(e.code!=='EEXIST')throw e;});
  if(!(await lstat(parent)).isDirectory())throw Error('Pasta Touchline inválida.');
  return prepareProfile(root,'desktop');
}

async function verify(root:string) {
  console.log('Pasta do perfil de teste:',root);
  const changed=await checkSettings(root,'desktop');
  console.log(changed.length?'Opções diferentes/ausentes: '+changed.join(', '):'Opções iniciais correspondem ao perfil.');
  if(changed.includes('save_folder'))console.warn('Confirma a pasta em Bosman Options antes de gravar.');
  const reports=await checkCareers(root,'desktop');
  console.log(reports.length?reports.join('\n'):'Sem saves na pasta de teste.');
}

async function main() {
  if(process.platform!=='win32')throw Error('Este comando é para Windows. No Codespaces usa npm run historico.');
  const [command,path,...extra]=process.argv.slice(2);
  if(extra.length)throw Error('Coloca o caminho do executável entre aspas.');
  const root=desktopProfile();
  if(command==='check') {
    if(path)throw Error('O comando de verificação não recebe argumentos.');
    await verify(root);
    return;
  }
  if(command==='modernize') {
    if(path)throw Error('Este comando não recebe argumentos.');
    console.log(describe(await modernizeProfile(root,root,'desktop')));
    return;
  }
  if(command==='rules') {
    if(path)throw Error('Este comando não recebe argumentos.');
    console.log(describe(await modernizeProfile(root,root,'desktop',careerRules),careerRules));
    return;
  }
  if(command!=='launch'||!path||extname(path).toLowerCase()!=='.exe')throw Error('Indica o executável .exe da Bosman instalada (não o Setup.exe).');
  if(/setup|installer/i.test(path.split(/[\\/]/).at(-1)??''))throw Error('Indica o executável do jogo instalado, não o instalador.');
  const executable=await resolveGameExecutable(path);
  const profile=await prepareDesktop(root);
  const lock=join(root,'.touchline-session.lock');
  // Do not open two Touchline sessions with the same test profile.
  const handle=await open(lock,'wx',{mode:0o600}).catch(e=>{
    if(e.code==='EEXIST')throw Error('Já existe uma sessão (ou um lock antigo). Fecha o jogo e verifica o guia Desktop.');
    throw e;
  });
  try {
    console.log('Perfil de teste:',root);
    if(profile.changed.length)console.warn('Confirma as opções no jogo:',profile.changed.join(', '));
    console.log('Confirma Bosman 0.9.0, pasta de gravações, época 2001/02, 3.9.60, Changing rules e Real regens. Não graves na pasta normal.');
    const game=await launchExistingGame(executable, desktopGameEnv(root));
    const [code,signal]=await once(game,'exit');
    if(code!==0||signal)throw Error('O jogo terminou com erro: '+String(code??signal));
    await verify(root);
  } finally {await handle.close();await unlink(lock);}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url) {
  main().catch(e=>{console.error(e instanceof Error?e.message:String(e));process.exitCode=1;});
}
