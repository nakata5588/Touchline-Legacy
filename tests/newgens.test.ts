import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dueEvents, validateHistoryPack } from '../src/companion/history.ts';

const read = (file:string) => JSON.parse(readFileSync(new URL('../data/newgens/'+file,import.meta.url),'utf8'));
const catalog=read('catalog-v0.1.json');
const pack=validateHistoryPack(read('timeline-v0.1.json'));
const normalized=(s:string)=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const validDate=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const ageOn=(dob:string,date:string)=>Number(date.slice(0,4))-Number(dob.slice(0,4))-(date.slice(5)<dob.slice(5)?1:0);
test('historical player catalog: identity, chronology, positions, provenance and ratings',()=>{
  assert.equal(catalog.schemaVersion,1);
  assert.equal(catalog.players.length,29);
  const ids=new Set<string>(), identities=new Map<string,string>();
  for(const p of catalog.players){
    assert.match(p.id,/^player\.[a-z0-9-]+\.\d{4}-\d{2}-\d{2}$/);
    assert.ok(!ids.has(p.id));ids.add(p.id);
    for(const n of [p.name,...p.aliases]){
      const key=normalized(n)+'|'+p.dateOfBirth;
      assert.ok(!identities.has(key)||identities.get(key)===p.id);
      identities.set(key,p.id);
    }
    assert.ok(validDate(p.dateOfBirth)&&validDate(p.proposedDate));
    const season=Number(p.proposedDate.slice(0,4))-(p.proposedDate.slice(5)<'07-01'?1:0);
    assert.equal(p.proposedSeason,season+'/'+String(season+1).slice(-2));
    assert.ok(season>=2002&&season<=2026);
    assert.ok(ageOn(p.dateOfBirth,p.proposedDate)>=15 && ageOn(p.dateOfBirth,p.proposedDate)<=21
      || (ageOn(p.dateOfBirth,p.proposedDate)===14 && p.seniorDebut?.startsWith(p.proposedDate)));
    assert.ok(p.referenceClub.length>0&&p.sourceAnchor.length>0);
    assert.ok(p.nationalities.every((v:string)=>/^[A-Z]{3}$/.test(v)));
    assert.ok(p.nationalities.includes(p.entryNationality));
    assert.ok(p.positions.every((v:string)=>['GK','DC','DL','DR','DM','MC','AMC','AML','AMR','ST'].includes(v)));
    for(const value of [p.ratings.ca,p.ratings.pa]) assert.ok(Number.isInteger(value)&&value>=1&&value<=179);
    assert.ok(p.ratings.ca<=p.ratings.pa);
    if(p.ratings.realisedPeakEstimate!==null) assert.ok(Number.isInteger(p.ratings.realisedPeakEstimate)&&p.ratings.realisedPeakEstimate>=p.ratings.ca&&p.ratings.realisedPeakEstimate<=200);
    assert.ok(p.sources.length>=1&&p.sources.every((v:string)=>new URL(v).protocol==='https:'));
    if(p.earliestEditionEvidence) assert.equal(new URL(p.earliestEditionEvidence.source).protocol,'https:');
    assert.equal(p.bosmanComparison.status,'no_nominal_match');
    assert.ok(p.bosmanComparison.searchTerms.length>0);
    assert.ok(!catalog.alreadyScheduledExamples.some((n:string)=>normalized(n)===normalized(p.name)));
  }
});
test('historical candidates match one notice each and do not replay acknowledged notices',()=>{
  assert.equal(pack.events.length,catalog.players.length);
  const bySubject=new Map(pack.events.map(e=>[e.subjectId,e]));
  for(const p of catalog.players){
    const e=bySubject.get(p.id);
    assert.ok(e);assert.equal(e.kind,'player-entry');
    assert.equal(e.effectiveDate,p.proposedDate);
    assert.equal(e.provenance.reference,p.sources[0]);
    assert.match(e.title,/Proposed eligibility/);
  }
  assert.equal(dueEvents(pack,'2001-07-29','2026-07-01').length,29);
  assert.equal(dueEvents(pack,'2001-07-29','2026-07-01',pack.events.map(e=>e.id)).length,0);
  assert.equal(dueEvents(pack,'2001-07-29','2002-06-30').length,0);
});
