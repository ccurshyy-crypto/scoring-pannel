import {
  BallEvent,
  BallInput,
  BattingLeaderRow,
  BowlingLeaderRow,
  Innings,
  Match,
  MatchSnapshot,
  Player,
  PointsRow,
  Team,
  WicketType,
} from '../types/cricket';

export function formatOvers(legalBalls: number): string {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;
  return `${overs}.${balls}`;
}

export function oversToDecimal(legalBalls: number): number {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;
  return overs + balls / 6;
}

export function calcRunRate(runs: number, legalBalls: number): string {
  if (legalBalls === 0) return '0.00';
  return ((runs * 6) / legalBalls).toFixed(2);
}

export function calcRequiredRunRate(
  target: number,
  currentRuns: number,
  legalBalls: number,
  totalOvers: number
): string {
  const runsNeeded = Math.max(0, target - currentRuns);
  const ballsRemaining = Math.max(0, totalOvers * 6 - legalBalls);
  if (runsNeeded === 0) return '0.00';
  if (ballsRemaining === 0) return '—';
  return ((runsNeeded * 6) / ballsRemaining).toFixed(2);
}

export function calcStrikeRate(runs: number, balls: number): string {
  if (balls === 0) return '0.0';
  return ((runs / balls) * 100).toFixed(1);
}

export function calcEconomy(runs: number, legalBalls: number): string {
  if (legalBalls === 0) return '0.00';
  return ((runs * 6) / legalBalls).toFixed(2);
}

export function createEmptyInnings(
  inningsNumber: 1 | 2,
  battingTeamId: string,
  bowlingTeamId: string,
  target?: number
): Innings {
  return {
    inningsNumber,
    battingTeamId,
    bowlingTeamId,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    extras: { wides: 0, noballs: 0, byes: 0, legbyes: 0 },
    strikerId: null,
    nonStrikerId: null,
    currentBowlerId: null,
    lastBowlerId: null,
    battingOrderCounter: 0,
    battingStats: {},
    bowlingStats: {},
    fallOfWickets: [],
    events: [],
    isCompleted: false,
    currentOverRunsConceded: 0,
    currentOverLegalBalls: 0,
    target,
  };
}

function ensureBatterStats(innings: Innings, playerId: string) {
  if (!innings.battingStats[playerId]) {
    innings.battingOrderCounter += 1;
    innings.battingStats[playerId] = {
      playerId,
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      isOut: false,
      dismissalText: 'not out',
      battingOrder: innings.battingOrderCounter,
    };
  }
}

function ensureBowlerStats(innings: Innings, playerId: string) {
  if (!innings.bowlingStats[playerId]) {
    innings.bowlingStats[playerId] = {
      playerId,
      legalBalls: 0,
      maidens: 0,
      runsConceded: 0,
      wickets: 0,
      wides: 0,
      noballs: 0,
      dots: 0,
    };
  }
}

function pushUndoSnapshot(match: Match): Match {
  const snapshot: MatchSnapshot = {
    status: match.status,
    currentInningsIndex: match.currentInningsIndex,
    innings: match.innings,
    resultText: match.resultText,
    winnerTeamId: match.winnerTeamId,
    needsOpeningPlayers: match.needsOpeningPlayers,
    needsNextBatsman: match.needsNextBatsman,
    needsNextBowler: match.needsNextBowler,
  };
  const nextStack = [...match.undoStack, JSON.stringify(snapshot)].slice(-60);
  return {
    ...match,
    undoStack: nextStack,
  };
}

export function undoLastBall(match: Match): Match {
  if (!match.undoStack || match.undoStack.length === 0) return match;
  const lastSerialized = match.undoStack[match.undoStack.length - 1];
  const snapshot = JSON.parse(lastSerialized) as MatchSnapshot;
  return {
    ...match,
    ...snapshot,
    undoStack: match.undoStack.slice(0, -1),
  };
}

export function setOpeningPlayers(
  match: Match,
  strikerId: string,
  nonStrikerId: string,
  bowlerId: string
): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn = clone.innings[clone.currentInningsIndex];
  if (!inn) return match;

  inn.strikerId = strikerId;
  inn.nonStrikerId = nonStrikerId;
  inn.currentBowlerId = bowlerId;
  ensureBatterStats(inn, strikerId);
  ensureBatterStats(inn, nonStrikerId);
  ensureBowlerStats(inn, bowlerId);

  clone.status = 'live';
  clone.needsOpeningPlayers = false;
  clone.needsNextBatsman = false;
  clone.needsNextBowler = false;
  return clone;
}

export function selectNextBatsman(match: Match, nextBatsmanId: string): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn = clone.innings[clone.currentInningsIndex];
  if (!inn) return match;

  if (!inn.strikerId) {
    inn.strikerId = nextBatsmanId;
  } else if (!inn.nonStrikerId) {
    inn.nonStrikerId = nextBatsmanId;
  }
  ensureBatterStats(inn, nextBatsmanId);
  clone.needsNextBatsman = false;
  return clone;
}

export function selectNextBowler(match: Match, nextBowlerId: string): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn = clone.innings[clone.currentInningsIndex];
  if (!inn) return match;

  inn.currentBowlerId = nextBowlerId;
  ensureBowlerStats(inn, nextBowlerId);
  clone.needsNextBowler = false;
  return clone;
}

export function swapStrike(match: Match): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn = clone.innings[clone.currentInningsIndex];
  if (!inn || !inn.strikerId || !inn.nonStrikerId) return match;
  const tmp = inn.strikerId;
  inn.strikerId = inn.nonStrikerId;
  inn.nonStrikerId = tmp;
  return clone;
}

function buildDismissalText(
  wicketType: WicketType,
  bowlerName: string,
  fielderName?: string
): string {
  switch (wicketType) {
    case 'bowled':
      return `b ${bowlerName}`;
    case 'caught':
      return fielderName ? `c ${fielderName} b ${bowlerName}` : `c & b ${bowlerName}`;
    case 'lbw':
      return `lbw b ${bowlerName}`;
    case 'stumped':
      return fielderName ? `st ${fielderName} b ${bowlerName}` : `st b ${bowlerName}`;
    case 'hitwicket':
      return `hit wicket b ${bowlerName}`;
    case 'runout':
      return fielderName ? `run out (${fielderName})` : `run out`;
  }
}

function buildBallCommentary(
  overNum: number,
  ballInOver: number,
  bowlerName: string,
  batsmanName: string,
  input: BallInput,
  dismissedName?: string,
  fielderName?: string
): string {
  const prefix = `${overNum}.${ballInOver} ${bowlerName} to ${batsmanName}:`;
  if (input.isWicket && input.wicketType) {
    const desc =
      input.wicketType === 'runout'
        ? `OUT! Run out${fielderName ? ` by ${fielderName}` : ''}! ${dismissedName || batsmanName} has to depart.`
        : `OUT! ${input.wicketType.toUpperCase()}! ${dismissedName || batsmanName} departs.`;
    return `${prefix} ${desc}`;
  }
  if (input.extraType === 'wide') {
    return input.runs > 0
      ? `${prefix} Wide ball plus ${input.runs} extra run${input.runs > 1 ? 's' : ''}.`
      : `${prefix} Wide ball, signalled by the umpire.`;
  }
  if (input.extraType === 'noball') {
    return input.runs > 0
      ? `${prefix} No ball! ${input.runs} run${input.runs > 1 ? 's' : ''} scored.`
      : `${prefix} No ball! Overstepped by ${bowlerName}.`;
  }
  if (input.extraType === 'bye') {
    return `${prefix} ${input.runs} bye${input.runs > 1 ? 's' : ''}.`;
  }
  if (input.extraType === 'legbye') {
    return `${prefix} ${input.runs} leg bye${input.runs > 1 ? 's' : ''}.`;
  }
  if (input.runs === 0) return `${prefix} Dot ball, solid defense.`;
  if (input.runs === 4) return `${prefix} FOUR! Cracked cleanly to the boundary.`;
  if (input.runs === 6) return `${prefix} SIX! Launched high over the ropes.`;
  return `${prefix} ${input.runs} run${input.runs > 1 ? 's' : ''}.`;
}

function finalizeMatchOutcome(clone: Match, teamsById: Record<string, Team>) {
  const inn1 = clone.innings[0];
  const inn2 = clone.innings[1];
  if (!inn1 || !inn2) return;

  const team1Name = teamsById[inn1.battingTeamId]?.name ?? 'Team 1';
  const team2Name = teamsById[inn2.battingTeamId]?.name ?? 'Team 2';

  if (inn2.runs > inn1.runs) {
    const wicketsLeft = Math.max(1, clone.playersPerSide - 1 - inn2.wickets);
    clone.winnerTeamId = inn2.battingTeamId;
    clone.resultText = `${team2Name} won by ${wicketsLeft} wicket${wicketsLeft > 1 ? 's' : ''}`;
  } else if (inn1.runs > inn2.runs) {
    const margin = inn1.runs - inn2.runs;
    clone.winnerTeamId = inn1.battingTeamId;
    clone.resultText = `${team1Name} won by ${margin} run${margin > 1 ? 's' : ''}`;
  } else {
    clone.winnerTeamId = undefined;
    clone.resultText = 'Match Tied';
  }
  clone.status = 'completed';
}

export function recordDelivery(
  match: Match,
  input: BallInput,
  playersById: Record<string, Player>,
  teamsById: Record<string, Team>
): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn = clone.innings[clone.currentInningsIndex];
  if (!inn || inn.isCompleted) return match;
  if (!inn.strikerId || !inn.nonStrikerId || !inn.currentBowlerId) return match;

  const strikerId = inn.strikerId;
  const nonStrikerId = inn.nonStrikerId;
  const bowlerId = inn.currentBowlerId;

  ensureBatterStats(inn, strikerId);
  ensureBatterStats(inn, nonStrikerId);
  ensureBowlerStats(inn, bowlerId);

  const strikerStats = inn.battingStats[strikerId];
  const bowlerStats = inn.bowlingStats[bowlerId];

  const isWide = input.extraType === 'wide';
  const isNoBall = input.extraType === 'noball';
  const isBye = input.extraType === 'bye';
  const isLegBye = input.extraType === 'legbye';
  const isLegal = !isWide && !isNoBall;

  const currentOverNum = Math.floor(inn.legalBalls / 6);
  const displayBallInOver = isLegal ? (inn.legalBalls % 6) + 1 : (inn.legalBalls % 6) + 1;

  let runsOffBat = 0;
  let extras = 0;
  let bowlerRunsCharge = 0;

  if (isWide) {
    extras = 1 + input.runs;
    inn.extras.wides += extras;
    bowlerStats.wides += extras;
    bowlerRunsCharge = extras;
  } else if (isNoBall) {
    const batScored = input.noBallRunsOffBat !== false ? input.runs : 0;
    runsOffBat = batScored;
    extras = 1 + (input.noBallRunsOffBat === false ? input.runs : 0);
    inn.extras.noballs += 1;
    if (input.noBallRunsOffBat === false && input.runs > 0) {
      inn.extras.byes += input.runs;
    }
    bowlerStats.noballs += 1;
    bowlerRunsCharge = 1 + batScored;
    strikerStats.balls += 1;
    strikerStats.runs += batScored;
    if (batScored === 4) strikerStats.fours += 1;
    if (batScored === 6) strikerStats.sixes += 1;
  } else if (isBye) {
    extras = input.runs;
    inn.extras.byes += extras;
    strikerStats.balls += 1;
    bowlerRunsCharge = 0;
  } else if (isLegBye) {
    extras = input.runs;
    inn.extras.legbyes += extras;
    strikerStats.balls += 1;
    bowlerRunsCharge = 0;
  } else {
    runsOffBat = input.runs;
    strikerStats.balls += 1;
    strikerStats.runs += runsOffBat;
    if (runsOffBat === 4) strikerStats.fours += 1;
    if (runsOffBat === 6) strikerStats.sixes += 1;
    bowlerRunsCharge = runsOffBat;
    if (runsOffBat === 0 && !input.isWicket) {
      bowlerStats.dots += 1;
    }
  }

  const totalBallRuns = runsOffBat + extras;
  inn.runs += totalBallRuns;
  bowlerStats.runsConceded += bowlerRunsCharge;
  inn.currentOverRunsConceded += bowlerRunsCharge;

  if (isLegal) {
    inn.legalBalls += 1;
    bowlerStats.legalBalls += 1;
    inn.currentOverLegalBalls += 1;
  }

  const bowlerName = playersById[bowlerId]?.name ?? 'Bowler';
  const strikerName = playersById[strikerId]?.name ?? 'Batter';
  const fielderName = input.fielderId ? playersById[input.fielderId]?.name : undefined;

  let dismissedId: string | undefined;
  let dismissedName: string | undefined;

  if (input.isWicket && input.wicketType) {
    const outSide =
      input.wicketType === 'runout' && input.dismissedSide === 'nonStriker'
        ? 'nonStriker'
        : 'striker';
    dismissedId = outSide === 'striker' ? strikerId : nonStrikerId;
    dismissedName = playersById[dismissedId]?.name ?? 'Batter';

    inn.wickets += 1;
    const dismissedStats = inn.battingStats[dismissedId];
    dismissedStats.isOut = true;
    dismissedStats.dismissalText = buildDismissalText(input.wicketType, bowlerName, fielderName);

    if (input.wicketType !== 'runout') {
      bowlerStats.wickets += 1;
    }

    inn.fallOfWickets.push({
      wicketNumber: inn.wickets,
      score: inn.runs,
      oversText: formatOvers(inn.legalBalls),
      playerId: dismissedId,
      playerName: dismissedName,
    });

    if (outSide === 'striker') {
      inn.strikerId = null;
    } else {
      inn.nonStrikerId = null;
    }
  }

  const event: BallEvent = {
    id: `ball_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    overNumber: currentOverNum,
    ballInOver: displayBallInOver,
    batsmanId: strikerId,
    nonStrikerId,
    bowlerId,
    runsOffBat,
    extras,
    extraType: input.extraType,
    isLegalDelivery: isLegal,
    isWicket: input.isWicket,
    wicketType: input.wicketType,
    dismissedPlayerId: dismissedId,
    fielderId: input.fielderId,
    commentary: buildBallCommentary(
      currentOverNum,
      displayBallInOver,
      bowlerName,
      strikerName,
      input,
      dismissedName,
      fielderName
    ),
    timestamp: Date.now(),
  };

  inn.events.push(event);

  // Rotate strike on odd runs (for bat runs, byes, legbyes, or wide additional runs)
  const rotationRuns = isWide ? input.runs : isNoBall ? input.runs : input.runs;
  if (rotationRuns % 2 === 1 && inn.strikerId && inn.nonStrikerId) {
    const tmp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = tmp;
  }

  // Check if 2nd innings target achieved
  const targetReached =
    clone.currentInningsIndex === 1 && inn.target !== undefined && inn.runs >= inn.target;

  // Check if over completed
  const overCompleted = isLegal && inn.currentOverLegalBalls >= 6;
  if (overCompleted) {
    if (inn.currentOverRunsConceded === 0) {
      bowlerStats.maidens += 1;
    }
    inn.currentOverLegalBalls = 0;
    inn.currentOverRunsConceded = 0;
    inn.lastBowlerId = bowlerId;
    inn.currentBowlerId = null;
    // End of over strike swap
    const tmp = inn.strikerId;
    inn.strikerId = inn.nonStrikerId;
    inn.nonStrikerId = tmp;
  }

  const maxWickets = clone.playersPerSide - 1;
  const maxBalls = clone.totalOvers * 6;
  const allOut = inn.wickets >= maxWickets;
  const oversFinished = inn.legalBalls >= maxBalls;

  if (targetReached || allOut || oversFinished) {
    inn.isCompleted = true;
    clone.needsNextBatsman = false;
    clone.needsNextBowler = false;
    if (clone.currentInningsIndex === 1) {
      finalizeMatchOutcome(clone, teamsById);
    } else {
      clone.resultText = `Innings Break · ${teamsById[inn.battingTeamId]?.shortName ?? ''} ${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)} ov)`;
    }
  } else {
    clone.needsNextBatsman = input.isWicket && (!inn.strikerId || !inn.nonStrikerId);
    clone.needsNextBowler = overCompleted;
  }

  return clone;
}

export function endCurrentInningsEarly(
  match: Match,
  teamsById: Record<string, Team>
): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn = clone.innings[clone.currentInningsIndex];
  if (!inn || inn.isCompleted) return match;
  inn.isCompleted = true;
  clone.needsNextBatsman = false;
  clone.needsNextBowler = false;

  if (clone.currentInningsIndex === 1) {
    finalizeMatchOutcome(clone, teamsById);
  } else {
    clone.resultText = `Innings Break · ${teamsById[inn.battingTeamId]?.shortName ?? ''} ${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)} ov)`;
  }
  return clone;
}

export function startSecondInnings(match: Match): Match {
  const clone = structuredClone(pushUndoSnapshot(match));
  const inn1 = clone.innings[0];
  if (!inn1 || !inn1.isCompleted || clone.innings.length >= 2) return match;

  const target = inn1.runs + 1;
  const inn2 = createEmptyInnings(2, inn1.bowlingTeamId, inn1.battingTeamId, target);
  clone.innings.push(inn2);
  clone.currentInningsIndex = 1;
  clone.needsOpeningPlayers = true;
  clone.needsNextBatsman = false;
  clone.needsNextBowler = false;
  clone.resultText = '';
  return clone;
}

export function computePointsTable(matches: Match[], teams: Team[]): PointsRow[] {
  const map: Record<string, PointsRow> = {};
  for (const t of teams) {
    map[t.id] = {
      teamId: t.id,
      played: 0,
      won: 0,
      lost: 0,
      tied: 0,
      points: 0,
      nrr: 0,
      runsFor: 0,
      oversFacedDecimal: 0,
      runsAgainst: 0,
      oversBowledDecimal: 0,
    };
  }

  for (const m of matches) {
    if (m.status !== 'completed' || m.innings.length < 2) continue;
    const [inn1, inn2] = m.innings;
    const row1 = map[inn1.battingTeamId];
    const row2 = map[inn2.battingTeamId];
    if (!row1 || !row2) continue;

    row1.played += 1;
    row2.played += 1;

    if (m.winnerTeamId === inn1.battingTeamId) {
      row1.won += 1;
      row1.points += 2;
      row2.lost += 1;
    } else if (m.winnerTeamId === inn2.battingTeamId) {
      row2.won += 1;
      row2.points += 2;
      row1.lost += 1;
    } else {
      row1.tied += 1;
      row2.tied += 1;
      row1.points += 1;
      row2.points += 1;
    }

    const maxWickets = m.playersPerSide - 1;
    const inn1Overs =
      inn1.wickets >= maxWickets ? m.totalOvers : oversToDecimal(inn1.legalBalls);
    const inn2Overs =
      inn2.wickets >= maxWickets ? m.totalOvers : oversToDecimal(inn2.legalBalls);

    row1.runsFor += inn1.runs;
    row1.oversFacedDecimal += inn1Overs;
    row1.runsAgainst += inn2.runs;
    row1.oversBowledDecimal += inn2Overs;

    row2.runsFor += inn2.runs;
    row2.oversFacedDecimal += inn2Overs;
    row2.runsAgainst += inn1.runs;
    row2.oversBowledDecimal += inn1Overs;
  }

  return Object.values(map)
    .map((r) => {
      const forRate = r.oversFacedDecimal > 0 ? r.runsFor / r.oversFacedDecimal : 0;
      const againstRate = r.oversBowledDecimal > 0 ? r.runsAgainst / r.oversBowledDecimal : 0;
      return {
        ...r,
        nrr: Number((forRate - againstRate).toFixed(3)),
      };
    })
    .sort((a, b) => b.points - a.points || b.nrr - a.nrr);
}

export function computeBattingLeaders(
  matches: Match[],
  players: Player[]
): BattingLeaderRow[] {
  const playersById = Object.fromEntries(players.map((p) => [p.id, p]));
  const statsMap: Record<string, BattingLeaderRow> = {};

  for (const m of matches) {
    if (m.status === 'upcoming') continue;
    for (const inn of m.innings) {
      for (const b of Object.values(inn.battingStats)) {
        const player = playersById[b.playerId];
        if (!player) continue;
        if (!statsMap[b.playerId]) {
          statsMap[b.playerId] = {
            playerId: b.playerId,
            playerName: player.name,
            teamId: player.teamId,
            innings: 0,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            highestScore: 0,
            highestNotOut: false,
            notOuts: 0,
            average: 0,
            strikeRate: 0,
            fifties: 0,
            hundreds: 0,
          };
        }
        const row = statsMap[b.playerId];
        row.innings += 1;
        row.runs += b.runs;
        row.balls += b.balls;
        row.fours += b.fours;
        row.sixes += b.sixes;
        if (!b.isOut) row.notOuts += 1;
        if (b.runs >= 100) row.hundreds += 1;
        else if (b.runs >= 50) row.fifties += 1;

        if (
          b.runs > row.highestScore ||
          (b.runs === row.highestScore && !b.isOut)
        ) {
          row.highestScore = b.runs;
          row.highestNotOut = !b.isOut;
        }
      }
    }
  }

  return Object.values(statsMap)
    .map((r) => {
      const dismissals = r.innings - r.notOuts;
      return {
        ...r,
        average: dismissals > 0 ? Number((r.runs / dismissals).toFixed(2)) : r.runs,
        strikeRate: r.balls > 0 ? Number(((r.runs / r.balls) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.runs - a.runs || b.strikeRate - a.strikeRate);
}

export function computeBowlingLeaders(
  matches: Match[],
  players: Player[]
): BowlingLeaderRow[] {
  const playersById = Object.fromEntries(players.map((p) => [p.id, p]));
  const statsMap: Record<string, BowlingLeaderRow> = {};

  for (const m of matches) {
    if (m.status === 'upcoming') continue;
    for (const inn of m.innings) {
      for (const bw of Object.values(inn.bowlingStats)) {
        const player = playersById[bw.playerId];
        if (!player) continue;
        if (!statsMap[bw.playerId]) {
          statsMap[bw.playerId] = {
            playerId: bw.playerId,
            playerName: player.name,
            teamId: player.teamId,
            innings: 0,
            legalBalls: 0,
            maidens: 0,
            runsConceded: 0,
            wickets: 0,
            economy: 0,
            bestWickets: 0,
            bestRuns: 999,
          };
        }
        const row = statsMap[bw.playerId];
        row.innings += 1;
        row.legalBalls += bw.legalBalls;
        row.maidens += bw.maidens;
        row.runsConceded += bw.runsConceded;
        row.wickets += bw.wickets;

        if (
          bw.wickets > row.bestWickets ||
          (bw.wickets === row.bestWickets && bw.runsConceded < row.bestRuns)
        ) {
          row.bestWickets = bw.wickets;
          row.bestRuns = bw.runsConceded;
        }
      }
    }
  }

  return Object.values(statsMap)
    .map((r) => ({
      ...r,
      bestRuns: r.bestRuns === 999 ? 0 : r.bestRuns,
      economy:
        r.legalBalls > 0 ? Number(((r.runsConceded * 6) / r.legalBalls).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.wickets - a.wickets || a.economy - b.economy);
}
