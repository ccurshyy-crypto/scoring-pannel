import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  CircleDot,
  RotateCcw,
  ShieldAlert,
  Tv,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { formatOvers, useAppStore } from '../store/useAppStore';
import { DismissalType, ExtraType, Innings } from '../types';

const WAGON_ZONES = [
  { label: 'Fine Leg', angle: 315 },
  { label: 'Square Leg', angle: 270 },
  { label: 'Mid Wicket', angle: 225 },
  { label: 'Long On', angle: 195 },
  { label: 'Straight', angle: 180 },
  { label: 'Long Off', angle: 165 },
  { label: 'Cover', angle: 120 },
  { label: 'Point', angle: 90 },
  { label: 'Third Man', angle: 45 },
];

export const LiveScoringConsole: React.FC = () => {
  const {
    state,
    activeTournament,
    setScoringRoute,
    setupInningsPlayers,
    recordBall,
    undoLastBall,
    swapStrike,
    changeBowler,
    addPenaltyRuns,
    startSecondInnings,
    completeMatch,
    addPlayer,
    updateOverlayState,
    showToast,
  } = useAppStore();

  const match =
    state.matches.find((m) => m.id === state.activeScoringMatchId) ||
    state.matches.find((m) => m.tournamentId === activeTournament.id) ||
    state.matches[0];

  const [activeTab, setActiveTab] = useState<'scorecard' | 'commentary' | 'wagon'>(
    'scorecard'
  );
  const [scorecardInnTab, setScorecardInnTab] = useState<1 | 2>(
    match?.currentInnings || 1
  );

  // Modals
  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [dismissalType, setDismissalType] = useState<DismissalType>('Caught');
  const [dismissedId, setDismissedId] = useState('');
  const [fielderId, setFielderId] = useState('');
  const [nextBatsmanId, setNextBatsmanId] = useState('');
  const [quickBatName, setQuickBatName] = useState('');

  const [extraModal, setExtraModal] = useState<ExtraType | null>(null);
  const [extraAddRuns, setExtraAddRuns] = useState(0);

  const [setupModalOpen, setSetupModalOpen] = useState(false);
  const [setupStriker, setSetupStriker] = useState('');
  const [setupNonStriker, setSetupNonStriker] = useState('');
  const [setupBowler, setSetupBowler] = useState('');

  const [secondInnModalOpen, setSecondInnModalOpen] = useState(false);
  const [inn2Striker, setInn2Striker] = useState('');
  const [inn2NonStriker, setInn2NonStriker] = useState('');
  const [inn2Bowler, setInn2Bowler] = useState('');

  const [finishModalOpen, setFinishModalOpen] = useState(false);
  const [finishWinnerId, setFinishWinnerId] = useState('');
  const [finishText, setFinishText] = useState('');
  const [finishMotm, setFinishMotm] = useState('');

  const [wagonModalRuns, setWagonModalRuns] = useState<number | null>(null);
  const [bowlerModalOpen, setBowlerModalOpen] = useState(false);
  const [quickBowlName, setQuickBowlName] = useState('');

  if (!match) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600 mb-4">No match selected.</p>
        <button
          type="button"
          onClick={() => setScoringRoute('match')}
          className="bg-[#1a92f5] text-white px-5 py-2 rounded text-sm font-medium cursor-pointer"
        >
          Go to Match List
        </button>
      </div>
    );
  }

  const getTeam = (id: string) => state.teams.find((t) => t.id === id);
  const teamA = getTeam(match.teamAId);
  const teamB = getTeam(match.teamBId);

  const currentInn: Innings | undefined =
    match.currentInnings === 2 ? match.innings2 : match.innings1;

  const ballsPerOver = state.settings.ballsPerOver || 6;

  // If a pre-seeded completed match has no innings data, let user initialize live scoring or view summary
  if (!match.innings1) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setScoringRoute('match')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#122e8c] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Match List
          </button>
        </div>

        <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-[#122e8c] text-white px-6 py-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-blue-200">
                {match.stage} • {match.dayLabel} • MATCH {match.matchNumber}
              </div>
              <h2 className="text-xl font-bold mt-0.5">
                {teamA?.name} vs {teamB?.name}
              </h2>
            </div>
            <span className="px-3 py-1 rounded bg-white/15 text-xs font-semibold">
              {match.status.toUpperCase()}
            </span>
          </div>

          <div className="p-6 text-center space-y-4">
            <div className="text-lg font-semibold text-emerald-700">
              {match.resultText}
            </div>
            <p className="text-sm text-slate-500">
              {match.dateLabel} • Starts: {match.startTime} • Ends: {match.endTime}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  const batPl = state.players.filter(
                    (p) => p.teamId === match.teamAId
                  );
                  const bowlPl = state.players.filter(
                    (p) => p.teamId === match.teamBId
                  );
                  setupInningsPlayers(
                    match.id,
                    1,
                    batPl[0]?.id || '',
                    batPl[1]?.id || '',
                    bowlPl[0]?.id || ''
                  );
                }}
                className="bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-semibold px-6 py-2.5 rounded cursor-pointer"
              >
                Initialize Ball-by-Ball Scorecard for this Match
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const battingTeam = currentInn ? getTeam(currentInn.battingTeamId) : teamA;
  const bowlingTeam = currentInn ? getTeam(currentInn.bowlingTeamId) : teamB;

  const battingSquad = state.players
    .filter((p) => p.teamId === currentInn?.battingTeamId)
    .sort((a, b) => a.battingOrder - b.battingOrder);
  const bowlingSquad = state.players
    .filter((p) => p.teamId === currentInn?.bowlingTeamId)
    .sort((a, b) => a.battingOrder - b.battingOrder);

  const strikerStats = currentInn?.strikerId
    ? currentInn.batsmen[currentInn.strikerId]
    : undefined;
  const nonStrikerStats = currentInn?.nonStrikerId
    ? currentInn.batsmen[currentInn.nonStrikerId]
    : undefined;
  const bowlerStats = currentInn?.currentBowlerId
    ? currentInn.bowlers[currentInn.currentBowlerId]
    : undefined;

  const crr =
    currentInn && currentInn.legalBalls > 0
      ? ((currentInn.runs / currentInn.legalBalls) * ballsPerOver).toFixed(2)
      : '0.00';

  const target =
    match.currentInnings === 2 && match.innings1 ? match.innings1.runs + 1 : null;
  const runsNeeded =
    target !== null && currentInn ? Math.max(0, target - currentInn.runs) : null;
  const ballsRemaining =
    currentInn ? Math.max(0, match.oversLimit * ballsPerOver - currentInn.legalBalls) : 0;
  const rrr =
    runsNeeded !== null && ballsRemaining > 0
      ? ((runsNeeded / ballsRemaining) * ballsPerOver).toFixed(2)
      : '0.00';

  const handleRunClick = (runs: number) => {
    if (!currentInn || match.status === 'completed' || currentInn.isCompleted) {
      showToast('Innings/Match completed. Start 2nd innings or undo last ball.');
      return;
    }
    if (!currentInn.strikerId || !currentInn.currentBowlerId) {
      openSetupModal();
      return;
    }
    if (
      activeTournament.wagonWheel &&
      state.settings.enableWagonWheelPrompt &&
      (runs === 4 || runs === 6)
    ) {
      setWagonModalRuns(runs);
      return;
    }
    recordBall({
      matchId: match.id,
      runsBat: runs,
      extraType: 'NONE',
    });
  };

  const openSetupModal = () => {
    if (!currentInn) return;
    setSetupStriker(currentInn.strikerId || battingSquad[0]?.id || '');
    setSetupNonStriker(currentInn.nonStrikerId || battingSquad[1]?.id || '');
    setSetupBowler(currentInn.currentBowlerId || bowlingSquad[0]?.id || '');
    setSetupModalOpen(true);
  };

  const openWicketModal = () => {
    if (!currentInn || match.status === 'completed' || currentInn.isCompleted)
      return;
    const availableNext = battingSquad.filter(
      (p) =>
        p.id !== currentInn.strikerId &&
        p.id !== currentInn.nonStrikerId &&
        !currentInn.batsmen[p.id]?.isOut
    );
    setDismissalType('Caught');
    setDismissedId(currentInn.strikerId);
    setFielderId(bowlingSquad[0]?.id || '');
    setNextBatsmanId(availableNext[0]?.id || '');
    setQuickBatName('');
    setWicketModalOpen(true);
  };

  const confirmWicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentInn) return;
    let finalNextBat = nextBatsmanId;
    if (quickBatName.trim()) {
      const created = addPlayer({
        teamId: currentInn.battingTeamId,
        name: quickBatName.trim(),
        role: 'Batsman',
        battingOrder: battingSquad.length + 1,
      });
      finalNextBat = created.id;
    }
    recordBall({
      matchId: match.id,
      runsBat: 0,
      extraType: 'NONE',
      isWicket: true,
      dismissalType,
      dismissedPlayerId: dismissedId || currentInn.strikerId,
      fielderId:
        dismissalType === 'Caught' ||
        dismissalType === 'Run Out' ||
        dismissalType === 'Stumped'
          ? fielderId
          : undefined,
      nextBatsmanId: finalNextBat || undefined,
    });
    setWicketModalOpen(false);
  };

  const openSecondInningsModal = () => {
    if (!match.innings1) return;
    const inn2BatSquad = state.players
      .filter((p) => p.teamId === match.innings1!.bowlingTeamId)
      .sort((a, b) => a.battingOrder - b.battingOrder);
    const inn2BowlSquad = state.players
      .filter((p) => p.teamId === match.innings1!.battingTeamId)
      .sort((a, b) => a.battingOrder - b.battingOrder);
    setInn2Striker(inn2BatSquad[0]?.id || '');
    setInn2NonStriker(inn2BatSquad[1]?.id || '');
    setInn2Bowler(inn2BowlSquad[inn2BowlSquad.length - 1]?.id || inn2BowlSquad[0]?.id || '');
    setSecondInnModalOpen(true);
  };

  const confirmSecondInnings = (e: React.FormEvent) => {
    e.preventDefault();
    startSecondInnings(match.id, inn2Striker, inn2NonStriker, inn2Bowler);
    setScorecardInnTab(2);
    setSecondInnModalOpen(false);
  };

  const openFinishModal = () => {
    setFinishWinnerId(match.winnerTeamId || teamA?.id || '');
    setFinishText(
      match.resultText !== 'Match is going on'
        ? match.resultText
        : `${teamA?.name || 'Team A'} won`
    );
    setFinishMotm(match.manOfTheMatch || '');
    setFinishModalOpen(true);
  };

  const displayInn: Innings | undefined =
    scorecardInnTab === 2 && match.innings2 ? match.innings2 : match.innings1;

  const recentBalls = currentInn ? currentInn.balls.slice(-12) : [];

  return (
    <div className="p-4 sm:p-5 space-y-5 max-w-[1400px] mx-auto">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setScoringRoute('match')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#122e8c] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Matches
          </button>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-semibold text-slate-700">
            {match.stage} • MATCH {match.matchNumber} ({match.oversLimit} Overs)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openSetupModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" /> Striker / Bowler
          </button>
          <button
            type="button"
            onClick={() => {
              updateOverlayState({ activeMatchId: match.id });
              setScoringRoute('overlay');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#122e8c] hover:bg-[#0e236b] text-white text-xs font-semibold cursor-pointer"
          >
            <Tv className="w-3.5 h-3.5" /> Live Overlay
          </button>
        </div>
      </div>

      {/* Live Scoreboard Header */}
      <div className="bg-gradient-to-r from-[#0e2269] via-[#17369c] to-[#122e8c] text-white rounded shadow-md p-5">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
              Innings {match.currentInnings} • {battingTeam?.name} Batting
            </div>
            <div className="flex items-baseline gap-4 mt-1">
              <div className="text-4xl sm:text-5xl font-bold font-mono-num">
                {currentInn?.runs ?? 0}/{currentInn?.wickets ?? 0}
              </div>
              <div className="text-lg text-blue-100 font-mono-num">
                ({formatOvers(currentInn?.legalBalls || 0, ballsPerOver)} /{' '}
                {match.oversLimit} Ov)
              </div>
            </div>
            <div className="text-xs text-blue-200 mt-1.5 flex flex-wrap items-center gap-4">
              <span>
                CRR: <strong className="text-white font-mono-num">{crr}</strong>
              </span>
              {target !== null && (
                <>
                  <span>
                    Target:{' '}
                    <strong className="text-amber-300 font-mono-num">
                      {target}
                    </strong>
                  </span>
                  <span>
                    RRR:{' '}
                    <strong className="text-amber-300 font-mono-num">
                      {rrr}
                    </strong>
                  </span>
                </>
              )}
              <span>
                Extras:{' '}
                <strong className="text-white font-mono-num">
                  {currentInn
                    ? currentInn.extras.wide +
                      currentInn.extras.noBall +
                      currentInn.extras.bye +
                      currentInn.extras.legBye +
                      currentInn.extras.penalty
                    : 0}
                </strong>
              </span>
            </div>
          </div>

          <div className="text-right space-y-1.5">
            {match.status === 'completed' ? (
              <div className="inline-flex items-center gap-2 bg-emerald-500 text-white px-4 py-1.5 rounded font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                {match.resultText}
              </div>
            ) : target !== null && runsNeeded !== null ? (
              <div className="bg-white/10 border border-white/20 px-4 py-2 rounded text-sm">
                <span className="font-semibold text-amber-300">
                  {battingTeam?.shortName}
                </span>{' '}
                need{' '}
                <strong className="font-mono-num text-white">
                  {runsNeeded}
                </strong>{' '}
                runs in{' '}
                <strong className="font-mono-num text-white">
                  {ballsRemaining}
                </strong>{' '}
                balls
              </div>
            ) : (
              <div className="bg-white/10 border border-white/20 px-4 py-2 rounded text-xs text-blue-100">
                1st Innings in progress • {bowlingTeam?.name} Bowling
              </div>
            )}
            <div className="text-xs text-blue-200">
              {match.tossWinnerId &&
                `Toss: ${getTeam(match.tossWinnerId)?.name} elected to ${
                  match.tossDecision
                }`}
            </div>
          </div>
        </div>

        {/* Last 12 balls timeline */}
        <div className="mt-4 pt-3 border-t border-white/15 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs text-blue-200 font-medium shrink-0 mr-1">
            Recent Balls:
          </span>
          {recentBalls.length === 0 ? (
            <span className="text-xs text-blue-300">No balls bowled yet</span>
          ) : (
            recentBalls.map((b) => {
              const label = b.isWicket
                ? 'W'
                : b.extraType === 'WD'
                ? `${b.extraRuns > 1 ? b.extraRuns : ''}WD`
                : b.extraType === 'NB'
                ? `${b.runsBat + b.extraRuns > 1 ? b.runsBat + b.extraRuns - 1 : ''}NB`
                : b.extraType === 'BYE'
                ? `${b.extraRuns}B`
                : b.extraType === 'LB'
                ? `${b.extraRuns}LB`
                : String(b.runsBat);

              const chipCls = b.isWicket
                ? 'bg-red-600 text-white'
                : b.runsBat === 6
                ? 'bg-purple-600 text-white'
                : b.runsBat === 4
                ? 'bg-emerald-500 text-white'
                : b.extraType !== 'NONE'
                ? 'bg-amber-400 text-slate-900'
                : 'bg-white/20 text-white';

              return (
                <span
                  key={b.id}
                  title={b.commentary}
                  className={`min-w-[28px] h-7 px-1.5 rounded-full text-xs font-bold font-mono-num inline-flex items-center justify-center shrink-0 ${chipCls}`}
                >
                  {label}
                </span>
              );
            })
          )}
        </div>
      </div>

      {/* Main 2-Column Scoring Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Active Crease & Scoring Control Pad */}
        <div className="lg:col-span-7 space-y-5">
          {/* Batsmen & Bowler Card */}
          <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-600">
                On Crease
              </span>
              <button
                type="button"
                onClick={() => swapStrike(match.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a92f5] hover:underline cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" /> Swap Strike
              </button>
            </div>

            <table className="w-full text-sm">
              <thead className="text-xs text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-2 px-4 text-left">Batsman</th>
                  <th className="py-2 px-2 text-right">R</th>
                  <th className="py-2 px-2 text-right">B</th>
                  <th className="py-2 px-2 text-right">4s</th>
                  <th className="py-2 px-2 text-right">6s</th>
                  <th className="py-2 px-4 text-right">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { stats: strikerStats, isStriker: true },
                  { stats: nonStrikerStats, isStriker: false },
                ].map(({ stats, isStriker }, idx) => (
                  <tr key={idx} className={isStriker ? 'bg-blue-50/60' : ''}>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">
                      {stats ? (
                        <span className="inline-flex items-center gap-1.5">
                          {stats.name}
                          {isStriker && (
                            <span className="text-[#1a92f5] font-bold">*</span>
                          )}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={openSetupModal}
                          className="text-xs text-[#1a92f5] underline cursor-pointer"
                        >
                          Select Batsman
                        </button>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num font-bold">
                      {stats?.runs ?? 0}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num text-slate-600">
                      {stats?.balls ?? 0}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num text-slate-600">
                      {stats?.fours ?? 0}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono-num text-slate-600">
                      {stats?.sixes ?? 0}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num text-slate-600">
                      {stats && stats.balls > 0
                        ? ((stats.runs / stats.balls) * 100).toFixed(1)
                        : '0.0'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Bowler Row */}
            <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase text-slate-500">
                  Bowler:
                </span>
                <span className="font-semibold text-sm text-slate-800">
                  {bowlerStats?.name || 'Not Selected'}
                </span>
                {bowlerStats && (
                  <span className="text-xs font-mono-num text-slate-600">
                    {formatOvers(bowlerStats.legalBalls, ballsPerOver)}-
                    {bowlerStats.maidens}-{bowlerStats.runsConceded}-
                    {bowlerStats.wickets} (Econ:{' '}
                    {bowlerStats.legalBalls > 0
                      ? (
                          (bowlerStats.runsConceded / bowlerStats.legalBalls) *
                          ballsPerOver
                        ).toFixed(2)
                      : '0.00'}
                    )
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setBowlerModalOpen(true)}
                className="text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-100 px-3 py-1.5 rounded text-slate-700 cursor-pointer"
              >
                Change Bowler
              </button>
            </div>
          </div>

          {/* Ball-by-Ball Scoring Pad */}
          <div className="bg-white rounded shadow-sm border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Live Scoring Controls
              </h3>
              <span className="text-xs text-slate-500">
                Tap runs or extras to score instantly
              </span>
            </div>

            {/* Runs Row */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {[0, 1, 2, 3, 4, 6].map((run) => {
                const cls =
                  run === 4
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : run === 6
                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                    : 'bg-[#1a92f5] hover:bg-[#0d82e3] text-white';
                return (
                  <button
                    key={run}
                    type="button"
                    onClick={() => handleRunClick(run)}
                    className={`h-14 rounded font-bold text-xl font-mono-num shadow-sm transition-transform active:scale-95 cursor-pointer ${cls}`}
                  >
                    {run}
                  </button>
                );
              })}
            </div>

            {/* Extras & Wicket Row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setExtraAddRuns(0);
                  setExtraModal('WD');
                }}
                className="h-12 rounded bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm cursor-pointer"
              >
                WIDE (WD)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExtraAddRuns(0);
                  setExtraModal('NB');
                }}
                className="h-12 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-sm cursor-pointer"
              >
                NO BALL (NB)
              </button>
              <button
                type="button"
                onClick={() => {
                  setExtraAddRuns(1);
                  setExtraModal('BYE');
                }}
                className="h-12 rounded bg-slate-700 hover:bg-slate-800 text-white font-bold text-sm cursor-pointer"
              >
                BYE
              </button>
              <button
                type="button"
                onClick={() => {
                  setExtraAddRuns(1);
                  setExtraModal('LB');
                }}
                className="h-12 rounded bg-slate-600 hover:bg-slate-700 text-white font-bold text-sm cursor-pointer"
              >
                LEG BYE
              </button>
              <button
                type="button"
                onClick={openWicketModal}
                className="col-span-2 sm:col-span-1 h-12 rounded bg-[#ef3024] hover:bg-[#d6261b] text-white font-bold text-sm cursor-pointer"
              >
                WICKET
              </button>
            </div>

            {/* Match Operations Row */}
            <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => undoLastBall(match.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Undo Last Ball
              </button>
              <button
                type="button"
                onClick={() => addPenaltyRuns(match.id, 5)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5" /> +5 Penalty
              </button>

              {match.currentInnings === 1 && match.status !== 'completed' && (
                <button
                  type="button"
                  onClick={openSecondInningsModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#122e8c] hover:bg-[#0d2268] text-white text-xs font-semibold cursor-pointer ml-auto"
                >
                  Start 2nd Innings
                </button>
              )}

              {match.status !== 'completed' && (
                <button
                  type="button"
                  onClick={openFinishModal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Complete Match
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Scorecard, Commentary & Wagon Wheel */}
        <div className="lg:col-span-5 bg-white rounded shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('scorecard')}
              className={`flex-1 py-3 cursor-pointer ${
                activeTab === 'scorecard'
                  ? 'bg-white text-[#122e8c] border-b-2 border-[#1a92f5]'
                  : 'text-slate-600'
              }`}
            >
              Scorecard
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('commentary')}
              className={`flex-1 py-3 cursor-pointer ${
                activeTab === 'commentary'
                  ? 'bg-white text-[#122e8c] border-b-2 border-[#1a92f5]'
                  : 'text-slate-600'
              }`}
            >
              Ball-by-Ball
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wagon')}
              className={`flex-1 py-3 cursor-pointer ${
                activeTab === 'wagon'
                  ? 'bg-white text-[#122e8c] border-b-2 border-[#1a92f5]'
                  : 'text-slate-600'
              }`}
            >
              Wagon Wheel
            </button>
          </div>

          {activeTab === 'scorecard' && displayInn && (
            <div className="p-4 space-y-4 overflow-y-auto max-h-[540px]">
              {match.innings2 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setScorecardInnTab(1)}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      scorecardInnTab === 1
                        ? 'bg-[#122e8c] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    1st Inn ({getTeam(match.innings1.battingTeamId)?.shortName}{' '}
                    {match.innings1.runs}/{match.innings1.wickets})
                  </button>
                  <button
                    type="button"
                    onClick={() => setScorecardInnTab(2)}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      scorecardInnTab === 2
                        ? 'bg-[#122e8c] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    2nd Inn ({getTeam(match.innings2.battingTeamId)?.shortName}{' '}
                    {match.innings2.runs}/{match.innings2.wickets})
                  </button>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                  Batting — {getTeam(displayInn.battingTeamId)?.name}
                </h4>
                <table className="w-full text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-1.5 text-left">Batter</th>
                      <th className="py-1.5 text-right">R</th>
                      <th className="py-1.5 text-right">B</th>
                      <th className="py-1.5 text-right">4s</th>
                      <th className="py-1.5 text-right">6s</th>
                      <th className="py-1.5 text-right">SR</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayInn.battingOrderIds.map((pid) => {
                      const b = displayInn.batsmen[pid];
                      if (!b) return null;
                      return (
                        <tr key={pid}>
                          <td className="py-1.5 pr-2">
                            <div className="font-semibold text-slate-800">
                              {b.name}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {b.dismissalText}
                            </div>
                          </td>
                          <td className="py-1.5 text-right font-mono-num font-bold">
                            {b.runs}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {b.balls}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {b.fours}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {b.sixes}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {b.balls > 0
                              ? ((b.runs / b.balls) * 100).toFixed(0)
                              : '0'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">
                  Bowling — {getTeam(displayInn.bowlingTeamId)?.name}
                </h4>
                <table className="w-full text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-1.5 text-left">Bowler</th>
                      <th className="py-1.5 text-right">O</th>
                      <th className="py-1.5 text-right">M</th>
                      <th className="py-1.5 text-right">R</th>
                      <th className="py-1.5 text-right">W</th>
                      <th className="py-1.5 text-right">ECO</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayInn.bowlingOrderIds.map((pid) => {
                      const bl = displayInn.bowlers[pid];
                      if (!bl) return null;
                      return (
                        <tr key={pid}>
                          <td className="py-1.5 font-semibold text-slate-800">
                            {bl.name}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {formatOvers(bl.legalBalls, ballsPerOver)}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {bl.maidens}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {bl.runsConceded}
                          </td>
                          <td className="py-1.5 text-right font-mono-num font-bold">
                            {bl.wickets}
                          </td>
                          <td className="py-1.5 text-right font-mono-num">
                            {bl.legalBalls > 0
                              ? (
                                  (bl.runsConceded / bl.legalBalls) *
                                  ballsPerOver
                                ).toFixed(2)
                              : '0.00'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {displayInn.fallOfWickets.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase text-slate-500 mb-1.5">
                    Fall of Wickets
                  </h4>
                  <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                    {displayInn.fallOfWickets.map((f) => (
                      <span
                        key={f.wicketNumber}
                        className="bg-slate-100 px-2 py-1 rounded font-mono-num"
                      >
                        {f.score}-{f.wicketNumber} ({f.batsmanName}, {f.overs} ov)
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'commentary' && currentInn && (
            <div className="p-4 space-y-2 overflow-y-auto max-h-[540px]">
              {[...currentInn.balls].reverse().map((b) => (
                <div
                  key={b.id}
                  className="p-2.5 rounded border border-slate-100 bg-slate-50/70 text-xs flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="font-mono-num font-bold text-[#122e8c] mr-2">
                      {b.oversAfter}
                    </span>
                    <span className="text-slate-700">{b.commentary}</span>
                  </div>
                  <span className="font-mono-num font-bold text-slate-800 shrink-0">
                    {b.totalScoreAfter}/{b.wicketsAfter}
                  </span>
                </div>
              ))}
              {currentInn.balls.length === 0 && (
                <div className="text-center text-xs text-slate-500 py-8">
                  Deliveries will appear here as you score.
                </div>
              )}
            </div>
          )}

          {activeTab === 'wagon' && currentInn && (
            <div className="p-5 flex flex-col items-center">
              <svg viewBox="0 0 220 220" className="w-60 h-60">
                <circle
                  cx="110"
                  cy="110"
                  r="100"
                  fill="#15803d"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="60"
                  fill="none"
                  stroke="#ffffff"
                  strokeDasharray="4 4"
                  strokeOpacity="0.6"
                />
                <rect x="103" y="88" width="14" height="44" fill="#fde68a" />
                {currentInn.balls
                  .filter((b) => b.wagonZone || b.runsBat >= 4)
                  .map((b, i) => {
                    const angle =
                      b.wagonZone?.angle ?? ((i * 53 + 25) % 360);
                    const rad = (angle * Math.PI) / 180;
                    const len = b.runsBat === 6 ? 95 : b.runsBat === 4 ? 85 : 55;
                    const x2 = 110 + Math.sin(rad) * len;
                    const y2 = 110 - Math.cos(rad) * len;
                    const stroke =
                      b.runsBat === 6
                        ? '#facc15'
                        : b.runsBat === 4
                        ? '#38bdf8'
                        : '#ffffff';
                    return (
                      <line
                        key={b.id}
                        x1="110"
                        y1="100"
                        x2={x2}
                        y2={y2}
                        stroke={stroke}
                        strokeWidth="2.5"
                      />
                    );
                  })}
              </svg>
              <div className="mt-3 flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <CircleDot className="w-3 h-3 text-sky-500" /> 4s
                </span>
                <span className="inline-flex items-center gap-1">
                  <CircleDot className="w-3 h-3 text-amber-500" /> 6s
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Extra Runs Modal (WD / NB / BYE / LB) */}
      {extraModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">
                Record {extraModal} Extra
              </h3>
              <button
                type="button"
                onClick={() => setExtraModal(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="text-xs text-slate-600">
                {extraModal === 'WD'
                  ? `Wide adds ${state.settings.wideRuns} extra run(s) + any additional runs scored:`
                  : extraModal === 'NB'
                  ? `No Ball adds ${state.settings.noBallRuns} extra run(s) + runs off bat:`
                  : `Select ${extraModal} runs:`}
              </div>
              <div className="grid grid-cols-5 gap-2">
                {(extraModal === 'BYE' || extraModal === 'LB'
                  ? [1, 2, 3, 4, 5]
                  : [0, 1, 2, 4, 6]
                ).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setExtraAddRuns(r)}
                    className={`py-2.5 rounded font-mono-num font-bold text-sm cursor-pointer ${
                      extraAddRuns === r
                        ? 'bg-[#122e8c] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {extraModal === 'NB' || extraModal === 'WD' ? `+${r}` : r}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  recordBall({
                    matchId: match.id,
                    runsBat: extraModal === 'NB' ? extraAddRuns : 0,
                    extraType: extraModal,
                    extraRuns: extraModal === 'NB' ? 0 : extraAddRuns,
                  });
                  setExtraModal(null);
                }}
                className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white font-semibold py-2.5 rounded text-sm cursor-pointer"
              >
                Confirm {extraModal}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Wicket Modal */}
      {wicketModalOpen && currentInn && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-[#ef3024] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Record Wicket</h3>
              <button
                type="button"
                onClick={() => setWicketModalOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={confirmWicket} className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Dismissal Type
                </label>
                <select
                  value={dismissalType}
                  onChange={(e) =>
                    setDismissalType(e.target.value as DismissalType)
                  }
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {[
                    'Caught',
                    'Bowled',
                    'LBW',
                    'Run Out',
                    'Stumped',
                    'Hit Wicket',
                    'Retired Hurt',
                  ].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Dismissed Batsman
                </label>
                <select
                  value={dismissedId}
                  onChange={(e) => setDismissedId(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {strikerStats && (
                    <option value={strikerStats.playerId}>
                      {strikerStats.name} (Striker)
                    </option>
                  )}
                  {nonStrikerStats && (
                    <option value={nonStrikerStats.playerId}>
                      {nonStrikerStats.name} (Non-Striker)
                    </option>
                  )}
                </select>
              </div>

              {(dismissalType === 'Caught' ||
                dismissalType === 'Run Out' ||
                dismissalType === 'Stumped') && (
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Fielder / Wicket-Keeper
                    {dismissalType === 'Caught' &&
                      activeTournament.catchOutPopup && (
                        <span className="ml-2 text-emerald-600 font-semibold">
                          (Triggers Catch Out Overlay Popup)
                        </span>
                      )}
                  </label>
                  <select
                    value={fielderId}
                    onChange={(e) => setFielderId(e.target.value)}
                    className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                  >
                    {bowlingSquad.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Next Batsman
                </label>
                <select
                  value={nextBatsmanId}
                  onChange={(e) => setNextBatsmanId(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  <option value="">-- None / Last Man --</option>
                  {battingSquad
                    .filter(
                      (p) =>
                        p.id !== currentInn.strikerId &&
                        p.id !== currentInn.nonStrikerId &&
                        !currentInn.batsmen[p.id]?.isOut
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
                <input
                  type="text"
                  placeholder="Or type new player name directly..."
                  value={quickBatName}
                  onChange={(e) => setQuickBatName(e.target.value)}
                  className="w-full mt-2 border-b border-slate-300 py-1.5 text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#ef3024] hover:bg-[#d6261b] text-white font-semibold py-2.5 rounded text-sm cursor-pointer"
              >
                Confirm Wicket
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Setup Striker / Non-Striker / Bowler Modal */}
      {setupModalOpen && currentInn && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Set Active Players</h3>
              <button
                type="button"
                onClick={() => setSetupModalOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setupInningsPlayers(
                  match.id,
                  match.currentInnings,
                  setupStriker,
                  setupNonStriker,
                  setupBowler
                );
                setSetupModalOpen(false);
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Striker
                </label>
                <select
                  value={setupStriker}
                  onChange={(e) => setSetupStriker(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {battingSquad.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Non-Striker
                </label>
                <select
                  value={setupNonStriker}
                  onChange={(e) => setSetupNonStriker(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {battingSquad.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Bowler
                </label>
                <select
                  value={setupBowler}
                  onChange={(e) => setSetupBowler(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {bowlingSquad.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white font-semibold py-2.5 rounded text-sm cursor-pointer"
              >
                Save Active Players
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Change Bowler Modal */}
      {bowlerModalOpen && currentInn && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Select Next Bowler</h3>
              <button
                type="button"
                onClick={() => setBowlerModalOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[70vh] overflow-y-auto">
              <div className="flex gap-2 pb-3 border-b border-slate-200">
                <input
                  type="text"
                  placeholder="Quick add new bowler..."
                  value={quickBowlName}
                  onChange={(e) => setQuickBowlName(e.target.value)}
                  className="flex-1 border-b border-slate-300 text-sm py-1.5 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!quickBowlName.trim()) return;
                    const p = addPlayer({
                      teamId: currentInn.bowlingTeamId,
                      name: quickBowlName.trim(),
                      role: 'Bowler',
                      battingOrder: bowlingSquad.length + 1,
                    });
                    changeBowler(match.id, p.id);
                    setQuickBowlName('');
                    setBowlerModalOpen(false);
                  }}
                  className="inline-flex items-center gap-1 bg-[#1a92f5] text-white text-xs font-semibold px-3 py-1.5 rounded cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="space-y-1.5">
                {bowlingSquad.map((p) => {
                  const st = currentInn.bowlers[p.id];
                  const isCurrent = p.id === currentInn.currentBowlerId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        changeBowler(match.id, p.id);
                        setBowlerModalOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded border text-sm cursor-pointer ${
                        isCurrent
                          ? 'bg-blue-50 border-[#1a92f5] font-semibold text-[#122e8c]'
                          : 'bg-white border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span>{p.name}</span>
                      <span className="text-xs font-mono-num text-slate-500">
                        {st
                          ? `${formatOvers(st.legalBalls, ballsPerOver)} Ov • ${
                              st.wickets
                            }W/${st.runsConceded}R`
                          : '0.0 Ov'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wagon Wheel Shot Zone Picker Modal */}
      {wagonModalRuns !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">
                Select Shot Direction ({wagonModalRuns} Runs)
              </h3>
              <button
                type="button"
                onClick={() => setWagonModalRuns(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {WAGON_ZONES.map((z) => (
                  <button
                    key={z.label}
                    type="button"
                    onClick={() => {
                      recordBall({
                        matchId: match.id,
                        runsBat: wagonModalRuns,
                        extraType: 'NONE',
                        wagonZone: {
                          angle: z.angle,
                          distance: wagonModalRuns === 6 ? 95 : 85,
                          label: z.label,
                        },
                      });
                      setWagonModalRuns(null);
                    }}
                    className="py-2.5 px-2 rounded bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-xs font-semibold text-emerald-900 transition-colors cursor-pointer"
                  >
                    {z.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  recordBall({
                    matchId: match.id,
                    runsBat: wagonModalRuns,
                    extraType: 'NONE',
                  });
                  setWagonModalRuns(null);
                }}
                className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Skip Wagon Wheel Zone
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start 2nd Innings Modal */}
      {secondInnModalOpen && match.innings1 && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-[#122e8c] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">
                Start 2nd Innings (Target: {match.innings1.runs + 1})
              </h3>
              <button
                type="button"
                onClick={() => setSecondInnModalOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={confirmSecondInnings} className="p-5 space-y-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Opening Striker (
                  {getTeam(match.innings1.bowlingTeamId)?.shortName})
                </label>
                <select
                  value={inn2Striker}
                  onChange={(e) => setInn2Striker(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {state.players
                    .filter((p) => p.teamId === match.innings1!.bowlingTeamId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Opening Non-Striker
                </label>
                <select
                  value={inn2NonStriker}
                  onChange={(e) => setInn2NonStriker(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {state.players
                    .filter((p) => p.teamId === match.innings1!.bowlingTeamId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Opening Bowler (
                  {getTeam(match.innings1.battingTeamId)?.shortName})
                </label>
                <select
                  value={inn2Bowler}
                  onChange={(e) => setInn2Bowler(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  {state.players
                    .filter((p) => p.teamId === match.innings1!.battingTeamId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white font-semibold py-2.5 rounded text-sm cursor-pointer"
              >
                Begin 2nd Innings
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Complete Match Modal */}
      {finishModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-emerald-600 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold">Complete Match</h3>
              <button
                type="button"
                onClick={() => setFinishModalOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                completeMatch(match.id, finishWinnerId, finishText, finishMotm);
                setFinishModalOpen(false);
              }}
              className="p-5 space-y-4"
            >
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Winner Team
                </label>
                <select
                  value={finishWinnerId}
                  onChange={(e) => setFinishWinnerId(e.target.value)}
                  className="w-full border-b border-slate-400 py-2 text-sm bg-white focus:outline-none"
                >
                  <option value={match.teamAId}>{teamA?.name}</option>
                  <option value={match.teamBId}>{teamB?.name}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Result Summary Text
                </label>
                <input
                  type="text"
                  value={finishText}
                  onChange={(e) => setFinishText(e.target.value)}
                  required
                  className="w-full border-b border-slate-400 py-2 text-sm focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  Player of the Match (Optional)
                </label>
                <input
                  type="text"
                  value={finishMotm}
                  onChange={(e) => setFinishMotm(e.target.value)}
                  placeholder="Player name"
                  className="w-full border-b border-slate-400 py-2 text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded text-sm cursor-pointer"
              >
                Save Match Result
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
