import type { Club, Fixture, MatchResult, Player, Position } from './types.ts';
import { createRandom, fixtureSeed } from './random.ts';

const required: Record<Position, number> = { GK: 1, DEF: 4, MID: 3, FWD: 3 };
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function playerRating(player: Player): number {
  return player.position === 'GK'
    ? player.defence * 0.65 + player.technique * 0.25 + player.stamina * 0.10
    : player.position === 'DEF'
      ? player.defence * 0.55 + player.technique * 0.25 + player.stamina * 0.20
      : player.position === 'MID'
        ? player.technique * 0.45 + player.attack * 0.25 + player.defence * 0.15 + player.stamina * 0.15
        : player.attack * 0.55 + player.technique * 0.30 + player.stamina * 0.15;
}

export function defaultLineup(club: Club): string[] {
  const positions = Object.entries(required) as [Position,number][];
  return positions.flatMap(([position,count]) => club.players
    .filter(player => player.position === position)
    .sort((a,b) => playerRating(b) - playerRating(a) || a.id.localeCompare(b.id,'en'))
    .slice(0,count).map(player => player.id));
}

export function resolveLineup(club: Club, ids: string[]): Player[] {
  if (!Array.isArray(ids) || ids.length !== 11 || new Set(ids).size !== 11)
    throw new Error('Select exactly eleven different players.');
  const players = ids.map(id => club.players.find(player => player.id === id));
  if (players.some(player => !player)) throw new Error('Selected player is not in the squad.');
  const selected = players as Player[];
  for (const [position,count] of Object.entries(required)) {
    if (selected.filter(player => player.position === position).length !== count)
      throw new Error(`Invalid formation: expected ${count} ${position}.`);
  }
  return selected;
}

function teamStrength(players: Player[]) {
  const average = (group: Player[], attribute: keyof Pick<Player,'attack'|'defence'|'technique'|'stamina'>) =>
    group.reduce((sum,p) => sum + p[attribute], 0) / group.length;
  const outfield = players.filter(p => p.position !== 'GK');
  const forwards = players.filter(p => p.position === 'FWD');
  const defence = players.filter(p => p.position === 'DEF' || p.position === 'GK');
  const mid = players.filter(p => p.position === 'MID');
  return {
    attack: 0.55 * average(forwards, 'attack') + 0.25 * average(mid,'technique') + 0.20 * average(outfield,'technique'),
    defence: 0.75 * average(defence, 'defence') + 0.25 * average(mid,'defence'),
    stamina: average(outfield,'stamina'),
  };
}

// Original simple opportunity/conversion baseline. Realism is intentionally not calibrated yet.
export function simulate(fixture: Fixture, home: Club, away: Club, homeLineup: string[], awayLineup: string[], seed: number): MatchResult {
  if (fixture.homeId !== home.id || fixture.awayId !== away.id) throw new Error('Fixture/club mismatch.');
  const h = teamStrength(resolveLineup(home, homeLineup));
  const a = teamStrength(resolveLineup(away, awayLineup));
  const random = createRandom(fixtureSeed(seed, fixture.id));
  const play = (team: ReturnType<typeof teamStrength>, opponent: ReturnType<typeof teamStrength>, advantage: number) => {
    const quality = (team.attack - opponent.defence + advantage) / 100;
    const shotsChance = clamp(0.55 + quality * 0.35 + (team.stamina - opponent.stamina) / 500, 0.20, 0.88);
    const conversion = clamp(0.115 + quality * 0.23, 0.035, 0.29);
    let shots = 0, goals = 0;
    for (let opportunity = 0; opportunity < 22; opportunity++) {
      if (random() < shotsChance) {
        shots++;
        if (random() < conversion) goals++;
      }
    }
    return { shots, goals };
  };
  const homeStats = play(h,a,4);
  const awayStats = play(a,h,0);
  return { fixtureId: fixture.id, homeGoals: homeStats.goals, awayGoals: awayStats.goals,
    homeShots: homeStats.shots, awayShots: awayStats.shots };
}
