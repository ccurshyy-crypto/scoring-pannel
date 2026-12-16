export type AppMode = 'login' | 'account' | 'scoring';

export type AccountRoute =
  | 'dashboard'
  | 'online_payment'
  | 'user_plans'
  | 'tickets_usage'
  | 'sub_users'
  | 'change_password';

export type ScoringRoute =
  | 'home'
  | 'tournament'
  | 'tournament_groups'
  | 'tournament_teams'
  | 'team'
  | 'match'
  | 'live_scoring'
  | 'overlay'
  | 'edit_point_table'
  | 'runrate_predictor'
  | 'player_position'
  | 'theme_setup'
  | 'statistics'
  | 'setting';

export interface UserProfile {
  name: string;
  email: string;
  password: string;
  mobile: string;
  theme: ThemeId;
  subscriptionStart: string;
  subscriptionEnd: string;
  planName: 'Monthly' | 'Quarterly' | 'Yearly';
  balanceTournaments: number;
  vmixLink: string;
}

export interface SubUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'Scorer' | 'Operator' | 'Viewer';
  active: boolean;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  date: string;
  planName: string;
  amount: number;
  method: string;
  status: 'Paid' | 'Pending' | 'Failed';
  transactionId: string;
}

export interface TicketUsageRecord {
  id: string;
  tournamentName: string;
  date: string;
  ticketsUsed: number;
  days: number;
  remainingBalance: number;
}

export type TournamentStatus = 'live' | 'upcoming' | 'Expired';
export type TournamentTime = 'Day' | 'Night' | 'Day/Night';
export type TournamentType = 'Knockout' | 'League' | 'League + Knockout';

export interface Tournament {
  id: string;
  name: string;
  shortName: string;
  place: string;
  description: string;
  dates: string;
  totalTickets: number;
  tournamentDays: number;
  balanceTickets: number;
  status: TournamentStatus;
  time: TournamentTime;
  tournamentType: TournamentType;
  wagonWheel: boolean;
  catchOutPopup: boolean;
  active: boolean;
  bannerUrl?: string;
}

export interface TournamentGroup {
  id: string;
  tournamentId: string;
  name: string;
  teamIds: string[];
}

export type TeamColor =
  | 'Default'
  | 'Red'
  | 'Yellow'
  | 'Orange'
  | 'Sky_blue'
  | 'Light_pink'
  | 'Blue'
  | 'Light_green'
  | 'Navy_blue'
  | 'Purple'
  | 'Green';

export type TextColor = 'White' | 'Black' | 'Yellow';

export interface Player {
  id: string;
  teamId: string;
  name: string;
  role: 'Batsman' | 'Bowler' | 'All-Rounder' | 'Wicket-Keeper';
  isCaptain?: boolean;
  battingOrder: number;
  jerseyNumber?: string;
}

export interface Team {
  id: string;
  tournamentId: string;
  name: string;
  shortName: string;
  color: TeamColor;
  textColor: TextColor;
  place: string;
  logoUrl?: string;
}

export type MatchStage = 'GENERAL' | 'QUATER' | 'SEMI-FINAL' | 'FINAL';
export type ExtraType = 'NONE' | 'WD' | 'NB' | 'BYE' | 'LB';
export type DismissalType =
  | 'Bowled'
  | 'Caught'
  | 'LBW'
  | 'Run Out'
  | 'Stumped'
  | 'Hit Wicket'
  | 'Retired Hurt';

export interface BatsmanInningsStats {
  playerId: string;
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  dismissalText: string;
  bowlerId?: string;
  fielderId?: string;
}

export interface BowlerInningsStats {
  playerId: string;
  name: string;
  legalBalls: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
  wides: number;
  noBalls: number;
}

export interface FallOfWicket {
  wicketNumber: number;
  score: number;
  overs: string;
  batsmanId: string;
  batsmanName: string;
  dismissalText: string;
}

export interface BallEvent {
  id: string;
  overNumber: number;
  ballInOver: number;
  bowlerId: string;
  bowlerName: string;
  strikerId: string;
  strikerName: string;
  nonStrikerId: string;
  runsBat: number;
  extraRuns: number;
  extraType: ExtraType;
  isLegalBall: boolean;
  isWicket: boolean;
  dismissalType?: DismissalType;
  dismissedPlayerId?: string;
  dismissedPlayerName?: string;
  fielderId?: string;
  fielderName?: string;
  wagonZone?: { angle: number; distance: number; label: string };
  commentary: string;
  totalScoreAfter: number;
  wicketsAfter: number;
  oversAfter: string;
}

export interface Innings {
  inningsNumber: 1 | 2;
  battingTeamId: string;
  bowlingTeamId: string;
  runs: number;
  wickets: number;
  legalBalls: number;
  extras: {
    wide: number;
    noBall: number;
    bye: number;
    legBye: number;
    penalty: number;
  };
  strikerId: string;
  nonStrikerId: string;
  currentBowlerId: string;
  batsmen: Record<string, BatsmanInningsStats>;
  battingOrderIds: string[];
  bowlers: Record<string, BowlerInningsStats>;
  bowlingOrderIds: string[];
  fallOfWickets: FallOfWicket[];
  balls: BallEvent[];
  currentOverRunsConcededByBowler: number;
  isCompleted: boolean;
}

export interface Match {
  id: string;
  tournamentId: string;
  matchNumber: number;
  stage: MatchStage;
  dayLabel: string;
  dateLabel: string;
  startTime: string;
  endTime: string;
  teamAId: string;
  teamBId: string;
  oversLimit: number;
  tossWinnerId?: string;
  tossDecision?: 'Bat' | 'Bowl';
  status: 'upcoming' | 'live' | 'completed';
  winnerTeamId?: string;
  resultText: string;
  currentInnings: 1 | 2;
  innings1?: Innings;
  innings2?: Innings;
  manOfTheMatch?: string;
}

export interface PointTableOverride {
  teamId: string;
  tournamentId: string;
  played?: number;
  won?: number;
  lost?: number;
  tied?: number;
  noResult?: number;
  points?: number;
  nrr?: number;
}

export type ThemeId =
  | 'theme1'
  | 'theme2'
  | 'theme3'
  | 'theme4'
  | 'theme5'
  | 'theme6'
  | 'theme7'
  | 'theme8';

export type OverlayGraphicMode =
  | 'lower_third'
  | 'batting_card'
  | 'bowling_card'
  | 'match_summary'
  | 'toss'
  | 'wagon_wheel'
  | 'catch_popup'
  | 'points_table';

export interface OverlayState {
  activeMatchId: string;
  graphicMode: OverlayGraphicMode;
  showScorebug: boolean;
  tickerText: string;
  sponsorText: string;
  chromaBackground: 'transparent' | 'green' | 'studio';
  lastCatchPopup?: {
    fielderName: string;
    batsmanName: string;
    bowlerName: string;
    teamName: string;
    timestamp: number;
  };
  lastBoundaryPopup?: {
    runs: 4 | 6;
    batsmanName: string;
    timestamp: number;
  };
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  position: 'bottom' | 'top';
  showTeamLogos: boolean;
  showRunRate: boolean;
  showLastBalls: boolean;
  fontScale: 'compact' | 'standard' | 'broadcast';
}

export interface AppSettings {
  defaultOvers: number;
  ballsPerOver: number;
  wideRuns: number;
  noBallRuns: number;
  rebowlWide: boolean;
  rebowlNoBall: boolean;
  autoSwapOnOver: boolean;
  enableWagonWheelPrompt: boolean;
  enableCatchOutPopup: boolean;
  soundEffects: boolean;
}
