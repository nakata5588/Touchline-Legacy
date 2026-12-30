import { execFile } from 'node:child_process';
import { lstat, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Folder with the requested parts of the player's own game. AppImage parts go to a private folder, then away. */
export async function withGameFolder<T>(game:string,parts:string[],use:(folder:string)=>Promise<T>):Promise<T> {
  if(!(await lstat(game)).isFile())return use(game);
  const temp=await mkdtemp(join(tmpdir(),'touchline-jogo-'));
  try {
    for(const part of parts)await new Promise<void>((done,fail)=>execFile(game,['--appimage-extract','usr/share/game/'+part],
      {cwd:temp,maxBuffer:32*1024*1024},e=>e?fail(Error('Não foi possível ler os dados do jogo.')):done()));
    return await use(join(temp,'squashfs-root','usr','share','game'));
  } finally {await rm(temp,{recursive:true,force:true});}
}
