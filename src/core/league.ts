import type { Club, Fixture, MatchResult, TableRow } from './types.ts';

export function schedule(clubs: Club[]): Fixture[] {
  const ids = clubs.map(club => club.id);
  if (ids.length < 2 || ids.length % 2 !== 0 || new Set(ids).size !== ids.length) {
    throw new Error('Competition needs an even number of distinct clubs.');
  }
  const rotation = [...ids];
  const rounds = ids.length - 1;
  const first: Fixture[] = [];
  for (let round = 1; round <= rounds; round++) {
    for (let i = 0; i < ids.length / 2; i++) {
      const pair = [rotation[i], rotation[rotation.length - 1 - i]];
      const [homeId, awayId] = (round + i) % 2 ? pair : pair.toReversed();
      first.push({ id: `r${round}-${i + 1}`, round, homeId, awayId });
    }
    rotation.splice(1, 0, rotation.pop()!);
  }
  const second = first.map((fixture, index) => {
    const round = fixture.round + rounds;
    return {
      id: `r${round}-${(index % (ids.length / 2)) + 1}`,
      round,
      homeId: fixture.awayId,
      awayId: fixture.homeId,
    };
  });
  return [...first, ...second];
}

export function standings(clubs: Club[], fixtures: Fixture[], results: MatchResult[]): TableRow[] {
  const rows = new Map(clubs.map(club => [club.id, {
    clubId: club.id, name: club.name, played: 0, wins: 0, draws: 0, losses: 0,
    goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0,
  }]));
  const fixturesById = new Map(fixtures.map(fixture => [fixture.id, fixture]));
  const seen = new Set<string>();
  for (const result of results) {
    if (seen.has(result.fixtureId)) throw new Error('Duplicate match result.');
    seen.add(result.fixtureId);
    const fixture = fixturesById.get(result.fixtureId);
    if (!fixture) throw new Error('Unknown fixture.');
    const home = rows.get(fixture.homeId);
    const away = rows.get(fixture.awayId);
    if (!home || !away) throw new Error('Unknown club.');
    for (const [row, gf, ga] of [[home, result.homeGoals, result.awayGoals], [away, result.awayGoals, result.homeGoals]] as const) {
      row.played++;
      row.goalsFor += gf;
      row.goalsAgainst += ga;
      row.goalDifference = row.goalsFor - row.goalsAgainst;
      if (gf > ga) { row.wins++; row.points += 3; }
      else if (gf === ga) { row.draws++; row.points++; }
      else row.losses++;
    }
  }
  return [...rows.values()].sort((a,b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.clubId.localeCompare(b.clubId, 'en'));
}
