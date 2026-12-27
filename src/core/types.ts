export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Player {
  id: string;
  name: string;
  position: Position;
  attack: number;
  defence: number;
  technique: number;
  stamina: number;
}

export interface Club {
  id: string;
  name: string;
  players: Player[];
}

export interface Fixture {
  id: string;
  round: number;
  homeId: string;
  awayId: string;
}

export interface MatchResult {
  fixtureId: string;
  homeGoals: number;
  awayGoals: number;
  homeShots: number;
  awayShots: number;
}

export interface Career {
  version: 1;
  seed: number;
  humanClubId: string;
  completedRounds: number;
  clubs: Club[];
  fixtures: Fixture[];
  lineups: Record<string, string[]>;
  results: MatchResult[];
}

export interface TableRow {
  clubId: string;
  name: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}
