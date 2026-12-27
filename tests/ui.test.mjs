import { test } from 'node:test';
import assert from 'node:assert/strict';

// Exercise the built UI's event and render logic without installing a browser.
// Layout, focus behavior and actual file download require a real-browser smoke test.
test('built UI completes the career loop and recovers saved progress', async () => {
  const values = new Map(), listeners = {}, fileListeners = {}, notice = {};
  const root = { innerHTML: '', addEventListener(type, cb) { listeners[type] = cb; } };
  const fileInput = { files: [], addEventListener(type,cb) { fileListeners[type]=cb; } };
  const seed = { value: '2001', reportValidity: () => true };
  const nodes = { '#app': root, '#notice': notice, '#import-file': fileInput, '#seed': seed };
  globalThis.document = { querySelector: id => nodes[id] ?? null, querySelectorAll: () => [] };
  globalThis.localStorage = { getItem: key=>values.get(key)??null, setItem: (key,v)=>values.set(key,v) };
  globalThis.confirm = () => true;
  const timer = globalThis.setTimeout;
  globalThis.setTimeout = () => 0;
  try {
    await import('../dist/app.js');
    assert.match(root.innerHTML,/Escolhe o teu clube/);
    const click = (key, value) => listeners.click({target:{closest:()=>({dataset:{[key]:value},disabled:false})}});
    const state = () => JSON.parse(values.get('touchline-legacy.career.v1'));
    listeners.change({target:{name:'club',value:'club-3'}});
    click('action','new');
    assert.equal(state().humanClubId,'club-3');
    assert.match(root.innerHTML,/Bem-vindo, treinador/);
    click('view','squad');
    assert.match(root.innerHTML,/Plantel e onze/);
    const initial=state(), club=initial.clubs.find(c=>c.id==='club-3');
    const keeper=club.players.find(p=>p.position==='GK'&&initial.lineups['club-3'].includes(p.id));
    const replacement=club.players.find(p=>p.position==='GK'&&p.id!==keeper.id);
    const change=(id,checked)=>listeners.change({target:{matches:()=>true,dataset:{player:id},checked}});
    change(keeper.id,false);
    assert.match(root.innerHTML,/Onze válido|1 GR · 4 DEF · 3 MED · 3 AV/);
    click('action','play');
    assert.equal(state().completedRounds,0);
    change(replacement.id,true);
    click('action','apply');
    assert.ok(state().lineups['club-3'].includes(replacement.id));
    assert.ok(!state().lineups['club-3'].includes(keeper.id));
    for(let i=1;i<=10;i++) {
      click('action','play');
      assert.equal(state().completedRounds,i);
      assert.equal(state().results.length,i*3);
      assert.match(root.innerHTML,/Resultado final/);
      if(i===1) {
        const previous=state();
        click('action','menu');
        assert.match(root.innerHTML,/Continuar carreira/);
        click('action','resume');
        assert.deepEqual(state(),previous);
      }
    }
    const end=state();
    click('action','play');
    assert.deepEqual(state(),end);
    assert.match(root.innerHTML,/Época concluída/);
    click('view','table');
    assert.match(root.innerHTML,/Classificação/);
    assert.equal((root.innerHTML.match(/<tbody>/g)||[]).length,1);
    click('view','fixtures');
    assert.match(root.innerHTML,/30 de 30 jogos/);
    click('action','menu');
    fileInput.files=[{size:JSON.stringify(end).length,text:async()=>JSON.stringify(end)}];
    await fileListeners.change();
    assert.deepEqual(state(),end);
    values.set('touchline-legacy.career.v1','damaged');
    click('action','menu');
    assert.match(root.innerHTML,/Save anterior recuperado/);
    click('action','resume');
    assert.match(root.innerHTML,/Jornada 9 \/ 10/);
    assert.match(root.innerHTML,/Por guardar/);
  } finally { globalThis.setTimeout=timer; }
});
