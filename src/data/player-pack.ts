/** Exchange format between the historical-data workstream and the game: people only, no rules. */
export const PACK_FORMAT='touchline-player-pack';
export const attributes=['acceleration','aggression','agility','anticipation','balance','bravery','consistency','corners',
  'crossing','decisions','dirtiness','dribbling','finishing','flair','free_kicks','handling','heading','important_matches',
  'injury_proneness','jumping','leadership','left_foot','long_shots','marking','movement','natural_fitness','one_on_ones','pace',
  'passing','penalties','positioning','reflexes','right_foot','stamina','strength','tackling','teamwork','technique','throw_ins',
  'versatility','vision','work_rate'];
export const positions=['goalkeeper','sweeper','defender','defensive_midfielder','midfielder','attacking_midfielder','attacker','wing_back','free_role'];
export const sides=['right_side','left_side','centre'];
export const personality=['adaptability','ambition','determination','loyalty','pressure','professionalism','sportsmanship'];

export interface PackPlayer {
  id:string; firstName:string; secondName:string; commonName?:string; born:string; nation:string; club:string|null;
  currentAbility:number; potentialAbility:number; reputation?:number;
  ratings:Record<string,number>; source:string;
}
export interface PlayerPack {
  format:typeof PACK_FORMAT; version:1; id:string; title:string;
  authorisation:{basis:'original'|'licensed'|'permission';note:string}; players:PackPlayer[];
}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const only=(v:Record<string,unknown>,keys:string[],at:string)=>{
  for(const key of Object.keys(v))if(!keys.includes(key))throw Error(at+': campo desconhecido "'+key+'".');
};
const text=(v:unknown,at:string,max=200)=>{
  if(typeof v!=='string'||!v.trim()||v!==v.trim()||v.length>max||/[\x00-\x1f\x7f]/.test(v))throw Error(at+': texto inválido.');
  return v;
};
const whole=(v:unknown,min:number,max:number,at:string)=>{
  if(!Number.isInteger(v)||(v as number)<min||(v as number)>max)throw Error(at+': tem de ser um número inteiro de '+min+' a '+max+'.');
  return v as number;
};
// The game stores names in Windows-1252, at most 50 bytes, one byte a character.
const extra='€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ';
const gameName=(v:unknown,at:string)=>{
  const name=text(v,at,50);
  if([...name].some(c=>c==='"'||c==='|'||!(c<='~'||(c>='\u00a0'&&c<='ÿ')||extra.includes(c))))throw Error(at+': o jogo não consegue mostrar este nome.');
  return name;
};
const lookup=(v:unknown,at:string)=>{
  const name=text(v,at,100);
  if(/["|]/.test(name))throw Error(at+': nome inválido.');
  return name;
};
export function validDate(value:unknown):value is string {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(value+'T00:00:00Z');
  return !Number.isNaN(date.valueOf())&&date.toISOString().slice(0,10)===value;
}
export const plain=(name:string)=>name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function validatePack(input:unknown):PlayerPack {
  if(!record(input)||input.format!==PACK_FORMAT||input.version!==1)throw Error('Formato de pacote não reconhecido.');
  only(input,['format','version','id','title','authorisation','players'],'Pacote');
  if(typeof input.id!=='string'||!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(input.id))throw Error('Pacote: id inválido.');
  text(input.title,'Pacote: título');
  const auth=input.authorisation;
  if(!record(auth)||!['original','licensed','permission'].includes(auth.basis as string))
    throw Error('Pacote: indica em authorisation se os dados são originais, licenciados ou usados com permissão.');
  only(auth,['basis','note'],'Autorização');text(auth.note,'Autorização: nota',1000);
  if(!Array.isArray(input.players)||!input.players.length||input.players.length>200)throw Error('Pacote: precisa de 1 a 200 jogadores.');
  const ids=new Set<string>(), people=new Set<string>();
  for(const [i,p] of input.players.entries()) {
    const at='Jogador '+(i+1);
    if(!record(p))throw Error(at+': registo inválido.');
    only(p,['id','firstName','secondName','commonName','born','nation','club','currentAbility','potentialAbility','reputation','ratings','source'],at);
    text(p.id,at+': id');text(p.source,at+': fonte',1000);
    gameName(p.firstName,at+': primeiro nome');gameName(p.secondName,at+': último nome');
    if(p.commonName!==undefined)gameName(p.commonName,at+': nome comum');
    if(!validDate(p.born))throw Error(at+': data de nascimento inválida.');
    lookup(p.nation,at+': país');
    if(p.club!==null)lookup(p.club,at+': clube');
    const ca=whole(p.currentAbility,1,200,at+': capacidade');
    if(whole(p.potentialAbility,1,200,at+': potencial')<ca)throw Error(at+': o potencial não pode ser inferior à capacidade.');
    if(p.reputation!==undefined)whole(p.reputation,1,200,at+': reputação');
    if(!record(p.ratings))throw Error(at+': faltam as posições.');
    only(p.ratings,[...positions,...sides,...attributes,...personality],at);
    for(const [key,v] of Object.entries(p.ratings))whole(v,1,20,at+': '+key);
    const best=(keys:string[])=>Math.max(0,...keys.map(k=>(p.ratings as Record<string,number>)[k]??0));
    if(best(positions)<15)throw Error(at+': precisa de uma posição com 15 ou mais.');
    if(!(p.ratings as Record<string,number>).goalkeeper&&best(sides)<15)throw Error(at+': precisa de um lado ou do centro com 15 ou mais.');
    const person=plain(p.firstName as string)+'|'+plain(p.secondName as string)+'|'+p.born;
    if(ids.has(p.id as string)||people.has(person))throw Error(at+': repetido no pacote.');
    ids.add(p.id as string);people.add(person);
  }
  return input as unknown as PlayerPack;
}
