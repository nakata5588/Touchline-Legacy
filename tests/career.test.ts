import test from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, selectLineup, advanceRound, saveCareer, loadCareer } from '../src/core/career.ts';
import { schedule, standings } from '../src/core/league.ts';
import { resolveLineup } from '../src/core/simulation.ts';
import { syntheticClubs } from '../src/data/synthetic.ts';

const start = () => newCareer(syntheticClubs(), 'club-1', 42);

test('six-club double round robin has 30 unique fixtures and ten rounds', () => {
  const clubs = syntheticClubs();
  const fixtures = schedule(clubs);
  assert.equal(fixtures.length,30);
  const pairs = new Set(fixtures.map(f => `${f.homeId}|${f.awayId}`));
  assert.equal(pairs.size,30);
  assert.equal(new Set(fixtures.map(f => f.id)).size,30);
  for (let round=1; round<=10; round++) {
    const matches = fixtures.filter(f => f.round === round);
    assert.equal(matches.length,3);
    assert.equal(new Set(matches.flatMap(f => [f.homeId,f.awayId])).size,6);
  }
});

test('each club is at home five times and away five times', () => {
  const clubs = syntheticClubs();
  const fixtures = schedule(clubs);
  for (const club of clubs) {
    assert.equal(fixtures.filter(f => f.homeId === club.id).length,5);
    assert.equal(fixtures.filter(f => f.awayId === club.id).length,5);
  }
});

test('initial career has valid XI and rejects non-squad players or duplicated IDs', () => {
  const career = start();
  const lineup = career.lineups[career.humanClubId];
  assert.equal(resolveLineup(career.clubs[0],lineup).length,11);
  assert.throws(() => selectLineup(career,[...lineup.slice(0,10),lineup[0]]));
  assert.throws(() => selectLineup(career,[...lineup.slice(0,10),'nonexistent']));
  const alternative = career.clubs[0].players.find(p => p.position === 'FWD' && !lineup.includes(p.id))!;
  const changed = [...lineup.slice(0,10),alternative.id];
  assert.deepEqual(selectLineup(career,changed).lineups[career.humanClubId],changed);
  assert.notDeepEqual(career.lineups[career.humanClubId],changed);
});

test('advancing a round is deterministic and does not mutate prior snapshot', () => {
  const career = start();
  const first = advanceRound(career);
  assert.deepEqual(first,advanceRound(start()));
  assert.equal(career.completedRounds,0);
  assert.equal(career.results.length,0);
  assert.equal(first.completedRounds,1);
  assert.equal(first.results.length,3);
});

test('save/reload preserves career and deterministic continuation', () => {
  const first = advanceRound(start());
  const loaded = loadCareer(saveCareer(first));
  assert.deepEqual(loaded,first);
  assert.deepEqual(advanceRound(loaded),advanceRound(first));
});

test('save rejects unknown schema, missing results, duplicates and tampered fixtures', () => {
  const first = advanceRound(start());
  assert.throws(() => loadCareer('bad json'),/Invalid career JSON/);
  assert.throws(() => loadCareer(JSON.stringify({...first,version:2})),/schema version/);
  assert.throws(() => loadCareer(saveCareer({...first,results:first.results.slice(1)})),/Missing completed/);
  assert.throws(() => loadCareer(saveCareer({...first,results:[...first.results,first.results[0]]})),/Invalid match result/);
  const fixtures = first.fixtures.map((f,i) => i ? f : {...f,awayId:f.homeId});
  assert.throws(() => loadCareer(saveCareer({...first,fixtures})),/Invalid fixture list/);
});

test('complete season maintains standings and result invariants, then stops', () => {
  let career = start();
  for(let i=0;i<10;i++) career = advanceRound(career);
  assert.equal(career.results.length,30);
  assert.equal(new Set(career.results.map(r => r.fixtureId)).size,30);
  const table = standings(career.clubs,career.fixtures,career.results);
  for (const row of table) {
    assert.equal(row.played,10);
    assert.equal(row.wins+row.draws+row.losses,row.played);
    assert.equal(row.points,row.wins*3+row.draws);
    assert.equal(row.goalDifference,row.goalsFor-row.goalsAgainst);
  }
  assert.equal(table.reduce((sum,r) => sum+r.goalsFor,0),table.reduce((sum,r) => sum+r.goalsAgainst,0));
  assert.equal(table.reduce((sum,r) => sum+r.wins,0),table.reduce((sum,r) => sum+r.losses,0));
  assert.ok(career.results.every(r => r.homeGoals<=r.homeShots && r.awayGoals<=r.awayShots));
  assert.deepEqual(loadCareer(saveCareer(career)),career);
  assert.throws(() => advanceRound(career),/Season has ended/);
});
