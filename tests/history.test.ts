import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dueEvents, validateHistoryPack } from '../src/companion/history.ts';
const event=(id:string,date:string,kind='player-entry')=>({id,kind,effectiveDate:date,subjectId:'fictional:'+id,title:'Fictional example',provenance:{type:'fictional',reference:'Original test'}});
const pack=(events:unknown[])=>({version:1,id:'test',events});
test('history handles early starts and future events without forcing outcomes',()=>{
  const input=pack([event('later','2002-07-01','staff-entry'),event('early','1992-09-01','club-founded'),event('same','2001-07-29','sponsor-start')]);
  const timeline=validateHistoryPack(input);
  assert.deepEqual(timeline.events.map(e=>e.id),['early','same','later']);
  assert.deepEqual(dueEvents(timeline,'1992-08-31','2001-07-29').map(e=>e.id),['early','same']);
  assert.deepEqual(dueEvents(timeline,'2001-07-29','2002-07-01').map(e=>e.id),['later']);
  assert.deepEqual(dueEvents(timeline,'1992-08-31','2002-07-01',['early','later']).map(e=>e.id),['same']);
  assert.equal(input.events.length,3);
});
test('timeline rejects malformed dates and duplicate events, requires provenance',()=>{
  for(const events of [[event('x','2001-02-29')],[event('x','2000-02-29'),event('x','2002-01-01')],[event('p','2001-07-01','force-result')],[{...event('x','2001-07-29'),provenance:null}]])
    assert.throws(()=>validateHistoryPack(pack(events)),/Invalid/);
  const good=validateHistoryPack(pack([event('x','2000-02-29')]));
  assert.throws(()=>dueEvents(good,'2002-01-01','2001-01-01'));
  assert.deepEqual(dueEvents(good,'2000-02-28','2000-02-29').map(e=>e.id),['x']);
});
