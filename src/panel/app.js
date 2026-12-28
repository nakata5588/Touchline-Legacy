import {shapes,fold,label,identity,scope,place,reconcile,changes} from './planner.js';
import {validateHistoryPack,dueEvents} from './history.js';

const $=id=>document.getElementById(id);
const show=(id,on=true)=>$(id).hidden=!on;
function item(tag,text,cls='') {
  const part=document.createElement(tag);
  part.textContent=text;part.className=cls;
  return part;
}
function button(text,action,cls='') {
  const b=item('button',text,cls);
  b.onclick=action;return b;
}
function message(text='') {
  $('error').textContent=text;show('error',!!text);
}
const tabs=['squad','watch','timeline'];
let files=[], file, career, squad, state, plan, key, tab='squad', slot=null, busy=false;
let token=location.hash.slice(1)||sessionStorage.getItem('tl-session')||'';
history.replaceState(null,'',location.pathname);
$('game').href=location.hostname.endsWith('-6081.app.github.dev')
  ? 'https://'+location.hostname.replace(/-6081\./,'-6080.')+'/vnc.html'
  : 'http://127.0.0.1:6080/vnc.html';
for(const shape of Object.keys(shapes))$('shape').add(new Option(shape,shape));
async function get(path,params={}) {
  const response=await fetch('/'+path+'?'+new URLSearchParams(params),{headers:{'X-Touchline':token}});
  if(response.status===401) {
    show('login');show('controls',false);show('intro',false);
    for(const id of tabs)show(id,false);
    sessionStorage.removeItem('tl-session');
    throw Error('Confirma o código da sessão atual.');
  }
  if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Confirma a ligação privada ao Codespaces.');
  const result=await response.json();
  if(!response.ok)throw Error(result);
  return result;
}
function persist() {
  try { localStorage.setItem(key,JSON.stringify(state)); }
  catch {message('Sem espaço no navegador. As últimas alterações não ficaram guardadas.');}
}
function intro(title,details) {
  $('intro').replaceChildren(item('small','TOUCHLINE LEGACY'),item('h1',title),item('p',details));
  show('intro');
}
function navigate(id) {
  tab=id;
  for(const b of document.querySelectorAll('[data-tab]')) {
    b.disabled=!career;
    b.setAttribute('aria-pressed',String(b.dataset.tab===id));
    b.onclick=()=>navigate(b.dataset.tab);
  }
  for(const name of tabs)show(name,!!career && name===tab && (name!=='squad'||!!squad));
  if(!career)return;
  show('intro',false);
  $('count').textContent=state.watch.length;
  if(tab==='watch')renderWatch();
  if(tab==='timeline')renderTimeline();
  if(tab==='squad') {
    if(squad)renderSquad();
    else intro('Escolhe o clube','Escreve parte do nome no campo Clube e seleciona o resultado. Podes observar outros plantéis sem perder o teu onze.');
  }
}
async function run(action) {
  if(busy)return;
  busy=true;message();show('results',false);
  $('status').textContent='A ler…';
  for(const id of ['refresh','files','club'])$(id).disabled=true;
  try { await action();$('status').textContent=file?'Gravado em '+new Date(file.modified).toLocaleString('pt-PT'):''; }
  catch(error) {message(error.message);$('status').textContent='Leitura incompleta';}
  finally {
    busy=false;$('refresh').disabled=false;$('files').disabled=false;$('club').disabled=!career;
  }
}
const params=()=>({file:file.name,revision:file.revision});
async function openCareer(selected) {
  show('fresh',false);
  file=files.find(f=>f.name===selected);
  career=squad=plan=slot=null;
  $('club').value='';$('info').textContent='';$('count').textContent='0';
  $('reminder').reset();$('pack').value='';$('watchFilter').value='';$('priority').selectedIndex=0;
  navigate('squad');
  if(!file) {
    if(files.length)intro('Seleciona uma carreira','Escolhe um save na lista para ler o plantel. O jogo pode continuar aberto.');
    else intro('Guarda a tua carreira no jogo','Cria um save .sav no Bosman e clica em Atualizar. Se já gravaste, confirma a pasta indicada no terminal do painel.');
    return;
  }
  show('intro',false);
  const loaded=await get('career',params());
  const {season,bosmanVersion}=loaded.meta;
  const year=season?.startYear;
  key=scope(file.name,year);
  state=JSON.parse(localStorage.getItem(key)||'null')||{watch:[],plans:{},seen:[]};
  career=loaded;
  const facts=['Bosman '+(bosmanVersion??'· versão desconhecida'),year?'Início '+year+'/'+String(year+1).slice(-2):'Época inicial desconhecida',
    season?'Regras dinâmicas '+(season.changingRules?'ativas':'inativas'):'Regras desconhecidas'];
  $('info').replaceChildren(...facts.map(x=>item('span',x)));
  $('from').value=state.from||'';$('to').value=state.to||'';
  navigate('squad');
  if(state.club&&career.clubs.includes(state.club))await selectClub(state.club);
}
async function refresh() {
  const selected=file?.name||sessionStorage.getItem('tl-save');
  files=await get('saves');
  sessionStorage.setItem('tl-session',token);
  show('login',false);show('controls');
  $('files').replaceChildren(new Option('Escolher save…',''),...files.map(f=>new Option(f.name,f.name)));
  $('files').value=files.some(f=>f.name===selected)?selected:'';
  await openCareer($('files').value);
}
$('login').onsubmit=e=>{e.preventDefault();token=$('code').value.trim();$('code').value='';run(refresh);};
$('files').onchange=()=>run(()=>{sessionStorage.setItem('tl-save',$('files').value);return openCareer($('files').value);});
$('refresh').onclick=()=>run(refresh);
async function selectClub(name) {
  const next=await get('squad',{...params(),club:name});
  squad=next;slot=null;state.club=squad.club;
  const id=JSON.stringify([squad.clubRow,squad.club]);
  plan=state.plans[id]??={shape:'4-3-3',slots:[]};
  plan.slots=reconcile(plan.slots,squad.players);
  $('club').value=squad.club;$('filter').value='';$('group').selectedIndex=0;
  $('shape').value=plan.shape;
  persist();navigate('squad');
}
function search() {
  if(!career)return;
  const q=fold($('club').value);
  const found=career.clubs.filter(c=>fold(c).includes(q)).sort((a,b)=>
    Number(fold(b).startsWith(q))-Number(fold(a).startsWith(q))||a.localeCompare(b,'pt')).slice(0,30);
  $('results').replaceChildren(...found.map(c=>button(c,()=>run(()=>selectClub(c)))));
  if(!found.length)$('results').append(item('p','Sem resultados.'));
  show('results');
}
$('club').oninput=search;
$('club').onfocus=()=>{$('club').select();search();};
$('club').onkeydown=e=>{
  if(e.key==='Escape')show('results',false);
  if(['Enter','ArrowDown'].includes(e.key)&&!$('results').hidden) {
    e.preventDefault();const first=$('results').querySelector('button');
    if(e.key==='Enter')first?.click();else first?.focus();
  }
};
document.addEventListener('click',e=>{if(!e.target.closest('.lookup'))show('results',false);});
const watched=p=>state.watch.find(w=>w.id===identity(p));
function star(p) {
  const w=watched(p);
  if(w?.note&&!confirm("Remover o jogador e as respetivas notas?"))return;
  if(w)state.watch.splice(state.watch.indexOf(w),1);
  else state.watch.push({id:identity(p),name:label(p),fullName:p.fullName,club:squad.club,note:'',priority:'Média'});
  persist();navigate('squad');
}
function update(slots) {
  plan.slots=slots;slot=null;persist();renderSquad();
}
function choose(p) {
  const id=identity(p), current=plan.slots.indexOf(id);
  const i=slot??(current>=0?current:plan.slots.indexOf(null));
  if(i<0)return;
  update(place(plan.slots,i,current===i?null:id));
}
function renderList() {
  const q=fold($('filter').value), group=$('group').selectedIndex;
  const roles=shapes[plan.shape].flat();
  $('list').replaceChildren();
  for(const p of squad.players) {
    const idx=plan.slots.indexOf(identity(p)), w=watched(p);
    if(!fold(label(p)+' '+p.fullName).includes(q)||![true,idx>=0,idx<0,!!w][group])continue;
    const row=item('div','',idx>=0?'person selected':'person');
    const names=item('div',label(p));
    if(p.fullName&&label(p)!==p.fullName)names.append(item('span',p.fullName));
    const fav=button(w?'★':'☆',()=>star(p),'star'+(w?' saved':''));
    fav.setAttribute('aria-label',(w?'Remover da observação ':'Observar ')+label(p));
    const pick=button(slot!==null?(idx===slot?'Retirar':'Colocar'):idx>=0?'Retirar':'+ Onze',()=>choose(p),'pick');
    pick.disabled=slot===null&&idx<0&&!plan.slots.includes(null);
    row.append(fav,names,item('strong',idx<0?'':roles[idx]),pick);
    $('list').append(row);
  }
  if(!$('list').children.length)$('list').append(item('p','Sem jogadores para este filtro.'));
}
function renderSquad() {
  const n=plan.slots.filter(Boolean).length;
  $('title').textContent=squad.club;
  $('numbers').textContent=squad.players.length+' identificados   ·   '+n+'/11 titulares';
  $('unresolved').textContent=squad.unresolvedReferences?squad.unresolvedReferences+' referências por identificar ficaram de fora.':'';
  renderList();
  const pitch=$('pitch');
  pitch.replaceChildren();let i=0;
  for(const line of shapes[plan.shape]) {
    const row=item('div','','line');
    for(const role of line) {
      const index=i++,p=squad.players.find(p=>identity(p)===plan.slots[index]);
      const cell=button('',()=>{slot=slot===index?null:index;renderSquad();},(slot===index?'active ':'')+(p?'filled':''));
      cell.append(item('b',role),item('span',p?label(p):'+'));
      cell.title=role+' · '+(p?label(p):'Escolher jogador');
      row.append(cell);
    }
    pitch.append(row);
  }
  $('hint').textContent=slot===null?'Seleciona uma posição e depois um jogador. As posições são escolhas tuas.':
    'Posição '+shapes[plan.shape].flat()[slot]+' selecionada. Escolhe um jogador na lista ou clica de novo para cancelar.';
  $('clear').disabled=n===0;
  $('diff').replaceChildren();
  const ref=plan.reference;
  if(!ref)$('diff').append(item('p','Guarda o plantel atual para o comparar com a próxima gravação neste ficheiro.'));
  else {
    const {added,absent}=changes(ref.players,squad.players);
    $('diff').append(item('p','Comparação com o save de '+new Date(ref.date).toLocaleString('pt-PT')+'. As diferenças de identificação não confirmam transferências.'),
      item('p','Novos na leitura ('+added.length+') · '+(added.map(label).join(', ')||'—')),
      item('p','Ausentes da leitura ('+absent.length+') · '+(absent.map(label).join(', ')||'—')));
  }
}
$('record').onclick=()=>{
  if(plan.reference&&!confirm('Substituir a referência anterior pelo plantel atual?'))return;
  plan.reference={players:squad.players,date:file.modified};persist();renderSquad();
};
$('shape').onchange=()=>{
  const shape=$('shape').value;
  const old=shapes[plan.shape].flat();
  const filled=plan.slots.slice();
  const slots=shapes[shape].flat().map(r=>{
    const i=old.findIndex((v,i)=>v===r&&filled[i]);
    if(i<0)return null;
    const player=filled[i];filled[i]=null;return player;
  });
  const spare=filled.filter(Boolean);
  plan.shape=shape;update(slots.map(x=>x||spare.shift()||null));
};
$('clear').onclick=()=>{if(confirm('Limpar as escolhas deste onze?'))update(Array(11).fill(null));};
$('filter').oninput=$('group').onchange=renderList;
function renderWatch() {
  const box=$('targets'),q=fold($('watchFilter').value),rank=$('priority').value;
  box.replaceChildren();
  const levels=['Alta','Média','Baixa'];
  const sorted=[...state.watch].sort((a,b)=>levels.indexOf(a.priority)-levels.indexOf(b.priority));
  for(const w of sorted) {
    if((rank!=='Todas'&&w.priority!==rank)||!fold([w.name,w.fullName,w.club].join(' ')).includes(q))continue;
    const row=item('div','','target');
    const name=item('div',w.name);
    name.append(item('span',w.fullName!==w.name?w.fullName:''),
      button(w.club,()=>run(()=>selectClub(w.club)),'link'));
    const priority=item('select','');
    priority.setAttribute('aria-label','Prioridade de '+w.name);
    for(const level of levels)priority.add(new Option(level,level));
    priority.value=w.priority;
    priority.onchange=()=>{w.priority=priority.value;persist();renderWatch();};
    const note=item('input','');
    note.placeholder='Notas de observação…';note.value=w.note;note.maxLength=500;
    note.oninput=()=>{w.note=note.value;persist();};
    row.append(name,priority,note,button('Remover',()=>{
      if(w.note&&!confirm('Remover o jogador e as respetivas notas?'))return;
      state.watch.splice(state.watch.indexOf(w),1);persist();navigate('watch');
    }));
    box.append(row);
  }
  if(!box.children.length)box.append(item('p',state.watch.length?'Sem resultados.':'Marca a estrela junto a um jogador para o acompanhar aqui.'));
  else box.append(item('p','Clube registado no momento da observação. Confirma a situação atual abrindo o clube.'));
}
$('watchFilter').oninput=$('priority').onchange=renderWatch;

const kinds={'player-entry':'Jogador','staff-entry':'Equipa técnica','club-founded':'Fundação','club-renamed':'Mudança de nome',
  'competition-change':'Competição','sponsor-start':'Novo patrocinador','sponsor-end':'Fim de patrocínio','context-change':'Contexto'};
function renderTimeline() {
  renderAgenda();
  const box=$('events');box.replaceChildren();
  if(!state.pack){box.append(item('p','Nenhum plano importado nesta carreira.'));return;}
  box.append(item('p',state.pack.id+' · '+state.pack.events.length+' eventos no plano'));
  if(!state.from||!state.to)return;
  if(state.from>state.to){box.append(item('p','Confirma a ordem das datas.'));return;}
  const due=dueEvents(state.pack,state.from,state.to,$('all').checked?[]:state.seen);
  if(!due.length)box.append(item('p','Nenhum aviso para estes filtros.'));
  for(const event of due) {
    const seen=state.seen.includes(event.id);
    const row=item('div','','event');
    const summary=item('div',event.title);
    summary.append(item('span',kinds[event.kind]+' · '+(event.provenance.type==='fictional'?'Fictício':'Histórico indicado pelo autor')+' · '+event.provenance.reference));
    row.append(item('b',event.effectiveDate.split('-').reverse().join('/')),summary,button(seen?'Reabrir':'Marcar revisto',()=>{
      state.seen=seen?state.seen.filter(id=>id!==event.id):[...state.seen,event.id];
      persist();renderTimeline();
    }));
    box.append(row);
  }
}
$('from').onchange=$('to').onchange=()=>{
  state.from=$('from').value;state.to=$('to').value;persist();renderTimeline();
};
$('all').onchange=renderTimeline;
$('pack').onchange=async()=>{
  const selected=$('pack').files[0],target=state;
  if(!selected)return;
  $('pack').value='';message();
  try {
    if(selected.size>750000)throw Error();
    const pack=validateHistoryPack(JSON.parse(await selected.text()));
    if(state!==target||!career)return;
    if(state.pack&&!confirm('Substituir o plano atual? Só os eventos idênticos mantêm a revisão.'))return;
    const previous=new Set(state.pack?.id===pack.id?state.pack.events.map(e=>JSON.stringify(e)):[]);
    const seen=new Set(state.seen);
    state.seen=pack.events.filter(e=>seen.has(e.id)&&previous.has(JSON.stringify(e))).map(e=>e.id);
    state.pack=pack;persist();renderTimeline();
  } catch {message('Plano inválido. Escolhe um JSON de cronologia v1 até 750 kB.');}
};
navigate('squad');
if(token)run(refresh);else show('login');

function renderAgenda() {
  const box=$('agenda');
  box.replaceChildren();
  const notes=state.reminders||[];
  if(!notes.length)box.append(item('p','Adiciona tarefas com a data que vês no jogo. A agenda é independente do plano JSON.'));
  for(const entry of notes) {
    const row=item('div','','event');
    const actions=item('div','','actions');
    actions.append(button(entry.done?'Reabrir':'Concluir',()=>{
      entry.done=!entry.done;persist();renderAgenda();
    }),button('Eliminar',()=>{
      if(!confirm('Eliminar este lembrete?'))return;
      notes.splice(notes.indexOf(entry),1);persist();renderAgenda();
    }));
    row.append(item('b',entry.date.split('-').reverse().join('/')),item(entry.done?'s':'span',entry.text,'task'),actions);
    box.append(row);
  }
}
$('reminder').onsubmit=e=>{
  e.preventDefault();
  const text=$('what').value.trim();
  if(!text)return;
  state.reminders??=[];
  state.reminders.push({date:$('when').value,text,done:false});
  state.reminders.sort((a,b)=>a.date.localeCompare(b.date));
  $('what').value='';persist();renderAgenda();
};

// Notify without replacing the active planner while someone edits it.
let checking=false;
async function checkSave() {
  if(busy||checking||document.hidden||$('controls').hidden)return;
  const before=file;
  checking=true;
  try {
    const latest=await get('saves');
    if(busy||before!==file)return;
    const updated=file&&latest.find(f=>f.name===file.name)?.revision!==file.revision;
    const added=latest.some(f=>!files.some(old=>old.name===f.name));
    $('fresh').textContent=updated?'O save mudou. Clica em Atualizar para reler a carreira.':
      added?'Há um novo save. Clica em Atualizar para o veres na lista.':'';
    show('fresh',!!$('fresh').textContent);
  } catch(e) {if($('controls').hidden)message(e.message);}
  finally {checking=false;}
}
setInterval(checkSave,20000);
document.addEventListener('visibilitychange',checkSave);
