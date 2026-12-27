import { newCareer, advanceRound, loadCareer, saveCareer } from '../core/career.ts';
import { standings } from '../core/league.ts';
import { syntheticClubs } from '../data/synthetic.ts';

const clubs = syntheticClubs();
const chosen = process.argv[2] ?? clubs[0].id;
const initial = newCareer(clubs, chosen, 202701);
const career = advanceRound(initial);
const reloaded = loadCareer(saveCareer(career));

console.log('TOUCHLINE LEGACY • technical demo');
console.log('Selected club:', clubs.find(c => c.id === chosen)?.name);
console.log('Round', reloaded.completedRounds);
for (const result of reloaded.results) {
  const fixture = reloaded.fixtures.find(f => f.id === result.fixtureId)!;
  console.log(`${clubs.find(c => c.id === fixture.homeId)!.name} ${result.homeGoals}–${result.awayGoals} ${clubs.find(c => c.id === fixture.awayId)!.name}`);
}
console.table(standings(reloaded.clubs,reloaded.fixtures,reloaded.results).map(({name,played,wins,draws,losses,goalsFor,goalsAgainst,goalDifference,points}) =>
  ({name,played,wins,draws,losses,goalsFor,goalsAgainst,goalDifference,points})));
console.log('Save/load round trip:', JSON.stringify(career) === JSON.stringify(reloaded) ? 'OK' : 'FAILED');
