import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCareer, advanceRound, saveCareer } from '../src/core/career.ts';
import { syntheticClubs } from '../src/data/synthetic.ts';
import { readSave, writeSave, SAVE_KEY, BACKUP_KEY } from '../src/adapters/storage.ts';

function memoryStore() {
  const values = new Map<string,string>();
  return { getItem: (key:string) => values.get(key) ?? null, setItem: (key:string,value:string) => { values.set(key,value); } };
}
const fresh = () => newCareer(syntheticClubs(), 'club-1', 42);
test('storage preserves career and previous valid snapshot', () => {
  const store = memoryStore();
  assert.equal(readSave(store).source,'none');
  const first = fresh(), second = advanceRound(first);
  writeSave(store, first);
  writeSave(store, second);
  assert.deepEqual(readSave(store).career, second);
  assert.equal(store.getItem(BACKUP_KEY),saveCareer(first));
});
test('corrupted primary recovers backup without overwriting it', () => {
  const store = memoryStore(), first = fresh();
  writeSave(store, first);
  writeSave(store, advanceRound(first));
  store.setItem(SAVE_KEY, '{bad');
  const recovered = readSave(store);
  assert.equal(recovered.source,'backup');
  assert.deepEqual(recovered.career, first);
  assert.ok(recovered.warning);
  writeSave(store, first);
  assert.equal(store.getItem(BACKUP_KEY), saveCareer(first));
  assert.equal(readSave(store).source,'primary');
});
test('unavailable storage and invalid saves fail safely', () => {
  const unavailable = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.ok(readSave(unavailable).warning);
  assert.throws(() => writeSave(unavailable, fresh()));
  const store = memoryStore(), first = fresh();
  writeSave(store, first);
  assert.throws(() => writeSave(store, {...first, completedRounds: 1}));
  assert.deepEqual(readSave(store).career, first);
});
