import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_GROUPS,
  DEFAULT_MATCHES,
  DEFAULT_OVERLAY_STATE,
  DEFAULT_PAYMENTS,
  DEFAULT_PLAYERS,
  DEFAULT_POINT_OVERRIDES,
  DEFAULT_SETTINGS,
  DEFAULT_SUB_USERS,
  DEFAULT_TEAMS,
  DEFAULT_THEMES,
  DEFAULT_TICKET_USAGE,
  DEFAULT_TOURNAMENTS,
  DEFAULT_USER,
} from '../data/seedData';
import {
  AccountRoute,
  AppMode,
  AppSettings,
  BallEvent,
  BatsmanInningsStats,
  BowlerInningsStats,
  DismissalType,
  ExtraType,
  Innings,
  Match,
  OverlayGraphicMode,
  OverlayState,
  PaymentRecord,
  Player,
  PointTableOverride,
  ScoringRoute,
  SubUser,
  Team,
  ThemeConfig,
  ThemeId,
  TicketUsageRecord,
  Tournament,
  TournamentGroup,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'dbn_media_cricket_panel_v1';

interface PersistedState {
  isAuthenticated: boolean;
  appMode: AppMode;
  accountRoute: AccountRoute;
  scoringRoute: ScoringRoute;
  activeScoringMatchId: string;
  user: UserProfile;
  subUsers: SubUser[];
  payments: PaymentRecord[];
  ticketUsage: TicketUsageRecord[];
  tournaments: Tournament[];
  groups: TournamentGroup[];
  teams: Team[];
  players: Player[];
  matches: Match[];
  pointOverrides: PointTableOverride[];
  themes: ThemeConfig[];
  overlayState: OverlayState;
  settings: AppSettings;
}

const INITIAL_STATE: PersistedState = {
  isAuthenticated: false,
  appMode: 'login',
  accountRoute: 'dashboard',
  scoringRoute: 'home',
  activeScoringMatchId: 'm-5-live',
  user: DEFAULT_USER,
  subUsers: DEFAULT_SUB_USERS,
  payments: DEFAULT_PAYMENTS,
  ticketUsage: DEFAULT_TICKET_USAGE,
  tournaments: DEFAULT_TOURNAMENTS,
  groups: DEFAULT_GROUPS,
  teams: DEFAULT_TEAMS,
  players: DEFAULT_PLAYERS,
  matches: DEFAULT_MATCHES,
  pointOverrides: DEFAULT_POINT_OVERRIDES,
  themes: DEFAULT_THEMES,
  overlayState: DEFAULT_OVERLAY_STATE,
  settings: DEFAULT_SETTINGS,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      user: { ...INITIAL_STATE.user, ...(parsed.user || {}) },
      overlayState: { ...INITIAL_STATE.overlayState, ...(parsed.overlayState || {}) },
      settings: { ...INITIAL_STATE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function formatOvers(legalBalls: number, ballsPerOver = 6): string {
  const completed = Math.floor(legalBalls / ballsPerOver);
  const rem = legalBalls % ballsPerOver;
  return `${completed}.${rem}`;
}

export interface RecordBallInput {
  matchId: string;
  runsBat: number;
  extraType: ExtraType;
  extraRuns?: number;
  isWicket?: boolean;
  dismissalType?: DismissalType;
  dismissedPlayerId?: string;
  fielderId?: string;
  nextBatsmanId?: string;
  wagonZone?: { angle: number; distance: number; label: string };
}

interface AppContextValue {
  state: PersistedState;
  activeTournament: Tournament;
  toast: string | null;
  showToast: (msg: string) => void;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  setAppMode: (mode: AppMode) => void;
  setAccountRoute: (route: AccountRoute) => void;
  setScoringRoute: (route: ScoringRoute) => void;
  openLiveScoring: (matchId: string) => void;
  // User Account actions
  updatePassword: (currentPass: string, newPass: string) => { ok: boolean; error?: string };
  addSubUser: (sub: Omit<SubUser, 'id' | 'createdAt'>) => void;
  toggleSubUser: (id: string) => void;
  deleteSubUser: (id: string) => void;
  purchasePlanOrTickets: (planName: string, amount: number, addTickets: number, method: string) => void;
  // Tournament actions
  createTournament: (data: Omit<Tournament, 'id' | 'active'>) => void;
  updateTournament: (id: string, data: Partial<Tournament>) => void;
  activateTournament: (id: string) => void;
  // Group actions
  createGroup: (tournamentId: string, name: string) => void;
  deleteGroup: (groupId: string) => void;
  toggleTeamInGroup: (groupId: string, teamId: string) => void;
  // Team & Player actions
  createTeam: (data: Omit<Team, 'id'>) => Team;
  updateTeam: (id: string, data: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  addPlayer: (data: Omit<Player, 'id'>) => Player;
  updatePlayer: (id: string, data: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  reorderPlayers: (teamId: string, orderedIds: string[]) => void;
  // Match & Live Scoring actions
  createMatch: (data: {
    tournamentId: string;
    stage: Match['stage'];
    dayLabel: string;
    dateLabel: string;
    startTime: string;
    teamAId: string;
    teamBId: string;
    oversLimit: number;
    tossWinnerId: string;
    tossDecision: 'Bat' | 'Bowl';
  }) => Match;
  updateMatch: (id: string, data: Partial<Match>) => void;
  deleteMatch: (id: string) => void;
  setupInningsPlayers: (
    matchId: string,
    inningsNum: 1 | 2,
    strikerId: string,
    nonStrikerId: string,
    bowlerId: string
  ) => void;
  recordBall: (input: RecordBallInput) => void;
  undoLastBall: (matchId: string) => void;
  swapStrike: (matchId: string) => void;
  changeBowler: (matchId: string, bowlerId: string) => void;
  selectNextBatsman: (matchId: string, batsmanId: string) => void;
  addPenaltyRuns: (matchId: string, runs: number) => void;
  startSecondInnings: (
    matchId: string,
    strikerId: string,
    nonStrikerId: string,
    bowlerId: string
  ) => void;
  completeMatch: (matchId: string, winnerTeamId?: string, resultText?: string, manOfTheMatch?: string) => void;
  // Points table, Theme, Overlay, Settings
  savePointOverride: (override: PointTableOverride) => void;
  resetPointOverrides: (tournamentId: string) => void;
  setActiveTheme: (themeId: ThemeId, updates?: Partial<ThemeConfig>) => void;
  updateOverlayState: (updates: Partial<OverlayState>) => void;
  setOverlayGraphicMode: (mode: OverlayGraphicMode) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota issues
    }
  }, [state]);

  // Cross-tab sync for vMix Overlay tab
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const next = JSON.parse(e.newValue) as PersistedState;
          setState(next);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const activeTournament =
    state.tournaments.find((t) => t.active) || state.tournaments[0];

  const login = (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.includes('@') || password.length < 4) {
      return {
        ok: false,
        error: 'Please enter a valid email and password (min 4 characters).',
      };
    }

    const isDefaultEmail = normalized === state.user.email.toLowerCase();
    if (isDefaultEmail && password !== state.user.password) {
      return {
        ok: false,
        error: 'Incorrect password for this account.',
      };
    }

    const subMatch = state.subUsers.find(
      (s) => s.email.toLowerCase() === normalized
    );
    if (subMatch && !subMatch.active) {
      return {
        ok: false,
        error: 'This sub-user account is currently disabled.',
      };
    }

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      appMode: 'account',
      accountRoute: 'dashboard',
      user:
        isDefaultEmail || subMatch
          ? prev.user
          : { ...prev.user, email: email.trim(), password },
    }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      appMode: 'login',
    }));
  };

  const setAppMode = (mode: AppMode) =>
    setState((prev) => ({ ...prev, appMode: mode }));

  const setAccountRoute = (route: AccountRoute) =>
    setState((prev) => ({ ...prev, accountRoute: route }));

  const setScoringRoute = (route: ScoringRoute) =>
    setState((prev) => ({ ...prev, scoringRoute: route }));

  const openLiveScoring = (matchId: string) => {
    setState((prev) => ({
      ...prev,
      appMode: 'scoring',
      scoringRoute: 'live_scoring',
      activeScoringMatchId: matchId,
      overlayState: {
        ...prev.overlayState,
        activeMatchId: matchId,
      },
    }));
  };

  const updatePassword = (currentPass: string, newPass: string) => {
    if (currentPass !== state.user.password) {
      return { ok: false, error: 'Current password does not match.' };
    }
    if (newPass.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, password: newPass },
    }));
    showToast('Password updated successfully');
    return { ok: true };
  };

  const addSubUser = (sub: Omit<SubUser, 'id' | 'createdAt'>) => {
    const newSub: SubUser = {
      ...sub,
      id: `su-${Date.now()}`,
      createdAt: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setState((prev) => ({ ...prev, subUsers: [newSub, ...prev.subUsers] }));
    showToast(`Sub-user ${sub.name} added`);
  };

  const toggleSubUser = (id: string) => {
    setState((prev) => ({
      ...prev,
      subUsers: prev.subUsers.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
    }));
  };

  const deleteSubUser = (id: string) => {
    setState((prev) => ({
      ...prev,
      subUsers: prev.subUsers.filter((s) => s.id !== id),
    }));
    showToast('Sub-user removed');
  };

  const purchasePlanOrTickets = (
    planName: string,
    amount: number,
    addTickets: number,
    method: string
  ) => {
    const record: PaymentRecord = {
      id: `pay-${Date.now()}`,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      planName,
      amount,
      method,
      status: 'Paid',
      transactionId: `TXN_DBN_${Math.floor(100000 + Math.random() * 900000)}`,
    };
    setState((prev) => ({
      ...prev,
      payments: [record, ...prev.payments],
      user: {
        ...prev.user,
        balanceTournaments: prev.user.balanceTournaments + addTickets,
      },
    }));
    showToast(`Payment successful! Added ${addTickets} tournament ticket(s).`);
  };

  const createTournament = (data: Omit<Tournament, 'id' | 'active'>) => {
    const id = `t-${Date.now()}`;
    const created: Tournament = {
      ...data,
      id,
      active: false,
    };
    setState((prev) => ({
      ...prev,
      tournaments: [created, ...prev.tournaments],
      ticketUsage: [
        {
          id: `tu-${Date.now()}`,
          tournamentName: data.name,
          date: new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          ticketsUsed: data.totalTickets || 1,
          days: data.tournamentDays || 1,
          remainingBalance: Math.max(0, prev.user.balanceTournaments - (data.totalTickets || 1)),
        },
        ...prev.ticketUsage,
      ],
    }));
    showToast(`Tournament "${data.shortName || data.name}" created`);
  };

  const updateTournament = (id: string, data: Partial<Tournament>) => {
    setState((prev) => ({
      ...prev,
      tournaments: prev.tournaments.map((t) => (t.id === id ? { ...t, ...data } : t)),
    }));
    showToast('Tournament updated');
  };

  const activateTournament = (id: string) => {
    setState((prev) => ({
      ...prev,
      tournaments: prev.tournaments.map((t) => ({
        ...t,
        active: t.id === id,
      })),
    }));
    const target = state.tournaments.find((t) => t.id === id);
    if (target) showToast(`Activated tournament: ${target.shortName}`);
  };

  const createGroup = (tournamentId: string, name: string) => {
    const group: TournamentGroup = {
      id: `grp-${Date.now()}`,
      tournamentId,
      name,
      teamIds: [],
    };
    setState((prev) => ({ ...prev, groups: [...prev.groups, group] }));
    showToast(`Group "${name}" created`);
  };

  const deleteGroup = (groupId: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.filter((g) => g.id !== groupId),
    }));
    showToast('Group deleted');
  };

  const toggleTeamInGroup = (groupId: string, teamId: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== groupId) return g;
        const exists = g.teamIds.includes(teamId);
        return {
          ...g,
          teamIds: exists
            ? g.teamIds.filter((id) => id !== teamId)
            : [...g.teamIds, teamId],
        };
      }),
    }));
  };

  const createTeam = (data: Omit<Team, 'id'>) => {
    const id = `tm-${Date.now()}`;
    const team: Team = { ...data, id };
    const defaultSquad: Player[] = Array.from({ length: 11 }, (_, idx) => ({
      id: `pl-${id}-${idx + 1}`,
      teamId: id,
      name: `${data.shortName || 'Player'} ${idx + 1}`,
      role: idx < 3 ? 'Batsman' : idx < 7 ? 'All-Rounder' : 'Bowler',
      isCaptain: idx === 0,
      battingOrder: idx + 1,
      jerseyNumber: String(idx + 1),
    }));
    setState((prev) => ({
      ...prev,
      teams: [team, ...prev.teams],
      players: [...prev.players, ...defaultSquad],
    }));
    showToast(`Team "${data.name}" created with 11 default squad slots`);
    return team;
  };

  const updateTeam = (id: string, data: Partial<Team>) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.map((t) => (t.id === id ? { ...t, ...data } : t)),
    }));
    showToast('Team updated');
  };

  const deleteTeam = (id: string) => {
    setState((prev) => ({
      ...prev,
      teams: prev.teams.filter((t) => t.id !== id),
      players: prev.players.filter((p) => p.teamId !== id),
    }));
    showToast('Team deleted');
  };

  const addPlayer = (data: Omit<Player, 'id'>) => {
    const player: Player = { ...data, id: `pl-${Date.now()}-${Math.floor(Math.random() * 1000)}` };
    setState((prev) => ({ ...prev, players: [...prev.players, player] }));
    showToast(`Added player ${player.name}`);
    return player;
  };

  const updatePlayer = (id: string, data: Partial<Player>) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) => (p.id === id ? { ...p, ...data } : p)),
    }));
  };

  const deletePlayer = (id: string) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.filter((p) => p.id !== id),
    }));
    showToast('Player removed');
  };

  const reorderPlayers = (teamId: string, orderedIds: string[]) => {
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.teamId !== teamId) return p;
        const idx = orderedIds.indexOf(p.id);
        return idx >= 0 ? { ...p, battingOrder: idx + 1 } : p;
      }),
    }));
    showToast('Batting order saved');
  };

  const createInningsObject = (
    inningsNumber: 1 | 2,
    battingTeamId: string,
    bowlingTeamId: string,
    strikerId: string,
    nonStrikerId: string,
    bowlerId: string,
    playersList: Player[]
  ): Innings => {
    const getPlayerName = (pid: string) =>
      playersList.find((p) => p.id === pid)?.name || 'Player';
    const strikerName = getPlayerName(strikerId);
    const nonStrikerName = getPlayerName(nonStrikerId);
    const bowlerName = getPlayerName(bowlerId);

    const batsmen: Record<string, BatsmanInningsStats> = {};
    const battingOrderIds: string[] = [];
    if (strikerId) {
      batsmen[strikerId] = {
        playerId: strikerId,
        name: strikerName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        dismissalText: 'not out',
      };
      battingOrderIds.push(strikerId);
    }
    if (nonStrikerId && nonStrikerId !== strikerId) {
      batsmen[nonStrikerId] = {
        playerId: nonStrikerId,
        name: nonStrikerName,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        dismissalText: 'not out',
      };
      battingOrderIds.push(nonStrikerId);
    }

    const bowlers: Record<string, BowlerInningsStats> = {};
    const bowlingOrderIds: string[] = [];
    if (bowlerId) {
      bowlers[bowlerId] = {
        playerId: bowlerId,
        name: bowlerName,
        legalBalls: 0,
        maidens: 0,
        runsConceded: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0,
      };
      bowlingOrderIds.push(bowlerId);
    }

    return {
      inningsNumber,
      battingTeamId,
      bowlingTeamId,
      runs: 0,
      wickets: 0,
      legalBalls: 0,
      extras: { wide: 0, noBall: 0, bye: 0, legBye: 0, penalty: 0 },
      strikerId,
      nonStrikerId,
      currentBowlerId: bowlerId,
      batsmen,
      battingOrderIds,
      bowlers,
      bowlingOrderIds,
      fallOfWickets: [],
      balls: [],
      currentOverRunsConcededByBowler: 0,
      isCompleted: false,
    };
  };

  const createMatch = (data: {
    tournamentId: string;
    stage: Match['stage'];
    dayLabel: string;
    dateLabel: string;
    startTime: string;
    teamAId: string;
    teamBId: string;
    oversLimit: number;
    tossWinnerId: string;
    tossDecision: 'Bat' | 'Bowl';
  }) => {
    const existingNums = state.matches
      .filter((m) => m.tournamentId === data.tournamentId)
      .map((m) => m.matchNumber);
    const nextNum = existingNums.length ? Math.max(...existingNums) + 1 : 1;

    const battingFirstId =
      data.tossDecision === 'Bat'
        ? data.tossWinnerId
        : data.tossWinnerId === data.teamAId
        ? data.teamBId
        : data.teamAId;
    const bowlingFirstId =
      battingFirstId === data.teamAId ? data.teamBId : data.teamAId;

    const batSquad = state.players
      .filter((p) => p.teamId === battingFirstId)
      .sort((a, b) => a.battingOrder - b.battingOrder);
    const bowlSquad = state.players
      .filter((p) => p.teamId === bowlingFirstId)
      .sort((a, b) => a.battingOrder - b.battingOrder);

    const strikerId = batSquad[0]?.id || '';
    const nonStrikerId = batSquad[1]?.id || '';
    const bowlerId = bowlSquad[bowlSquad.length - 1]?.id || bowlSquad[0]?.id || '';

    const innings1 = createInningsObject(
      1,
      battingFirstId,
      bowlingFirstId,
      strikerId,
      nonStrikerId,
      bowlerId,
      state.players
    );

    const match: Match = {
      id: `m-${Date.now()}`,
      tournamentId: data.tournamentId,
      matchNumber: nextNum,
      stage: data.stage,
      dayLabel: data.dayLabel,
      dateLabel: data.dateLabel,
      startTime: data.startTime,
      endTime: '---',
      teamAId: data.teamAId,
      teamBId: data.teamBId,
      oversLimit: data.oversLimit,
      tossWinnerId: data.tossWinnerId,
      tossDecision: data.tossDecision,
      status: 'live',
      resultText: 'Match is going on',
      currentInnings: 1,
      innings1,
    };

    setState((prev) => ({
      ...prev,
      matches: [match, ...prev.matches],
      overlayState: {
        ...prev.overlayState,
        activeMatchId: match.id,
      },
    }));
    showToast(`Match ${nextNum} created and ready for live scoring!`);
    return match;
  };

  const updateMatch = (id: string, data: Partial<Match>) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => (m.id === id ? { ...m, ...data } : m)),
    }));
    showToast('Match updated');
  };

  const deleteMatch = (id: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== id),
    }));
    showToast('Match deleted');
  };

  const setupInningsPlayers = (
    matchId: string,
    inningsNum: 1 | 2,
    strikerId: string,
    nonStrikerId: string,
    bowlerId: string
  ) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const key = inningsNum === 1 ? 'innings1' : 'innings2';
        const existing = m[key];
        const battingTeamId = existing?.battingTeamId || m.teamAId;
        const bowlingTeamId = existing?.bowlingTeamId || m.teamBId;
        const nextInn = existing
          ? {
              ...existing,
              strikerId,
              nonStrikerId,
              currentBowlerId: bowlerId,
              batsmen: { ...existing.batsmen },
              battingOrderIds: [...existing.battingOrderIds],
              bowlers: { ...existing.bowlers },
              bowlingOrderIds: [...existing.bowlingOrderIds],
            }
          : createInningsObject(
              inningsNum,
              battingTeamId,
              bowlingTeamId,
              strikerId,
              nonStrikerId,
              bowlerId,
              prev.players
            );

        const ensureBat = (pid: string) => {
          if (pid && !nextInn.batsmen[pid]) {
            const pl = prev.players.find((p) => p.id === pid);
            nextInn.batsmen[pid] = {
              playerId: pid,
              name: pl?.name || 'Batsman',
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              isOut: false,
              dismissalText: 'not out',
            };
            nextInn.battingOrderIds.push(pid);
          }
        };
        ensureBat(strikerId);
        ensureBat(nonStrikerId);
        if (bowlerId && !nextInn.bowlers[bowlerId]) {
          const bl = prev.players.find((p) => p.id === bowlerId);
          nextInn.bowlers[bowlerId] = {
            playerId: bowlerId,
            name: bl?.name || 'Bowler',
            legalBalls: 0,
            maidens: 0,
            runsConceded: 0,
            wickets: 0,
            wides: 0,
            noBalls: 0,
          };
          nextInn.bowlingOrderIds.push(bowlerId);
        }

        return { ...m, [key]: nextInn };
      }),
    }));
    showToast('Opening players updated');
  };

  const recordBall = (input: RecordBallInput) => {
    setState((prev) => {
      const match = prev.matches.find((m) => m.id === input.matchId);
      if (!match) return prev;
      const key = match.currentInnings === 1 ? 'innings1' : 'innings2';
      const inn = match[key];
      if (!inn || inn.isCompleted || match.status === 'completed') return prev;

      const ballsPerOver = prev.settings.ballsPerOver || 6;
      const extraType = input.extraType;
      const isWide = extraType === 'WD';
      const isNoBall = extraType === 'NB';
      const isBye = extraType === 'BYE';
      const isLegBye = extraType === 'LB';

      const baseExtra = isWide
        ? prev.settings.wideRuns
        : isNoBall
        ? prev.settings.noBallRuns
        : 0;
      const extraRunsTotal = baseExtra + (input.extraRuns || 0);
      const runsBat = isWide || isBye || isLegBye ? 0 : input.runsBat;
      const totalBallRuns = runsBat + extraRunsTotal;

      const isLegalBall =
        (!isWide || !prev.settings.rebowlWide) &&
        (!isNoBall || !prev.settings.rebowlNoBall);

      const newLegalBalls = inn.legalBalls + (isLegalBall ? 1 : 0);
      const newRuns = inn.runs + totalBallRuns;
      const isWicket = Boolean(input.isWicket);
      const newWickets = inn.wickets + (isWicket ? 1 : 0);

      const striker = inn.batsmen[inn.strikerId] || {
        playerId: inn.strikerId,
        name: prev.players.find((p) => p.id === inn.strikerId)?.name || 'Striker',
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        dismissalText: 'not out',
      };

      const bowler = inn.bowlers[inn.currentBowlerId] || {
        playerId: inn.currentBowlerId,
        name:
          prev.players.find((p) => p.id === inn.currentBowlerId)?.name || 'Bowler',
        legalBalls: 0,
        maidens: 0,
        runsConceded: 0,
        wickets: 0,
        wides: 0,
        noBalls: 0,
      };

      // Update batsman stats
      const updatedStriker: BatsmanInningsStats = {
        ...striker,
        runs: striker.runs + runsBat,
        balls: striker.balls + (!isWide ? 1 : 0),
        fours: striker.fours + (runsBat === 4 ? 1 : 0),
        sixes: striker.sixes + (runsBat === 6 ? 1 : 0),
      };

      const updatedBatsmen: Record<string, BatsmanInningsStats> = {
        ...inn.batsmen,
        [inn.strikerId]: updatedStriker,
      };
      const updatedBattingOrderIds = inn.battingOrderIds.includes(inn.strikerId)
        ? [...inn.battingOrderIds]
        : [...inn.battingOrderIds, inn.strikerId];

      // Update bowler stats
      const bowlerRunsThisBall =
        runsBat + (isWide || isNoBall ? extraRunsTotal : 0);
      const bowlerNewLegalBalls = bowler.legalBalls + (isLegalBall ? 1 : 0);
      const overJustCompleted =
        isLegalBall && newLegalBalls > 0 && newLegalBalls % ballsPerOver === 0;
      const newOverConceded =
        inn.currentOverRunsConcededByBowler + bowlerRunsThisBall;
      const maidenEarned = overJustCompleted && newOverConceded === 0 ? 1 : 0;

      const wicketCreditedToBowler =
        isWicket &&
        input.dismissalType !== 'Run Out' &&
        input.dismissalType !== 'Retired Hurt';

      const updatedBowler: BowlerInningsStats = {
        ...bowler,
        legalBalls: bowlerNewLegalBalls,
        runsConceded: bowler.runsConceded + bowlerRunsThisBall,
        maidens: bowler.maidens + maidenEarned,
        wickets: bowler.wickets + (wicketCreditedToBowler ? 1 : 0),
        wides: bowler.wides + (isWide ? 1 : 0),
        noBalls: bowler.noBalls + (isNoBall ? 1 : 0),
      };

      const updatedBowlers = {
        ...inn.bowlers,
        [inn.currentBowlerId]: updatedBowler,
      };
      const updatedBowlingOrderIds = inn.bowlingOrderIds.includes(inn.currentBowlerId)
        ? [...inn.bowlingOrderIds]
        : [...inn.bowlingOrderIds, inn.currentBowlerId];

      // Handle dismissal
      let nextStrikerId = inn.strikerId;
      let nextNonStrikerId = inn.nonStrikerId;
      const updatedFow = [...inn.fallOfWickets];
      let dismissedName = '';
      let fielderName = '';
      let catchPopupData: OverlayState['lastCatchPopup'] =
        prev.overlayState.lastCatchPopup;

      if (isWicket) {
        const dismissedId = input.dismissedPlayerId || inn.strikerId;
        const dismissedPlayer =
          updatedBatsmen[dismissedId] || updatedStriker;
        dismissedName = dismissedPlayer.name;
        fielderName =
          prev.players.find((p) => p.id === input.fielderId)?.name || '';

        let dismissalText = 'out';
        switch (input.dismissalType) {
          case 'Bowled':
            dismissalText = `b ${bowler.name}`;
            break;
          case 'Caught':
            dismissalText = fielderName
              ? `c ${fielderName} b ${bowler.name}`
              : `c & b ${bowler.name}`;
            break;
          case 'LBW':
            dismissalText = `lbw b ${bowler.name}`;
            break;
          case 'Stumped':
            dismissalText = fielderName
              ? `st ${fielderName} b ${bowler.name}`
              : `st b ${bowler.name}`;
            break;
          case 'Run Out':
            dismissalText = fielderName
              ? `run out (${fielderName})`
              : 'run out';
            break;
          case 'Hit Wicket':
            dismissalText = `hit wicket b ${bowler.name}`;
            break;
          case 'Retired Hurt':
            dismissalText = 'retired hurt';
            break;
          default:
            dismissalText = `b ${bowler.name}`;
        }

        updatedBatsmen[dismissedId] = {
          ...dismissedPlayer,
          isOut: true,
          dismissalText,
          bowlerId: bowler.playerId,
          fielderId: input.fielderId,
        };

        updatedFow.push({
          wicketNumber: newWickets,
          score: newRuns,
          overs: formatOvers(newLegalBalls, ballsPerOver),
          batsmanId: dismissedId,
          batsmanName: dismissedName,
          dismissalText,
        });

        if (input.dismissalType === 'Caught' && fielderName) {
          const bowlTeamName =
            prev.teams.find((t) => t.id === inn.bowlingTeamId)?.name || '';
          catchPopupData = {
            fielderName,
            batsmanName: dismissedName,
            bowlerName: bowler.name,
            teamName: bowlTeamName,
            timestamp: Date.now(),
          };
        }

        if (input.nextBatsmanId) {
          const nextBatPl = prev.players.find((p) => p.id === input.nextBatsmanId);
          if (!updatedBatsmen[input.nextBatsmanId]) {
            updatedBatsmen[input.nextBatsmanId] = {
              playerId: input.nextBatsmanId,
              name: nextBatPl?.name || 'New Batsman',
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              isOut: false,
              dismissalText: 'not out',
            };
            updatedBattingOrderIds.push(input.nextBatsmanId);
          }
          if (dismissedId === inn.nonStrikerId) {
            nextNonStrikerId = input.nextBatsmanId;
          } else {
            nextStrikerId = input.nextBatsmanId;
          }
        } else {
          if (dismissedId === inn.nonStrikerId) {
            nextNonStrikerId = '';
          } else {
            nextStrikerId = '';
          }
        }
      }

      // Strike rotation on odd runs (for runs off bat or bye/leg-bye or wide+odd)
      const runningRuns = isWide || isNoBall ? input.extraRuns || 0 : runsBat + (isBye || isLegBye ? input.extraRuns || input.runsBat : 0);
      const effectiveRunsForRotation =
        isWide || isNoBall ? input.runsBat + (input.extraRuns || 0) : totalBallRuns;

      if (!isWicket && effectiveRunsForRotation % 2 === 1) {
        const temp = nextStrikerId;
        nextStrikerId = nextNonStrikerId;
        nextNonStrikerId = temp;
      }

      // Swap strike at over end
      if (overJustCompleted && prev.settings.autoSwapOnOver) {
        const temp = nextStrikerId;
        nextStrikerId = nextNonStrikerId;
        nextNonStrikerId = temp;
      }

      const overNum = Math.floor((newLegalBalls - (isLegalBall ? 1 : 0)) / ballsPerOver) + 1;
      const ballNumInOver = isLegalBall
        ? ((newLegalBalls - 1) % ballsPerOver) + 1
        : (newLegalBalls % ballsPerOver) + 1;

      const oversAfter = formatOvers(newLegalBalls, ballsPerOver);
      const eventDesc = isWicket
        ? `WICKET! ${dismissedName} (${input.dismissalType})`
        : isWide
        ? `Wide${totalBallRuns > 1 ? ` + ${totalBallRuns - 1}` : ''}`
        : isNoBall
        ? `No Ball${totalBallRuns > 1 ? ` + ${totalBallRuns - 1}` : ''}`
        : isBye
        ? `${totalBallRuns} Bye`
        : isLegBye
        ? `${totalBallRuns} Leg Bye`
        : runsBat === 0
        ? 'Dot ball'
        : runsBat === 4
        ? 'FOUR runs!'
        : runsBat === 6
        ? 'SIX runs!'
        : `${runsBat} run${runsBat > 1 ? 's' : ''}`;

      const ballEvent: BallEvent = {
        id: `ball-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        overNumber: overNum,
        ballInOver: ballNumInOver,
        bowlerId: bowler.playerId,
        bowlerName: bowler.name,
        strikerId: striker.playerId,
        strikerName: striker.name,
        nonStrikerId: inn.nonStrikerId,
        runsBat,
        extraRuns: extraRunsTotal,
        extraType,
        isLegalBall,
        isWicket,
        dismissalType: input.dismissalType,
        dismissedPlayerId: input.dismissedPlayerId,
        dismissedPlayerName: dismissedName,
        fielderId: input.fielderId,
        fielderName,
        wagonZone: input.wagonZone,
        commentary: `${oversAfter} ${bowler.name} to ${striker.name}: ${eventDesc}`,
        totalScoreAfter: newRuns,
        wicketsAfter: newWickets,
        oversAfter,
      };

      const maxLegalBalls = match.oversLimit * ballsPerOver;
      const battingTeamSize = prev.players.filter(
        (p) => p.teamId === inn.battingTeamId
      ).length;
      const allOutWickets = Math.max(1, Math.min(10, battingTeamSize - 1));

      let inningsDone =
        newLegalBalls >= maxLegalBalls || newWickets >= allOutWickets;
      let nextStatus: Match['status'] = match.status;
      let winnerTeamId = match.winnerTeamId;
      let resultText = match.resultText;
      let endTime = match.endTime;

      // Check 2nd innings target chase or completion
      if (match.currentInnings === 2 && match.innings1) {
        const target = match.innings1.runs + 1;
        const batTeamName =
          prev.teams.find((t) => t.id === inn.battingTeamId)?.name || 'Team';
        const bowlTeamName =
          prev.teams.find((t) => t.id === inn.bowlingTeamId)?.name || 'Team';

        if (newRuns >= target) {
          inningsDone = true;
          nextStatus = 'completed';
          winnerTeamId = inn.battingTeamId;
          const wicketsLeft = Math.max(1, allOutWickets + 1 - newWickets);
          resultText = `${batTeamName} won by ${wicketsLeft} wicket${
            wicketsLeft > 1 ? 's' : ''
          }`;
          endTime = new Date().toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit',
          });
        } else if (inningsDone) {
          nextStatus = 'completed';
          if (newRuns === match.innings1.runs) {
            resultText = 'Match Tied';
          } else {
            const margin = match.innings1.runs - newRuns;
            winnerTeamId = inn.bowlingTeamId;
            resultText = `${bowlTeamName} won by ${margin} run${
              margin > 1 ? 's' : ''
            }`;
          }
          endTime = new Date().toLocaleTimeString([], {
            hour: 'numeric',
            minute: '2-digit',
          });
        }
      }

      const updatedInnings: Innings = {
        ...inn,
        runs: newRuns,
        wickets: newWickets,
        legalBalls: newLegalBalls,
        extras: {
          wide: inn.extras.wide + (isWide ? extraRunsTotal : 0),
          noBall: inn.extras.noBall + (isNoBall ? extraRunsTotal : 0),
          bye: inn.extras.bye + (isBye ? extraRunsTotal : 0),
          legBye: inn.extras.legBye + (isLegBye ? extraRunsTotal : 0),
          penalty: inn.extras.penalty,
        },
        strikerId: nextStrikerId,
        nonStrikerId: nextNonStrikerId,
        batsmen: updatedBatsmen,
        battingOrderIds: updatedBattingOrderIds,
        bowlers: updatedBowlers,
        bowlingOrderIds: updatedBowlingOrderIds,
        fallOfWickets: updatedFow,
        balls: [...inn.balls, ballEvent],
        currentOverRunsConcededByBowler: overJustCompleted ? 0 : newOverConceded,
        isCompleted: inningsDone,
      };

      const boundaryPopup =
        runsBat === 4 || runsBat === 6
          ? {
              runs: runsBat as 4 | 6,
              batsmanName: striker.name,
              timestamp: Date.now(),
            }
          : prev.overlayState.lastBoundaryPopup;

      return {
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === match.id
            ? {
                ...m,
                [key]: updatedInnings,
                status: nextStatus,
                winnerTeamId,
                resultText,
                endTime,
              }
            : m
        ),
        overlayState: {
          ...prev.overlayState,
          activeMatchId: match.id,
          lastCatchPopup: catchPopupData,
          lastBoundaryPopup: boundaryPopup,
        },
      };
    });
  };

  const undoLastBall = (matchId: string) => {
    setState((prev) => {
      const match = prev.matches.find((m) => m.id === matchId);
      if (!match) return prev;
      const key = match.currentInnings === 1 ? 'innings1' : 'innings2';
      const inn = match[key];
      if (!inn || inn.balls.length === 0) return prev;

      const lastBall = inn.balls[inn.balls.length - 1];
      const remainingBalls = inn.balls.slice(0, -1);

      const isWide = lastBall.extraType === 'WD';
      const isNoBall = lastBall.extraType === 'NB';
      const isBye = lastBall.extraType === 'BYE';
      const isLegBye = lastBall.extraType === 'LB';
      const totalBallRuns = lastBall.runsBat + lastBall.extraRuns;

      const prevStriker = inn.batsmen[lastBall.strikerId];
      const updatedBatsmen = { ...inn.batsmen };
      if (prevStriker) {
        updatedBatsmen[lastBall.strikerId] = {
          ...prevStriker,
          runs: Math.max(0, prevStriker.runs - lastBall.runsBat),
          balls: Math.max(0, prevStriker.balls - (!isWide ? 1 : 0)),
          fours: Math.max(0, prevStriker.fours - (lastBall.runsBat === 4 ? 1 : 0)),
          sixes: Math.max(0, prevStriker.sixes - (lastBall.runsBat === 6 ? 1 : 0)),
        };
      }

      if (lastBall.isWicket && lastBall.dismissedPlayerId) {
        const dismissed = updatedBatsmen[lastBall.dismissedPlayerId];
        if (dismissed) {
          updatedBatsmen[lastBall.dismissedPlayerId] = {
            ...dismissed,
            isOut: false,
            dismissalText: 'not out',
            bowlerId: undefined,
            fielderId: undefined,
          };
        }
      }

      const bowler = inn.bowlers[lastBall.bowlerId];
      const updatedBowlers = { ...inn.bowlers };
      const bowlerRunsThisBall =
        lastBall.runsBat + (isWide || isNoBall ? lastBall.extraRuns : 0);
      const wicketCredited =
        lastBall.isWicket &&
        lastBall.dismissalType !== 'Run Out' &&
        lastBall.dismissalType !== 'Retired Hurt';

      if (bowler) {
        updatedBowlers[lastBall.bowlerId] = {
          ...bowler,
          legalBalls: Math.max(
            0,
            bowler.legalBalls - (lastBall.isLegalBall ? 1 : 0)
          ),
          runsConceded: Math.max(0, bowler.runsConceded - bowlerRunsThisBall),
          wickets: Math.max(0, bowler.wickets - (wicketCredited ? 1 : 0)),
          wides: Math.max(0, bowler.wides - (isWide ? 1 : 0)),
          noBalls: Math.max(0, bowler.noBalls - (isNoBall ? 1 : 0)),
        };
      }

      const restoredInnings: Innings = {
        ...inn,
        runs: Math.max(0, inn.runs - totalBallRuns),
        wickets: Math.max(0, inn.wickets - (lastBall.isWicket ? 1 : 0)),
        legalBalls: Math.max(
          0,
          inn.legalBalls - (lastBall.isLegalBall ? 1 : 0)
        ),
        extras: {
          wide: Math.max(0, inn.extras.wide - (isWide ? lastBall.extraRuns : 0)),
          noBall: Math.max(
            0,
            inn.extras.noBall - (isNoBall ? lastBall.extraRuns : 0)
          ),
          bye: Math.max(0, inn.extras.bye - (isBye ? lastBall.extraRuns : 0)),
          legBye: Math.max(
            0,
            inn.extras.legBye - (isLegBye ? lastBall.extraRuns : 0)
          ),
          penalty: inn.extras.penalty,
        },
        strikerId: lastBall.strikerId,
        nonStrikerId: lastBall.nonStrikerId,
        currentBowlerId: lastBall.bowlerId,
        batsmen: updatedBatsmen,
        bowlers: updatedBowlers,
        fallOfWickets: lastBall.isWicket
          ? inn.fallOfWickets.slice(0, -1)
          : inn.fallOfWickets,
        balls: remainingBalls,
        isCompleted: false,
      };

      return {
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === matchId
            ? {
                ...m,
                [key]: restoredInnings,
                status: 'live',
                winnerTeamId: undefined,
                resultText: 'Match is going on',
                endTime: '---',
              }
            : m
        ),
      };
    });
    showToast('Last ball undone');
  };

  const swapStrike = (matchId: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const key = m.currentInnings === 1 ? 'innings1' : 'innings2';
        const inn = m[key];
        if (!inn) return m;
        return {
          ...m,
          [key]: {
            ...inn,
            strikerId: inn.nonStrikerId,
            nonStrikerId: inn.strikerId,
          },
        };
      }),
    }));
  };

  const changeBowler = (matchId: string, bowlerId: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const key = m.currentInnings === 1 ? 'innings1' : 'innings2';
        const inn = m[key];
        if (!inn) return m;
        const bowlers = { ...inn.bowlers };
        const bowlingOrderIds = [...inn.bowlingOrderIds];
        if (!bowlers[bowlerId]) {
          const bl = prev.players.find((p) => p.id === bowlerId);
          bowlers[bowlerId] = {
            playerId: bowlerId,
            name: bl?.name || 'Bowler',
            legalBalls: 0,
            maidens: 0,
            runsConceded: 0,
            wickets: 0,
            wides: 0,
            noBalls: 0,
          };
          bowlingOrderIds.push(bowlerId);
        }
        return {
          ...m,
          [key]: {
            ...inn,
            currentBowlerId: bowlerId,
            bowlers,
            bowlingOrderIds,
            currentOverRunsConcededByBowler: 0,
          },
        };
      }),
    }));
    showToast('Bowler changed');
  };

  const selectNextBatsman = (matchId: string, batsmanId: string) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const key = m.currentInnings === 1 ? 'innings1' : 'innings2';
        const inn = m[key];
        if (!inn) return m;
        const batsmen = { ...inn.batsmen };
        const battingOrderIds = [...inn.battingOrderIds];
        if (!batsmen[batsmanId]) {
          const pl = prev.players.find((p) => p.id === batsmanId);
          batsmen[batsmanId] = {
            playerId: batsmanId,
            name: pl?.name || 'Batsman',
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            isOut: false,
            dismissalText: 'not out',
          };
          battingOrderIds.push(batsmanId);
        }
        const assignStriker = !inn.strikerId;
        return {
          ...m,
          [key]: {
            ...inn,
            strikerId: assignStriker ? batsmanId : inn.strikerId,
            nonStrikerId: !assignStriker && !inn.nonStrikerId ? batsmanId : inn.nonStrikerId,
            batsmen,
            battingOrderIds,
          },
        };
      }),
    }));
  };

  const addPenaltyRuns = (matchId: string, runs: number) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const key = m.currentInnings === 1 ? 'innings1' : 'innings2';
        const inn = m[key];
        if (!inn) return m;
        return {
          ...m,
          [key]: {
            ...inn,
            runs: Math.max(0, inn.runs + runs),
            extras: {
              ...inn.extras,
              penalty: Math.max(0, inn.extras.penalty + runs),
            },
          },
        };
      }),
    }));
    showToast(`Added ${runs} penalty runs`);
  };

  const startSecondInnings = (
    matchId: string,
    strikerId: string,
    nonStrikerId: string,
    bowlerId: string
  ) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId || !m.innings1) return m;
        const inn2 = createInningsObject(
          2,
          m.innings1.bowlingTeamId,
          m.innings1.battingTeamId,
          strikerId,
          nonStrikerId,
          bowlerId,
          prev.players
        );
        return {
          ...m,
          currentInnings: 2,
          innings1: { ...m.innings1, isCompleted: true },
          innings2: inn2,
        };
      }),
    }));
    showToast('2nd Innings started!');
  };

  const completeMatch = (
    matchId: string,
    winnerTeamId?: string,
    resultText?: string,
    manOfTheMatch?: string
  ) => {
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) =>
        m.id === matchId
          ? {
              ...m,
              status: 'completed',
              winnerTeamId: winnerTeamId ?? m.winnerTeamId,
              resultText: resultText || m.resultText || 'Match Completed',
              manOfTheMatch: manOfTheMatch ?? m.manOfTheMatch,
              endTime:
                m.endTime === '---'
                  ? new Date().toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })
                  : m.endTime,
            }
          : m
      ),
    }));
    showToast('Match marked as completed');
  };

  const savePointOverride = (override: PointTableOverride) => {
    setState((prev) => {
      const exists = prev.pointOverrides.some(
        (o) =>
          o.teamId === override.teamId &&
          o.tournamentId === override.tournamentId
      );
      return {
        ...prev,
        pointOverrides: exists
          ? prev.pointOverrides.map((o) =>
              o.teamId === override.teamId &&
              o.tournamentId === override.tournamentId
                ? override
                : o
            )
          : [...prev.pointOverrides, override],
      };
    });
    showToast('Points table row updated');
  };

  const resetPointOverrides = (tournamentId: string) => {
    setState((prev) => ({
      ...prev,
      pointOverrides: prev.pointOverrides.filter(
        (o) => o.tournamentId !== tournamentId
      ),
    }));
    showToast('Points table reset to auto-calculated standings');
  };

  const setActiveTheme = (themeId: ThemeId, updates?: Partial<ThemeConfig>) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        theme: themeId,
        vmixLink: `https://dbnmedia.in/overlay/bharatstartennis?theme=${themeId}`,
      },
      themes: updates
        ? prev.themes.map((t) => (t.id === themeId ? { ...t, ...updates } : t))
        : prev.themes,
    }));
    showToast(`Active broadcast theme set to ${themeId}`);
  };

  const updateOverlayState = (updates: Partial<OverlayState>) => {
    setState((prev) => ({
      ...prev,
      overlayState: { ...prev.overlayState, ...updates },
    }));
  };

  const setOverlayGraphicMode = (mode: OverlayGraphicMode) => {
    setState((prev) => ({
      ...prev,
      overlayState: { ...prev.overlayState, graphicMode: mode },
    }));
    showToast(`Overlay switched to ${mode.replace('_', ' ')}`);
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
    showToast('Settings saved');
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...INITIAL_STATE, isAuthenticated: true, appMode: 'scoring', scoringRoute: 'home' });
    showToast('All data reset to defaults');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeTournament,
        toast,
        showToast,
        login,
        logout,
        setAppMode,
        setAccountRoute,
        setScoringRoute,
        openLiveScoring,
        updatePassword,
        addSubUser,
        toggleSubUser,
        deleteSubUser,
        purchasePlanOrTickets,
        createTournament,
        updateTournament,
        activateTournament,
        createGroup,
        deleteGroup,
        toggleTeamInGroup,
        createTeam,
        updateTeam,
        deleteTeam,
        addPlayer,
        updatePlayer,
        deletePlayer,
        reorderPlayers,
        createMatch,
        updateMatch,
        deleteMatch,
        setupInningsPlayers,
        recordBall,
        undoLastBall,
        swapStrike,
        changeBowler,
        selectNextBatsman,
        addPenaltyRuns,
        startSecondInnings,
        completeMatch,
        savePointOverride,
        resetPointOverrides,
        setActiveTheme,
        updateOverlayState,
        setOverlayGraphicMode,
        updateSettings,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
