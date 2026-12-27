import { newCareer, selectLineup, advanceRound, saveCareer, loadCareer } from './core/career.js';
import { defaultLineup, resolveLineup, playerRating } from './core/simulation.js';
import { standings } from './core/league.js';
import { syntheticClubs } from './data/synthetic.js';
import { readSave, writeSave } from './adapters/storage.js';

const app = document.querySelector('#app');
const fileInput = document.querySelector('#import-file');
const demoClubs = syntheticClubs();
const labels = { GK:'GR', DEF:'DEF', MID:'MED', FWD:'AV' };
const positions = ['GK', 'DEF', 'MID', 'FWD'];
const colors = ['#76b29a','#76a2ca','#dbb763','#b58db4','#e48e70','#94a6ca'];
const screens = [['overview','Gabinete'],['squad','Plantel e onze'],['match','Dia de jogo'],['fixtures','Calendário'],['table','Classificação']];
const esc = v => String(v).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let career = null, view = 'start', chosen = demoClubs[0].id, draft = [], fixtureRound = 1, saved = false;
let noticeTimer;
function notify(message, error = false) {
  const node = document.querySelector('#notice');
  node.textContent = message;
  node.className = error ? 'show error' : 'show';
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { node.className = ''; }, 6500);
}
function getRecovery() {
  try { return readSave(localStorage); }
  catch { return { career:null, source:'none', warning:'Storage unavailable.' }; }
}
const club = id => (career?.clubs ?? demoClubs).find(c => c.id === id);
const own = () => club(career.humanClubId);
const maxRounds = () => Math.max(...career.fixtures.map(f => f.round));
const ended = () => career.completedRounds >= maxRounds();
const table = () => standings(career.clubs, career.fixtures, career.results);
const result = f => career.results.find(r => r.fixtureId === f.id);
const ownFixture = round => career.fixtures.find(f => f.round === round && [f.homeId, f.awayId].includes(career.humanClubId));
const opponent = f => club(f.homeId === career.humanClubId ? f.awayId : f.homeId);
const initials = name => name.split(/\s+/).slice(0,3).map(s => s[0]).join('');
const color = c => colors[(career?.clubs ?? demoClubs).findIndex(t => t.id === c.id) % colors.length] ?? colors[0];
function crest(c, size = '') { return '<span class="crest '+size+'" style="--club-color:'+color(c)+'" aria-hidden="true">'+esc(initials(c.name))+'</span>'; }
function team(c) { return '<span class="team">'+crest(c)+'<span>'+esc(c.name)+'</span></span>'; }
const brand = '<div class="brand"><span class="brand-mark" aria-hidden="true">TL</span><span>TOUCHLINE<strong>LEGACY</strong></span></div>';

function persist() {
  try { writeSave(localStorage, career); saved = true; return true; }
  catch { saved = false; notify('Não foi possível guardar automaticamente. Exporta o save para não perderes o progresso.', true); return false; }
}
function enter(next, { write = true } = {}) {
  career = next;
  draft = [...career.lineups[career.humanClubId]];
  fixtureRound = Math.max(1, career.completedRounds);
  saved = !write;
  if (write) persist();
  view = 'overview';
  render();
}
function navigate(next) {
  if (view === 'squad' && changed() && next !== 'squad' && !confirm('O onze tem alterações por aplicar. Pretendes descartá-las?')) return;
  if (view === 'squad' && next !== 'squad') draft = [...career.lineups[career.humanClubId]];
  if (next === 'match') fixtureRound = career.completedRounds || 1;
  view = next; render();
  document.querySelector('#main-title')?.focus();
}
function changed() {
  return career && (draft.length !== career.lineups[career.humanClubId].length || draft.some(id => !career.lineups[career.humanClubId].includes(id)));
}
function legal() { try { resolveLineup(own(), draft); return true; } catch { return false; } }
function play() {
  if (ended()) return;
  if (changed()) { notify('Aplica ou descarta o onze antes de avançar.', true); return; }
  try { career = advanceRound(career); fixtureRound = career.completedRounds; persist(); view = 'match'; render(); }
  catch (error) { notify(error.message, true); }
}
function start() {
  const recovery = getRecovery();
  const active = recovery.career;
  return '<main class="start"><header class="start-head">'+brand+'<span class="edition">ALPHA 0.1 · MOTOR EXPERIMENTAL</span></header><div class="start-layout"><section class="intro"><span class="kicker">O jogo é teu.</span><h1>Da linha lateral<br>ao topo da liga.</h1><p>Escolhe o teu clube, prepara o onze e conquista a época. Um manager de futebol direto e rápido, onde cada decisão conta.</p><div class="resume-panel">'+(active ? '<div><small>CARREIRA GUARDADA'+(recovery.source === 'backup' ? ' · RECUPERADA' : '')+'</small><h3>'+esc(active.clubs.find(c=>c.id===active.humanClubId).name)+'</h3><span>Jornada '+active.completedRounds+' concluída</span></div><button class="primary" data-action="resume">Continuar carreira <span>→</span></button>' : '<div><small>CARREIRA</small><h3>Começa uma nova história</h3><span>Escolhe um dos seis clubes da liga de teste.</span></div>')+'</div><button class="quiet" data-action="import">Importar save JSON</button>'+(recovery.warning ? '<p class="warning">'+(recovery.source==='backup'?'Save anterior recuperado. O mais recente pode estar danificado.':'Não foi possível ler uma carreira guardada.')+'</p>' : '')+'</section><section class="panel club-picker"><div class="panel-head"><div><span class="kicker">Nova carreira</span><h2>Escolhe o teu clube</h2></div><span class="muted">Liga de teste</span></div><div class="club-list" role="radiogroup" aria-label="Clube">'+demoClubs.map(c=>'<label class="club-option '+(c.id===chosen?'selected':'')+'"><input type="radio" name="club" value="'+c.id+'" '+(c.id===chosen?'checked':'')+'>'+crest(c,'big')+'<span><strong>'+esc(c.name)+'</strong><small>'+c.players.length+' jogadores · 4-3-3</small></span><span class="radio-mark"></span></label>').join('')+'</div><label class="seed-label">Seed da carreira <input id="seed" type="number" min="0" max="4294967295" step="1" value="2001" required></label><button class="primary full" data-action="new">Iniciar carreira <span>→</span></button><small class="muted">Clubes e jogadores fictícios. Época de 10 jornadas.</small></section></div><footer>TOUCHLINE LEGACY <span>Simulação independente · fase de desenvolvimento</span></footer></main>';
}
function shell(content) {
  return '<div class="workspace"><aside>'+brand+'<div class="identity">'+crest(own(),'big')+'<strong>'+esc(own().name)+'</strong><small>Liga de teste</small></div><nav aria-label="Gestão">'+screens.map(([id,label])=>'<button data-view="'+id+'" '+(view===id?'aria-current="page"':'')+'>'+label+'</button>').join('')+'</nav><div class="side-bottom"><button data-action="save">Guardar agora</button><button data-action="export">Exportar save</button><button data-action="import">Importar save</button><button data-action="menu">Menu inicial</button><small>ALPHA 0.1 · BUILD LOCAL</small></div></aside><div class="work-main"><header class="topbar"><div><span class="muted">ÉPOCA DE TESTE</span><strong>Jornada '+career.completedRounds+' / '+maxRounds()+'</strong></div><div class="top-actions"><span class="save-state '+(saved?'':'unsaved')+'"><i></i>'+(saved?'Guardado localmente':'Por guardar')+'</span><button class="primary" data-action="play" '+(ended()||changed()?'disabled':'')+'>'+(ended()?'Época concluída':'Avançar jornada')+' <span>→</span></button></div></header><main class="content">'+content+'</main></div></div>';
}
const heading = (section, title, sub = '') => '<div class="page-heading"><span class="kicker">'+section+'</span><h1 id="main-title" tabindex="-1">'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
function standingsTable(compact=false) {
  return '<div class="table-wrap"><table class="standings"><thead><tr><th>Pos</th><th>Clube</th><th>J</th><th>V</th><th>E</th><th>D</th>'+(compact?'':'<th>GM</th><th>GS</th>')+'<th>DG</th><th>Pts</th></tr></thead><tbody>'+table().map((r,i)=>'<tr class="'+(r.clubId===career.humanClubId?'own':'')+'"><td>'+ (i+1)+'</td><td>'+team(club(r.clubId))+'</td><td>'+r.played+'</td><td>'+r.wins+'</td><td>'+r.draws+'</td><td>'+r.losses+'</td>'+(compact?'':'<td>'+r.goalsFor+'</td><td>'+r.goalsAgainst+'</td>')+'<td>'+r.goalDifference+'</td><td><strong>'+r.points+'</strong></td></tr>').join('')+'</tbody></table></div>';
}
function scoreRow(f) {
  const r=result(f), ownMatch=[f.homeId,f.awayId].includes(career.humanClubId);
  return '<div class="fixture-row '+(ownMatch?'own':'')+'">'+team(club(f.homeId))+'<strong class="fixture-score">'+(r?r.homeGoals+' – '+r.awayGoals:'vs')+'</strong>'+team(club(f.awayId))+'</div>';
}
function overview() {
  const rows=table(), rank=rows.findIndex(r=>r.clubId===career.humanClubId)+1, row=rows[rank-1];
  const next=ended()?null:ownFixture(career.completedRounds+1);
  const prev=career.completedRounds?ownFixture(career.completedRounds):null;
  return heading('Gabinete','Bem-vindo, treinador.','Acompanha o progresso da tua época e prepara o próximo desafio.')+
    '<div class="metrics"><div><span>Posição</span><strong>'+rank+'º</strong><small>de '+career.clubs.length+' clubes</small></div><div><span>Pontos</span><strong>'+row.points+'</strong><small>'+row.wins+' V · '+row.draws+' E · '+row.losses+' D</small></div><div><span>Golos marcados</span><strong>'+row.goalsFor+'</strong><small>'+row.goalsAgainst+' sofridos</small></div><div><span>Época</span><strong>'+Math.round(career.completedRounds/maxRounds()*100)+'%</strong><small>'+career.completedRounds+' de '+maxRounds()+' jornadas</small></div></div>'+
    '<div class="overview-grid"><section class="panel next-panel"><div class="panel-head"><h2>'+(next?'Próximo adversário':'Fim da época')+'</h2><span class="badge">'+(next?'Jornada '+next.round:'Concluída')+'</span></div>'+(next?'<div class="next-match">'+crest(opponent(next),'large')+'<div><h3>'+esc(opponent(next).name)+'</h3><span>'+(next.homeId===career.humanClubId?'Em casa':'Fora')+' · Liga de teste</span></div></div><button class="primary full" data-view="squad">Preparar onze <span>→</span></button>':'<div class="next-match"><div><h3>Campeão: '+esc(rows[0].name)+'</h3><span>Terminaste em '+rank+'º lugar.</span></div></div>')+'</section><section class="panel latest"><div class="panel-head"><h2>Último jogo</h2><span class="muted">'+(prev?'Jornada '+prev.round:'Sem jogos')+'</span></div>'+(prev?scoreRow(prev)+'<button class="quiet" data-view="match">Ver estatísticas →</button>':'<p>A tua estreia ainda está por acontecer.</p>')+'</section><section class="panel wide"><div class="panel-head"><h2>Classificação</h2><button class="quiet" data-view="table">Ver tabela completa →</button></div>'+standingsTable(true)+'</section></div>';
}
function squad() {
  const valid=legal();
  const sorted=[...own().players].sort((a,b)=>positions.indexOf(a.position)-positions.indexOf(b.position)||playerRating(b)-playerRating(a));
  return heading('Equipa','Plantel e onze','Seleciona 11 jogadores para a formação 4-3-3.')+
  '<div class="squad-layout"><section class="panel"><div class="panel-head"><h2>'+esc(own().name)+'</h2><button class="secondary" data-action="auto">Auto-selecionar</button></div><div class="table-wrap"><table class="roster"><thead><tr><th>Onze</th><th>Pos.</th><th>Jogador</th><th>ATQ</th><th>DEF</th><th>TEC</th><th>RES</th><th>Valor</th></tr></thead><tbody>'+
  sorted.map(p=>'<tr class="'+(draft.includes(p.id)?'picked':'')+'"><td><input type="checkbox" class="pick" aria-label="Selecionar '+esc(p.name)+'" data-player="'+esc(p.id)+'" '+(draft.includes(p.id)?'checked':'')+'></td><td><span class="pos '+p.position+'">'+labels[p.position]+'</span></td><td><strong>'+esc(p.name)+'</strong></td>'+[p.attack,p.defence,p.technique,p.stamina].map(n=>'<td class="attr '+(n>=70?'high':'')+'">'+n+'</td>').join('')+'<td><strong>'+Math.round(playerRating(p))+'</strong></td></tr>').join('')+
  '</tbody></table></div></section><section class="panel formation"><div class="panel-head"><h2>Onze inicial</h2><span class="badge">4-3-3</span></div><div class="pitch">'+[...positions].reverse().map(pos=>'<div class="pitch-line">'+own().players.filter(p=>p.position===pos&&draft.includes(p.id)).map(p=>'<div class="shirt"><span>'+labels[pos]+'</span><small>'+esc(p.name.split(' ').at(-1))+'</small></div>').join('')+'</div>').join('')+'</div><div class="selection-count"><strong>'+draft.length+' / 11</strong><span class="'+(valid?'valid':'warning')+'">'+(valid?'Onze válido':'1 GR · 4 DEF · 3 MED · 3 AV')+'</span></div><button class="primary full" data-action="apply" '+(!valid||!changed()?'disabled':'')+'>Aplicar onze</button><button class="quiet full" data-action="reset" '+(!changed()?'disabled':'')+'>Descartar alterações</button></section></div>';
}
function match() {
  const f=ownFixture(fixtureRound), r=result(f), home=club(f.homeId), away=club(f.awayId);
  const roundSelect='<label class="round-select">Jornada <select id="match-round">'+Array.from({length:Math.max(career.completedRounds,1)},(_,i)=>'<option value="'+(i+1)+'" '+(fixtureRound===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label>';
  return heading('Competição','Dia de jogo','Resultados e estatísticas do motor de simulação.')+
  '<section class="panel match-panel"><div class="panel-head"><h2>'+(r?'Resultado final':'Próximo jogo')+'</h2>'+roundSelect+'</div><div class="scoreboard"><div>'+crest(home,'large')+'<h3>'+esc(home.name)+'</h3></div><div class="score"><small>'+(r?'FINAL':'POR JOGAR')+'</small><strong>'+(r?r.homeGoals+' – '+r.awayGoals:'vs')+'</strong><span>Jornada '+f.round+'</span></div><div>'+crest(away,'large')+'<h3>'+esc(away.name)+'</h3></div></div>'+
  (r?'<div class="match-stats"><div><strong>'+r.homeShots+'</strong><span>Remates</span><strong>'+r.awayShots+'</strong></div><div class="stat-bar"><span style="width:'+(100*r.homeShots/(r.homeShots+r.awayShots||1))+'%"></span><span></span></div><small>Estatísticas disponíveis na versão atual: golos e remates.</small></div>':'<div class="match-stats"><button class="primary" data-action="play" '+(changed()?'disabled':'')+'>Disputar jornada →</button></div>')+
  '</section><section class="panel"><div class="panel-head"><h2>Jogos da jornada '+fixtureRound+'</h2></div>'+career.fixtures.filter(f=>f.round===fixtureRound).map(scoreRow).join('')+'</section>';
}
function fixtures() {
  return heading('Competição','Calendário','Todos os jogos da época de teste.')+'<section class="panel"><div class="panel-head"><h2>Época completa</h2><span class="muted">'+career.results.length+' de '+career.fixtures.length+' jogos</span></div>'+Array.from({length:maxRounds()},(_,i)=>'<section class="round"><h3>Jornada '+(i+1)+' <span class="muted">'+(i<career.completedRounds?'Concluída':i===career.completedRounds?'Próxima':'Agendada')+'</span></h3>'+career.fixtures.filter(f=>f.round===i+1).map(scoreRow).join('')+'</section>').join('')+'</section>';
}
function render() {
  app.innerHTML = view==='start'?start():shell(view==='overview'?overview():view==='squad'?squad():view==='match'?match():view==='fixtures'?fixtures():heading('Competição','Classificação','Liga de teste · época única')+'<section class="panel">'+standingsTable()+'</section>');
}

app.addEventListener('change', event => {
  const t=event.target;
  if (t.name==='club') {
    chosen=t.value; document.querySelectorAll('.club-option').forEach(label=>label.classList.toggle('selected',label.querySelector('input').checked));
  } else if (t.matches('[data-player]')) {
    draft=t.checked?[...draft,t.dataset.player]:draft.filter(id=>id!==t.dataset.player);
    const id=t.dataset.player; render(); [...document.querySelectorAll('[data-player]')].find(el=>el.dataset.player===id)?.focus();
  } else if (t.id==='match-round') { fixtureRound=Number(t.value); render(); document.querySelector('#match-round')?.focus(); }
});
app.addEventListener('click', event => {
  const button=event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.view) { navigate(button.dataset.view); return; }
  switch (button.dataset.action) {
    case 'new': {
      const input=document.querySelector('#seed');
      if(!input.reportValidity()) return;
      if(getRecovery().career&&!confirm('Iniciar outra carreira substitui o save automático. Continuar?'))return;
      try { enter(newCareer(demoClubs,chosen,Number(input.value))); } catch(error) { notify(error.message,true); } break;
    }
    case 'resume': {
      const recovery=getRecovery();
      if(recovery.career){enter(recovery.career,{write:false});if(recovery.source==='backup'){saved=false;render();notify('Recuperado o save anterior. Exporta-o para segurança.',true);}} else notify('Não existe um save válido.',true);
      break;
    }
    case 'play': play(); break;
    case 'auto': draft=defaultLineup(own());render();break;
    case 'reset': draft=[...career.lineups[career.humanClubId]];render();break;
    case 'apply':
      try { career=selectLineup(career,draft); const ok=persist(); render(); if(ok)notify('Onze aplicado e guardado.'); }
      catch(error){notify(error.message,true);} break;
    case 'save':
      if(changed()){notify('Aplica o onze antes de guardar.',true);break;}
      if(persist())notify('Carreira guardada.');render();break;
    case 'export': {
      if(changed()){notify('Aplica o onze antes de exportar.',true);break;}
      const url=URL.createObjectURL(new Blob([saveCareer(career)],{type:'application/json'}));
      const link=document.createElement('a'); link.href=url;link.download='touchline-legacy.save.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;
    }
    case 'import': fileInput.click();break;
    case 'menu':
      if ((changed()||!saved)&&!confirm('Existem alterações não guardadas. Pretendes voltar ao menu?'))break;
      career=null;draft=[];view='start';render();break;
  }
});
fileInput.addEventListener('change', async () => {
  const file=fileInput.files[0];fileInput.value='';
  if (!file) return;
  try {
    if(file.size>5_000_000) throw new Error('O ficheiro excede o limite de 5 MB.');
    const next=loadCareer(await file.text());
    if((career||getRecovery().career)&&!confirm('A carreira importada irá substituir o save automático. Continuar?'))return;
    enter(next);
    if(saved)notify('Carreira importada com sucesso.');
  } catch(error){notify('Save inválido: '+error.message,true);}
});
render();
