import type { Career, Club } from './types.ts';
import { schedule, standings } from './league.ts';
import { defaultLineup, resolveLineup, simulate } from './simulation.ts';

export function newCareer(clubsInput: Club[], humanClubId: string, seed: number): Career {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) throw new Error('Seed must be an unsigned 32-bit integer.');
  const clubs = structuredClone(clubsInput);
  const fixtures = schedule(clubs);
  if (!clubs.some(club => club.id === humanClubId)) throw new Error('Select an existing club.');
  const lineups = Object.fromEntries(clubs.map(club => [club.id, defaultLineup(club)]));
  for (const club of clubs) resolveLineup(club, lineups[club.id]);
  return { version: 1, seed, humanClubId, completedRounds: 0, clubs, fixtures, lineups, results: [] };
}

export function selectLineup(career: Career, playerIds: string[]): Career {
  const club = career.clubs.find(club => club.id === career.humanClubId);
  if (!club) throw new Error('Human club missing.');
  resolveLineup(club, playerIds);
  return { ...career, lineups: { ...career.lineups, [club.id]: [...playerIds] } };
}

export function advanceRound(career: Career): Career {
  const round = career.completedRounds + 1;
  const fixtures = career.fixtures.filter(fixture => fixture.round === round);
  if (!fixtures.length) throw new Error('Season has ended.');
  const clubs = new Map(career.clubs.map(club => [club.id,club]));
  const completed = new Set(career.results.map(result => result.fixtureId));
  const results = fixtures.map(fixture => {
    if (completed.has(fixture.id)) throw new Error('Round already processed.');
    const home = clubs.get(fixture.homeId);
    const away = clubs.get(fixture.awayId);
    if (!home || !away) throw new Error('Fixture has unknown club.');
    return simulate(fixture, home, away, career.lineups[home.id], career.lineups[away.id], career.seed);
  });
  return { ...career, completedRounds: round, results: [...career.results, ...results] };
}

export function saveCareer(career: Career): string {
  return JSON.stringify(career);
}

export function loadCareer(json: string): Career {
  let value: Career;
  try { value = JSON.parse(json); }
  catch { throw new Error('Invalid career JSON.'); }
  if (!value || value.version !== 1) throw new Error('Unsupported career schema version.');
  if (!Array.isArray(value.clubs) || !Array.isArray(value.fixtures) || !Array.isArray(value.results) ||
      !value.lineups || typeof value.lineups !== 'object' ||
      !Number.isInteger(value.completedRounds) || value.completedRounds < 0 ||
      !Number.isInteger(value.seed) || value.seed < 0 || value.seed > 0xffffffff) throw new Error('Invalid career structure.');
  const playerIds = new Set<string>();
  for (const club of value.clubs) {
    if (!club || typeof club.id !== 'string' || typeof club.name !== 'string' || !Array.isArray(club.players)) throw new Error('Invalid club.');
    for (const p of club.players) {
      if (!p || typeof p.id !== 'string' || playerIds.has(p.id) || typeof p.name !== 'string' ||
          !['GK','DEF','MID','FWD'].includes(p.position) ||
          ['attack','defence','technique','stamina'].some(key => {
            const n = p[key as keyof typeof p];
            return typeof n !== 'number' || !Number.isFinite(n) || n < 1 || n > 100;
          })) throw new Error('Invalid player.');
      playerIds.add(p.id);
    }
    if (!Object.hasOwn(value.lineups,club.id)) throw new Error('Club lineup missing.');
    resolveLineup(club,value.lineups[club.id]);
  }
  if (!value.clubs.some(club => club.id === value.humanClubId)) throw new Error('Human club missing.');
  const expectedFixtures = schedule(value.clubs);
  if (value.fixtures.length !== expectedFixtures.length || expectedFixtures.some((f,i) => {
    const x = value.fixtures[i];
    return !x || f.id !== x.id || f.round !== x.round || f.homeId !== x.homeId || f.awayId !== x.awayId;
  })) throw new Error('Invalid fixture list.');
  const maxRounds = (value.clubs.length - 1) * 2;
  if (value.completedRounds > maxRounds) throw new Error('Invalid round index.');
  const expectedResults = new Set(value.fixtures.filter(f => f.round <= value.completedRounds).map(f => f.id));
  for (const result of value.results) {
    if (!result || !expectedResults.delete(result.fixtureId) ||
        [result.homeGoals,result.awayGoals,result.homeShots,result.awayShots].some(n => !Number.isInteger(n) || n < 0) ||
        result.homeGoals > result.homeShots || result.awayGoals > result.awayShots ||
        result.homeShots > 22 || result.awayShots > 22) throw new Error('Invalid match result.');
  }
  if (expectedResults.size) throw new Error('Missing completed fixture result.');
  standings(value.clubs,value.fixtures,value.results);
  return value;
}
