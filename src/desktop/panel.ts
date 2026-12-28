import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { saveFolder } from './bosman.ts';
import { clubLabels, inspectSave, readClubSquad } from '../companion/save-inspect.ts';

const assets=new Map([
  ['/', ['index.html','text/html']], ['/app.js',['app.js','text/javascript']],
  ['/planner.js',['planner.js','text/javascript']], ['/styles.css',['styles.css','text/css']],
  ['/history.js',['../companion/history.ts','text/javascript']]
]);

async function list(folder:string) {
  const names=await readdir(folder,{withFileTypes:true}).catch(e=>{
    if(e.code==='ENOENT')return [];
    throw e;
  });
  const result=[];
  for(const entry of names) {
    if(!entry.isFile()||!/[.]sav$/i.test(entry.name))continue;
    const info=await lstat(join(folder,entry.name)).catch(()=>null);
    if(info?.isFile())result.push({name:entry.name,modified:info.mtimeMs,bytes:info.size,
      revision:[info.ino,info.size,info.mtimeMs,info.ctimeMs].join('-')});
  }
  return result.sort((a,b)=>b.modified-a.modified);
}

export function panel(folder:string, key:string) {
  if(!key)throw new Error('Missing session key');
  let active=false;
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'");
    function send(code:number,body:unknown) {
      res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    }
    if(req.method!=='GET')return send(405,'Método inválido.');
    let locked=false;
    try {
      const {pathname,searchParams:q}=new URL(req.url||'/','http://localhost');
      const asset=assets.get(pathname);
      if(asset) {
        const [file,mime]=asset;
        const source=await readFile(new URL('../panel/'+file,import.meta.url),'utf8');
        res.writeHead(200,{'Content-Type':mime+'; charset=utf-8'});
        res.end(file.endsWith('.ts')?stripTypeScriptTypes(source):source);
        return;
      }
      if(req.headers['x-touchline']!==key)return send(401,'Introduz o código apresentado no terminal do painel.');
      if(!['/saves','/career','/squad'].includes(pathname))return send(404,'Página desconhecida.');
      const files=await list(folder);
      if(pathname==='/saves')return send(200,files);
      const entry=files.find(f=>f.name===q.get('file'));
      if(!entry)return send(404,'Save indisponível. Atualiza a lista.');
      if(entry.revision!==q.get('revision'))return send(409,'O save mudou. Atualiza o painel.');
      if(active)return send(429,'Leitura em curso. Tenta novamente.');
      locked=active=true;
      const path=join(folder,entry.name);
      const data=pathname==='/career'
        ?{meta:await inspectSave(path),clubs:await clubLabels(path)}
        :await readClubSquad(path,q.get('club')||'');
      const current=(await list(folder)).find(f=>f.name===entry.name);
      if(current?.revision!==entry.revision)return send(409,'A gravação ainda está em curso. Atualiza o painel.');
      send(200,data);
    } catch(e) {
      const ambiguous=e instanceof Error&&e.message==='Ambiguous club name.';
      send(422,ambiguous?'Há clubes com nomes iguais. Escolhe outro clube.':
        'Não foi possível ler os dados. Confirma a pasta, espera que o jogo termine de gravar e atualiza.');
    } finally { if(locked)active=false; }
  });
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const key=randomBytes(12).toString('hex');
  const folder=process.argv[2]||saveFolder();
  const server=panel(folder,key);
  const {CODESPACE_NAME:name,GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:domain}=process.env;
  const host=name?'https://'+name+'-6081.'+(domain||'app.github.dev'):'http://127.0.0.1:6081';
  server.on('error',()=>{console.error('Porta 6081 indisponível. Verifica se o painel já está aberto.');process.exitCode=1;});
  server.listen(6081,'127.0.0.1',()=>{
    console.log('Touchline Legacy • Mantém a porta 6081 privada. Não partilhes o link nem o código.');
    console.log('Pasta dos saves:',folder);
    console.log('Abrir painel:',host+'/#'+key);
    console.log('Código desta sessão (se pedido):',key);
  });
}
