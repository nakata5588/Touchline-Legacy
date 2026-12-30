/** Corrections to competitions that the game already holds. Structure, calendar and draws stay the game's own. */
export const COMPETITION_FORMAT='touchline-competition-pack';
export const counts={clubs:'clubs',up:'up',down:'down',substitutes:'subs_used',bench:'bench'} as const;
export type Count=keyof typeof counts;
export interface Correction {competition:string;from:number;to?:number;changes:Partial<Record<Count,number>>;source:string}
export interface CompetitionPack {
  format:typeof COMPETITION_FORMAT;version:1;id:string;title:string;startYear:number;
  authorisation:{basis:'original'|'licensed'|'permission';note:string};corrections:Correction[];
  /** Accepts that a corrected league keeps its start-year play-offs and splits for the whole career. */
  keepStructure?:boolean;
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const only=(v:Record<string,unknown>,keys:string[],at:string)=>{
  for(const key of Object.keys(v))if(!keys.includes(key))throw Error(at+': campo desconhecido "'+key+'".');
};
const text=(v:unknown,at:string,max=200)=>{
  if(typeof v!=='string'||!v.trim()||v.length>max||/[\x00-\x1f\x7f]/.test(v))throw Error(at+': texto inválido.');
};
const whole=(v:unknown,min:number,max:number,at:string)=>{
  if(!Number.isInteger(v)||(v as number)<min||(v as number)>max)throw Error(at+': tem de ser um número inteiro de '+min+' a '+max+'.');
};

export function validateCompetitionPack(input:unknown):CompetitionPack {
  if(!record(input)||input.format!==COMPETITION_FORMAT||input.version!==1)throw Error('Formato de pacote não reconhecido.');
  only(input,['format','version','id','title','startYear','authorisation','corrections','keepStructure'],'Pacote');
  if(input.keepStructure!==undefined&&typeof input.keepStructure!=='boolean')throw Error('Pacote: keepStructure tem de ser true ou false.');
  if(typeof input.id!=='string'||!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(input.id))throw Error('Pacote: id inválido.');
  text(input.title,'Pacote: título');
  whole(input.startYear,2001,2026,'Pacote: startYear');
  const auth=input.authorisation;
  if(!record(auth)||!['original','licensed','permission'].includes(auth.basis as string))
    throw Error('Pacote: indica em authorisation se os dados são originais, licenciados ou usados com permissão.');
  only(auth,['basis','note'],'Autorização');text(auth.note,'Autorização: nota',1000);
  if(!Array.isArray(input.corrections)||!input.corrections.length||input.corrections.length>200)
    throw Error('Pacote: precisa de 1 a 200 correções.');
  for(const [i,c] of input.corrections.entries()) {
    const at='Correção '+(i+1);
    if(!record(c))throw Error(at+': registo inválido.');
    only(c,['competition','from','to','changes','source'],at);
    if(typeof c.competition!=='string'||!/^[a-z][a-z0-9_]{1,60}$/.test(c.competition))throw Error(at+': competição inválida.');
    whole(c.from,input.startYear as number,2099,at+': from');
    if(c.to!==undefined)whole(c.to,c.from as number,2099,at+': to');
    text(c.source,at+': fonte',1000);
    if(!record(c.changes)||!Object.keys(c.changes).length)throw Error(at+': sem alterações.');
    only(c.changes,Object.keys(counts),at);
    for(const [key,v] of Object.entries(c.changes))
      whole(v,key==='clubs'?2:0,key==='substitutes'||key==='bench'?9:key==='clubs'?1000:100,at+': '+key);
  }
  return input as unknown as CompetitionPack;
}

export interface RulesTable {columns:string[];rows:string[][]}
/** The rules table of the player's own installation. It is read when needed and never copied here. */
export function parseRules(body:string):RulesTable {
  const lines=body.split(/\r?\n/);
  if(lines.pop()!=='')throw Error('Tabela de regras inesperada.');
  const [head,names,...rest]=lines;
  const count=head?.match(/^#bosman-rules\t1\t(\d+)$/)?.[1], columns=names?.split('\t')??[];
  const rows=rest.map(l=>l.split('\t'));
  if(!count||Number(count)!==rows.length||columns.length!==30||rows.some(r=>r.length!==30)
    ||['id','season','comp_file','name','clubs_text',...Object.values(counts)].some(c=>!columns.includes(c)))
    throw Error('Tabela de regras inesperada.');
  return {columns,rows};
}

export interface FormatChange {competition:string;name:string;season:number;field:Count;before:string;after:string}
/**
 * In the game, the rows of the file replace every row of that competition from the start year on.
 * So every later season is written too, with only the requested counts changed.
 */
export function buildFormats(pack:CompetitionPack,table:RulesTable) {
  const at=(name:string)=>table.columns.indexOf(name);
  const file=at('comp_file'), season=at('season');
  const chosen=new Map<string,string[][]>(), touched=new Set<string>(), changes:FormatChange[]=[];
  for(const [i,c] of pack.corrections.entries()) {
    const where='Correção '+(i+1)+' ('+c.competition+')';
    if(!chosen.has(c.competition)) {
      if(!table.rows.some(r=>r[file]===c.competition))throw Error(where+': o jogo não tem esta competição sozinha na tabela de regras.');
      chosen.set(c.competition,table.rows.filter(r=>r[file]===c.competition&&Number(r[season])>=pack.startYear).map(r=>[...r]));
    }
    const rows=chosen.get(c.competition)!, held=new Set(rows.map(r=>Number(r[season])));
    const last=Math.max(...held);
    // The last row holds for ever after, so an end date needs a row that puts the original value back.
    if(!held.has(c.from))throw Error(where+': a tabela do jogo não tem a época '+c.from+'.');
    if(c.to!==undefined&&!held.has(c.to+1))throw Error(where+': a tabela do jogo não tem a época '+(c.to+1)+', precisa dela para acabar a correção.');
    for(const row of rows) {
      const year=Number(row[season]);
      if(year<c.from||year>(c.to??last))continue;
      for(const [key,value] of Object.entries(c.changes) as [Count,number][]) {
        const column=at(counts[key]), mark=row[at('id')]+'|'+key;
        if(touched.has(mark))throw Error(where+': '+key+' de '+year+' já foi corrigido noutra entrada.');
        touched.add(mark);
        const before=row[column];
        // 'not_held', 'see_each' and the like describe another structure, which a count cannot replace.
        if(!/^\d+$/.test(before)&&before!=='unknown')throw Error(where+': '+key+' não se aplica em '+year+'.');
        if(before===String(value))continue;
        row[column]=String(value);
        // The words may name a play-off, which is part of the league's structure: those stay.
        const words=at(counts[key]+'_text');
        if(words>=0&&!/play-?off/i.test(row[words]))row[words]=String(value);
        changes.push({competition:c.competition,name:row[at('name')],season:year,field:key,before,after:String(value)});
      }
    }
  }
  // After an 'unknown' the game keeps the last number of the file, so the correction would never end.
  for(const [i,c] of pack.corrections.entries()) {
    if(c.to===undefined)continue;
    for(const key of Object.keys(c.changes) as Count[]) {
      if(chosen.get(c.competition)!.some(r=>Number(r[season])===c.to!+1&&r[at(counts[key])]==='unknown'))
        throw Error('Correção '+(i+1)+' ('+c.competition+'): '+key+' não acabaria em '+c.to+'. A tabela do jogo não tem valor para '+(c.to+1)+
          ' e o jogo manteria o corrigido. Junta uma correção a partir de '+(c.to+1)+' com o valor que queres repor.');
    }
  }
  if(!changes.length)throw Error('O pacote não muda nada: o jogo já tem estes valores.');
  return {changes,columns:table.columns,rows:[...chosen.values()].flat()};
}
export const formatsText=(f:{columns:string[];rows:string[][]})=>
  ['#bosman-formats\t1\t'+f.rows.length,f.columns.join('\t'),...f.rows.map(r=>r.join('\t'))].join('\n')+'\n';

/** Gives the rows the play-off and split words of the start year, the only structure the game plays from a file. */
export function keepStructure(f:{columns:string[];rows:string[][]},startYear:number,ids:string[]) {
  const at=(name:string)=>f.columns.indexOf(name);
  return {columns:f.columns,rows:f.rows.map(row=>{
    if(!ids.includes(row[at('id')]))return row;
    const first=f.rows.filter(r=>r[at('comp_file')]===row[at('comp_file')]&&Number(r[at('season')])===startYear);
    if(first.length!==1)throw Error(row[at('comp_file')]+': a tabela do jogo não tem uma só linha para a época de início.');
    const out=[...row];
    for(const name of ['playoffs','playoffs_text','split','split_text'])out[at(name)]=first[0][at(name)];
    for(const name of ['up','down'])out[at(name+'_text')]=out[at(name)];
    return out;
  })};
}

/** The game's own verdict. Any answer other than a clean pass counts as a refusal. */
export function parseCheck(report:string) {
  const lines=report.split(/\r?\n/).map(l=>l.split('\t'));
  const start=lines.findIndex(l=>l[0]==='#bosman-format-check'&&l[1]==='1');
  if(start<0)throw Error('Resposta inesperada do verificador do jogo.');
  const body=lines.slice(start+1), result=body.find(l=>l[0]==='result');
  const found=body.filter(l=>l[0]==='fault').map(l=>({line:l[1],id:l[2],code:l[3],text:l[4]}));
  const faults=found.map(f=>'linha '+f.line+', '+f.id+': '+f.code+': '+f.text);
  const errors=body.filter(l=>l[0]==='error').map(l=>l[1]);
  return {pass:result?.[1]==='pass'&&result[2]==='0'&&!faults.length&&!errors.length,faults:found,problems:[...errors,...faults]};
}
