export type PlayerRole = 'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicketkeeper';

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  battingStyle: 'Right-hand' | 'Left-hand';
  bowlingStyle: string;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  color: string;
  city: string;
  playerIds: string[];
}

export type ExtraType = 'none' | 'wide' | 'noball' | 'bye' | 'legbye';
export type WicketType = 'bowled' | 'caught' | 'lbw' | 'runout' | 'stumped' | 'hitwicket';
export type MatchFormat = 'T20' | 'T10' | 'ODI' | 'Custom';
export type MatchStatus = 'upcoming' | 'live' | 'completed';

export interface BallEvent {
  id: string;
  overNumber: number; // 0-indexed over
  ballInOver: number; // 1..6 for display
  batsmanId: string;
  nonStrikerId: string;
  bowlerId: string;
  runsOffBat: number;
  extras: number;
  extraType: ExtraType;
  isLegalDelivery: boolean;
  isWicket: boolean;
  wicketType?: WicketType;
  dismissedPlayerId?: string;
  fielderId?: string;
  commentary: string;
  timestamp: number;
}

export interface BatterInningsStats {
  playerId: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalText: string;
  battingOrder: number;
}

export interface BowlerInningsStats {
  playerId: string;
  legalBalls: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  wides: number;
  noballs: number;
  dots: number;
}

export interface FallOfWicket {
  wicketNumber: number;
  score: number;
  oversText: string;
  playerId: string;
  playerName: string;
}

export interface ExtrasBreakdown {
  wides: number;
  noballs: number;
  byes: number;
  legbyes: number;
}

export interface Innings {
  inningsNumber: 1 | 2;
  battingTeamId: string;
  bowlingTeamId: string;
  runs: number;
  wickets: number;
  legalBalls: number;
  extras: ExtrasBreakdown;
  strikerId: string | null;
  nonStrikerId: string | null;
  currentBowlerId: string | null;
  lastBowlerId: string | null;
  battingOrderCounter: number;
  battingStats: Record<string, BatterInningsStats>;
  bowlingStats: Record<string, BowlerInningsStats>;
  fallOfWickets: FallOfWicket[];
  events: BallEvent[];
  isCompleted: boolean;
  currentOverRunsConceded: number;
  currentOverLegalBalls: number;
  target?: number;
}

export interface MatchSnapshot {
  status: MatchStatus;
  currentInningsIndex: 0 | 1;
  innings: Innings[];
  resultText: string;
  winnerTeamId?: string;
  needsOpeningPlayers: boolean;
  needsNextBatsman: boolean;
  needsNextBowler: boolean;
}

export interface Match {
  id: string;
  title: string;
  tournamentName: string;
  venue: string;
  date: string;
  format: MatchFormat;
  totalOvers: number;
  playersPerSide: number;
  teamAId: string;
  teamBId: string;
  tossWinnerId: string;
  tossDecision: 'bat' | 'bowl';
  status: MatchStatus;
  currentInningsIndex: 0 | 1;
  innings: Innings[];
  resultText: string;
  winnerTeamId?: string;
  needsOpeningPlayers: boolean;
  needsNextBatsman: boolean;
  needsNextBowler: boolean;
  undoStack: string[];
}

export interface BallInput {
  runs: number;
  extraType: ExtraType;
  noBallRunsOffBat?: boolean;
  isWicket: boolean;
  wicketType?: WicketType;
  dismissedSide?: 'striker' | 'nonStriker';
  fielderId?: string;
}

export interface PointsRow {
  teamId: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  points: number;
  nrr: number;
  runsFor: number;
  oversFacedDecimal: number;
  runsAgainst: number;
  oversBowledDecimal: number;
}

export interface BattingLeaderRow {
  playerId: string;
  playerName: string;
  teamId: string;
  innings: number;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  highestScore: number;
  highestNotOut: boolean;
  notOuts: number;
  average: number;
  strikeRate: number;
  fifties: number;
  hundreds: number;
}

export interface BowlingLeaderRow {
  playerId: string;
  playerName: string;
  teamId: string;
  innings: number;
  legalBalls: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  economy: number;
  bestWickets: number;
  bestRuns: number;
}
