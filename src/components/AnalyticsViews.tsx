import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Calculator,
  Crown,
  Download,
  Palette,
  RotateCcw,
  Save,
  TrendingUp,
} from 'lucide-react';
import { formatOvers, useAppStore } from '../store/useAppStore';
import { ThemeId } from '../types';

/* ======================== 1. EDIT POINT TABLE ======================== */
export const PointTableView: React.FC = () => {
  const {
    state,
    activeTournament,
    savePointOverride,
    resetPointOverrides,
  } = useAppStore();

  const tTeams = state.teams.filter(
    (t) => t.tournamentId === activeTournament.id
  );
  const tMatches = state.matches.filter(
    (m) => m.tournamentId === activeTournament.id && m.status === 'completed'
  );
  const tGroups = state.groups.filter(
    (g) => g.tournamentId === activeTournament.id
  );

  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editVals, setEditVals] = useState({
    played: 0,
    won: 0,
    lost: 0,
    tied: 0,
    noResult: 0,
    points: 0,
    nrr: 0,
  });

  const computeRow = (teamId: string) => {
    const override = state.pointOverrides.find(
      (o) => o.teamId === teamId && o.tournamentId === activeTournament.id
    );
    let played = 0;
    let won = 0;
    let lost = 0;
    let tied = 0;
    tMatches.forEach((m) => {
      if (m.teamAId === teamId || m.teamBId === teamId) {
        played += 1;
        if (m.winnerTeamId === teamId) won += 1;
        else if (m.winnerTeamId) lost += 1;
        else tied += 1;
      }
    });
    const autoPoints = won * 2 + tied;
    const autoNrr = played > 0 ? Number(((won - lost) * 0.65).toFixed(3)) : 0;

    return {
      played: override?.played ?? played,
      won: override?.won ?? won,
      lost: override?.lost ?? lost,
      tied: override?.tied ?? tied,
      noResult: override?.noResult ?? 0,
      points: override?.points ?? autoPoints,
      nrr: override?.nrr ?? autoNrr,
    };
  };

  const renderTable = (title: string, teamIds: string[]) => {
    const rows = teamIds
      .map((id) => ({
        team: tTeams.find((t) => t.id === id),
        stats: computeRow(id),
      }))
      .filter((r) => Boolean(r.team))
      .sort(
        (a, b) =>
          b.stats.points - a.stats.points || b.stats.nrr - a.stats.nrr
      );

    return (
      <div
        key={title}
        className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden"
      >
        <div className="bg-[#213c99] text-white px-5 py-3 font-semibold text-sm">
          {title}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Team</th>
                <th className="px-3 py-3 text-right">P</th>
                <th className="px-3 py-3 text-right">W</th>
                <th className="px-3 py-3 text-right">L</th>
                <th className="px-3 py-3 text-right">T</th>
                <th className="px-3 py-3 text-right">NR</th>
                <th className="px-3 py-3 text-right">PTS</th>
                <th className="px-4 py-3 text-right">NRR</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map(({ team, stats }, idx) => {
                if (!team) return null;
                const isEditing = editingTeamId === team.id;
                return (
                  <tr key={team.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-mono-num text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">
                      {team.name}{' '}
                      <span className="text-xs text-slate-400">
                        ({team.shortName})
                      </span>
                    </td>
                    {isEditing ? (
                      <>
                        {(
                          [
                            'played',
                            'won',
                            'lost',
                            'tied',
                            'noResult',
                            'points',
                          ] as const
                        ).map((field) => (
                          <td key={field} className="px-2 py-2 text-right">
                            <input
                              type="number"
                              value={editVals[field]}
                              onChange={(e) =>
                                setEditVals({
                                  ...editVals,
                                  [field]: Number(e.target.value),
                                })
                              }
                              className="w-12 border border-slate-300 rounded px-1 py-0.5 text-right font-mono-num text-xs"
                            />
                          </td>
                        ))}
                        <td className="px-2 py-2 text-right">
                          <input
                            type="number"
                            step="0.001"
                            value={editVals.nrr}
                            onChange={(e) =>
                              setEditVals({
                                ...editVals,
                                nrr: Number(e.target.value),
                              })
                            }
                            className="w-16 border border-slate-300 rounded px-1 py-0.5 text-right font-mono-num text-xs"
                          />
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              savePointOverride({
                                teamId: team.id,
                                tournamentId: activeTournament.id,
                                ...editVals,
                              });
                              setEditingTeamId(null);
                            }}
                            className="bg-emerald-600 text-white text-xs px-2.5 py-1 rounded font-semibold cursor-pointer"
                          >
                            Save
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {stats.played}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {stats.won}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {stats.lost}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {stats.tied}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num">
                          {stats.noResult}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#122e8c]">
                          {stats.points}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono-num">
                          {stats.nrr >= 0 ? `+${stats.nrr.toFixed(3)}` : stats.nrr.toFixed(3)}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTeamId(team.id);
                              setEditVals(stats);
                            }}
                            className="text-xs font-semibold text-[#1a92f5] hover:underline cursor-pointer"
                          >
                            Edit
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Points Table — {activeTournament.shortName}
          </h2>
          <p className="text-xs text-slate-500">
            Automatically calculated from completed matches, with manual override support.
          </p>
        </div>
        <button
          type="button"
          onClick={() => resetPointOverrides(activeTournament.id)}
          className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-4 py-2 rounded cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Auto Standings
        </button>
      </div>

      {tGroups.length > 0
        ? tGroups.map((g) => renderTable(g.name, g.teamIds))
        : renderTable(
            'Overall Standings',
            tTeams.map((t) => t.id)
          )}
    </div>
  );
};

/* ======================== 2. RUNRATE PREDICTOR ======================== */
export const RunratePredictorView: React.FC = () => {
  const [totalOvers, setTotalOvers] = useState(4);
  const [currentRuns, setCurrentRuns] = useState(38);
  const [oversBowled, setOversBowled] = useState(2.3);
  const [targetRuns, setTargetRuns] = useState(55);

  const wholeOvers = Math.floor(oversBowled);
  const remBalls = Math.round((oversBowled - wholeOvers) * 10);
  const ballsBowled = wholeOvers * 6 + Math.min(5, remBalls);
  const totalBalls = totalOvers * 6;
  const ballsLeft = Math.max(0, totalBalls - ballsBowled);

  const crr = ballsBowled > 0 ? (currentRuns / ballsBowled) * 6 : 0;
  const projectedAtCrr = Math.round(crr * totalOvers);
  const runsNeeded = Math.max(0, targetRuns - currentRuns);
  const rrr = ballsLeft > 0 ? (runsNeeded / ballsLeft) * 6 : 0;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-5">
          <Calculator className="w-5 h-5 text-[#1a92f5]" />
          Live Run Rate & Chase Predictor
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Total Match Overs
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={totalOvers}
              onChange={(e) => setTotalOvers(Math.max(1, Number(e.target.value)))}
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Current Score (Runs)
            </label>
            <input
              type="number"
              min={0}
              value={currentRuns}
              onChange={(e) => setCurrentRuns(Math.max(0, Number(e.target.value)))}
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Overs Bowled (e.g. 2.3)
            </label>
            <input
              type="number"
              step="0.1"
              min={0}
              max={totalOvers}
              value={oversBowled}
              onChange={(e) => setOversBowled(Math.max(0, Number(e.target.value)))}
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Target Score
            </label>
            <input
              type="number"
              min={1}
              value={targetRuns}
              onChange={(e) => setTargetRuns(Math.max(1, Number(e.target.value)))}
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-200">
          <div className="p-4 rounded bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Current Run Rate</div>
            <div className="text-2xl font-bold text-[#122e8c] font-mono-num mt-1">
              {crr.toFixed(2)}
            </div>
          </div>
          <div className="p-4 rounded bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Projected Score</div>
            <div className="text-2xl font-bold text-emerald-700 font-mono-num mt-1">
              {projectedAtCrr}
            </div>
          </div>
          <div className="p-4 rounded bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Runs / Balls Needed</div>
            <div className="text-2xl font-bold text-slate-800 font-mono-num mt-1">
              {runsNeeded} / {ballsLeft}
            </div>
          </div>
          <div className="p-4 rounded bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Required Run Rate</div>
            <div className="text-2xl font-bold text-[#ef3024] font-mono-num mt-1">
              {rrr.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-6 py-3.5 border-b border-slate-200 font-semibold text-sm text-slate-800">
          Projected Final Score Table by Run Rate
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-6 py-3">Scenario Run Rate (Remaining Overs)</th>
              <th className="px-6 py-3 text-right">Runs Added</th>
              <th className="px-6 py-3 text-right">Projected Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[6, 8, 10, 12, 15, 18].map((rr) => {
              const added = Math.round((rr / 6) * ballsLeft);
              return (
                <tr key={rr} className="hover:bg-slate-50">
                  <td className="px-6 py-2.5 font-mono-num">
                    {rr.toFixed(2)} RPO
                  </td>
                  <td className="px-6 py-2.5 text-right font-mono-num">
                    +{added}
                  </td>
                  <td className="px-6 py-2.5 text-right font-mono-num font-bold text-[#122e8c]">
                    {currentRuns + added}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ======================== 3. PLAYER POSITION ======================== */
export const PlayerPositionView: React.FC = () => {
  const { state, activeTournament, reorderPlayers, updatePlayer } =
    useAppStore();

  const tTeams = state.teams.filter(
    (t) => t.tournamentId === activeTournament.id
  );
  const [selectedTeamId, setSelectedTeamId] = useState(tTeams[0]?.id || '');

  const squad = state.players
    .filter((p) => p.teamId === selectedTeamId)
    .sort((a, b) => a.battingOrder - b.battingOrder);

  const movePlayer = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= squad.length) return;
    const ids = squad.map((p) => p.id);
    const [item] = ids.splice(idx, 1);
    ids.splice(targetIdx, 0, item);
    reorderPlayers(selectedTeamId, ids);
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">
            Player Batting Order & Positions
          </h2>
          <p className="text-xs text-slate-500">
            Set opening order, roles, and captaincy for live scoring selection.
          </p>
        </div>
        <select
          value={selectedTeamId}
          onChange={(e) => setSelectedTeamId(e.target.value)}
          className="border border-slate-300 rounded px-3 py-2 text-sm bg-white focus:outline-none"
        >
          {tTeams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Player Name</th>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Captain</th>
              <th className="px-5 py-3 text-right">Move Position</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {squad.map((pl, idx) => (
              <tr key={pl.id} className="hover:bg-slate-50">
                <td className="px-5 py-3 font-mono-num font-bold text-[#122e8c]">
                  #{idx + 1}
                </td>
                <td className="px-5 py-3 font-medium text-slate-800">
                  {pl.name}
                </td>
                <td className="px-5 py-3">
                  <select
                    value={pl.role}
                    onChange={(e) =>
                      updatePlayer(pl.id, {
                        role: e.target.value as typeof pl.role,
                      })
                    }
                    className="border border-slate-200 rounded px-2 py-1 text-xs bg-white"
                  >
                    <option value="Batsman">Batsman</option>
                    <option value="Bowler">Bowler</option>
                    <option value="All-Rounder">All-Rounder</option>
                    <option value="Wicket-Keeper">Wicket-Keeper</option>
                  </select>
                </td>
                <td className="px-5 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      updatePlayer(pl.id, { isCaptain: !pl.isCaptain })
                    }
                    className={`p-1.5 rounded cursor-pointer ${
                      pl.isCaptain
                        ? 'text-amber-500 bg-amber-50'
                        : 'text-slate-300 hover:text-slate-500'
                    }`}
                  >
                    <Crown className="w-4 h-4" />
                  </button>
                </td>
                <td className="px-5 py-3 text-right space-x-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => movePlayer(idx, -1)}
                    className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === squad.length - 1}
                    onClick={() => movePlayer(idx, 1)}
                    className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ======================== 4. THEME SETUP ======================== */
export const ThemeSetupView: React.FC = () => {
  const { state, setActiveTheme } = useAppStore();
  const activeId = state.user.theme;
  const activeTheme =
    state.themes.find((t) => t.id === activeId) || state.themes[0];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 mb-1">
          <Palette className="w-5 h-5 text-[#1a92f5]" />
          Broadcast Overlay Theme Setup (Active: {activeId})
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Select one of the 8 vMix broadcast scorebug themes and customize its palette.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {state.themes.map((t) => {
            const selected = t.id === activeId;
            return (
              <div
                key={t.id}
                onClick={() => setActiveTheme(t.id as ThemeId)}
                className={`rounded border p-4 cursor-pointer transition-all ${
                  selected
                    ? 'border-[#1a92f5] ring-2 ring-[#1a92f5]/30 bg-blue-50/40'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-xs uppercase text-slate-800">
                    {t.id}
                  </span>
                  {selected && (
                    <span className="text-[11px] font-bold text-[#1a92f5]">
                      ACTIVE
                    </span>
                  )}
                </div>
                <div className="h-9 rounded overflow-hidden flex border border-slate-200 mb-2">
                  <div
                    className="flex-1"
                    style={{ backgroundColor: t.primaryColor }}
                  />
                  <div
                    className="flex-1"
                    style={{ backgroundColor: t.secondaryColor }}
                  />
                  <div
                    className="w-8"
                    style={{ backgroundColor: t.accentColor }}
                  />
                </div>
                <div className="text-xs font-medium text-slate-700 truncate">
                  {t.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Customize Active Theme */}
      <div className="bg-white rounded shadow-sm border border-slate-200 p-6">
        <h3 className="text-sm font-bold text-slate-800 uppercase mb-4">
          Customize {activeTheme.id.toUpperCase()} Settings
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-5 items-center">
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Primary Color
            </label>
            <input
              type="color"
              value={activeTheme.primaryColor}
              onChange={(e) =>
                setActiveTheme(activeTheme.id, { primaryColor: e.target.value })
              }
              className="w-full h-9 rounded border border-slate-300 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Secondary Color
            </label>
            <input
              type="color"
              value={activeTheme.secondaryColor}
              onChange={(e) =>
                setActiveTheme(activeTheme.id, {
                  secondaryColor: e.target.value,
                })
              }
              className="w-full h-9 rounded border border-slate-300 cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Ticker Accent
            </label>
            <input
              type="color"
              value={activeTheme.accentColor}
              onChange={(e) =>
                setActiveTheme(activeTheme.id, { accentColor: e.target.value })
              }
              className="w-full h-9 rounded border border-slate-300 cursor-pointer"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={activeTheme.showRunRate}
              onChange={(e) =>
                setActiveTheme(activeTheme.id, {
                  showRunRate: e.target.checked,
                })
              }
            />
            Show Run Rate
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={activeTheme.showLastBalls}
              onChange={(e) =>
                setActiveTheme(activeTheme.id, {
                  showLastBalls: e.target.checked,
                })
              }
            />
            Show Recent Balls
          </label>
        </div>
      </div>
    </div>
  );
};

/* ======================== 5. STATISTICS ======================== */
export const StatisticsView: React.FC = () => {
  const { state, activeTournament } = useAppStore();
  const tMatches = state.matches.filter(
    (m) => m.tournamentId === activeTournament.id
  );
  const ballsPerOver = state.settings.ballsPerOver || 6;

  // Aggregate batting and bowling stats from all innings in active tournament
  const battingMap: Record<
    string,
    {
      name: string;
      innings: number;
      runs: number;
      balls: number;
      fours: number;
      sixes: number;
      hs: number;
    }
  > = {};

  const bowlingMap: Record<
    string,
    {
      name: string;
      innings: number;
      legalBalls: number;
      runs: number;
      wickets: number;
    }
  > = {};

  tMatches.forEach((m) => {
    [m.innings1, m.innings2].forEach((inn) => {
      if (!inn) return;
      Object.values(inn.batsmen).forEach((b) => {
        if (!battingMap[b.playerId]) {
          battingMap[b.playerId] = {
            name: b.name,
            innings: 0,
            runs: 0,
            balls: 0,
            fours: 0,
            sixes: 0,
            hs: 0,
          };
        }
        battingMap[b.playerId].innings += 1;
        battingMap[b.playerId].runs += b.runs;
        battingMap[b.playerId].balls += b.balls;
        battingMap[b.playerId].fours += b.fours;
        battingMap[b.playerId].sixes += b.sixes;
        battingMap[b.playerId].hs = Math.max(battingMap[b.playerId].hs, b.runs);
      });
      Object.values(inn.bowlers).forEach((bl) => {
        if (!bowlingMap[bl.playerId]) {
          bowlingMap[bl.playerId] = {
            name: bl.name,
            innings: 0,
            legalBalls: 0,
            runs: 0,
            wickets: 0,
          };
        }
        bowlingMap[bl.playerId].innings += 1;
        bowlingMap[bl.playerId].legalBalls += bl.legalBalls;
        bowlingMap[bl.playerId].runs += bl.runsConceded;
        bowlingMap[bl.playerId].wickets += bl.wickets;
      });
    });
  });

  const topBatters = Object.values(battingMap).sort((a, b) => b.runs - a.runs);
  const topBowlers = Object.values(bowlingMap).sort(
    (a, b) => b.wickets - a.wickets || a.runs - b.runs
  );

  const orangeCap = topBatters[0];
  const purpleCap = topBowlers[0];
  const mostSixes = [...topBatters].sort((a, b) => b.sixes - a.sixes)[0];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-orange-600">
            <Award className="w-4 h-4" /> Orange Cap (Most Runs)
          </div>
          <div className="text-xl font-bold text-slate-800 mt-2">
            {orangeCap?.name || 'No innings scored yet'}
          </div>
          <div className="text-sm text-slate-600 font-mono-num mt-1">
            {orangeCap
              ? `${orangeCap.runs} Runs (${orangeCap.balls} Balls)`
              : '—'}
          </div>
        </div>

        <div className="bg-white rounded shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-purple-700">
            <Award className="w-4 h-4" /> Purple Cap (Most Wickets)
          </div>
          <div className="text-xl font-bold text-slate-800 mt-2">
            {purpleCap?.name || 'No bowling data yet'}
          </div>
          <div className="text-sm text-slate-600 font-mono-num mt-1">
            {purpleCap
              ? `${purpleCap.wickets} Wickets (${purpleCap.runs} Runs)`
              : '—'}
          </div>
        </div>

        <div className="bg-white rounded shadow-sm border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-emerald-700">
            <TrendingUp className="w-4 h-4" /> Super Striker (Most 6s)
          </div>
          <div className="text-xl font-bold text-slate-800 mt-2">
            {mostSixes?.name || '—'}
          </div>
          <div className="text-sm text-slate-600 font-mono-num mt-1">
            {mostSixes ? `${mostSixes.sixes} Sixes • ${mostSixes.fours} Fours` : '—'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-[#213c99] text-white px-5 py-3 font-semibold text-sm">
            Top Run Scorers
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-2.5">Player</th>
                <th className="px-3 py-2.5 text-right">Inn</th>
                <th className="px-3 py-2.5 text-right">Runs</th>
                <th className="px-3 py-2.5 text-right">4s</th>
                <th className="px-3 py-2.5 text-right">6s</th>
                <th className="px-4 py-2.5 text-right">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topBatters.map((b, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    {b.name}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {b.innings}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#122e8c]">
                    {b.runs}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {b.fours}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {b.sixes}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">
                    {b.balls > 0 ? ((b.runs / b.balls) * 100).toFixed(1) : '0.0'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
          <div className="bg-[#213c99] text-white px-5 py-3 font-semibold text-sm">
            Top Wicket Takers
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase">
              <tr>
                <th className="px-4 py-2.5">Bowler</th>
                <th className="px-3 py-2.5 text-right">Overs</th>
                <th className="px-3 py-2.5 text-right">Runs</th>
                <th className="px-3 py-2.5 text-right">Wkts</th>
                <th className="px-4 py-2.5 text-right">Econ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {topBowlers.map((bl, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    {bl.name}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {formatOvers(bl.legalBalls, ballsPerOver)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    {bl.runs}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#122e8c]">
                    {bl.wickets}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono-num">
                    {bl.legalBalls > 0
                      ? ((bl.runs / bl.legalBalls) * ballsPerOver).toFixed(2)
                      : '0.00'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ======================== 6. SETTING ======================== */
export const SettingsView: React.FC = () => {
  const { state, updateSettings, resetAllData, showToast } = useAppStore();
  const [form, setForm] = useState(state.settings);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dbn-media-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON downloaded');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-6 space-y-6">
        <h2 className="text-lg font-bold text-slate-800">
          Scoring Engine & Match Rules Settings
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Default Overs per Match
            </label>
            <input
              type="number"
              min={1}
              max={50}
              value={form.defaultOvers}
              onChange={(e) =>
                setForm({ ...form, defaultOvers: Number(e.target.value) })
              }
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Balls Per Over
            </label>
            <input
              type="number"
              min={4}
              max={8}
              value={form.ballsPerOver}
              onChange={(e) =>
                setForm({ ...form, ballsPerOver: Number(e.target.value) })
              }
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Wide Ball Runs
            </label>
            <input
              type="number"
              min={0}
              max={4}
              value={form.wideRuns}
              onChange={(e) =>
                setForm({ ...form, wideRuns: Number(e.target.value) })
              }
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">
              No Ball Runs
            </label>
            <input
              type="number"
              min={0}
              max={4}
              value={form.noBallRuns}
              onChange={(e) =>
                setForm({ ...form, noBallRuns: Number(e.target.value) })
              }
              className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm font-mono-num focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700">
          {[
            { key: 'rebowlWide', label: 'Re-bowl Wide deliveries (extra ball)' },
            { key: 'rebowlNoBall', label: 'Re-bowl No Ball deliveries (extra ball)' },
            { key: 'autoSwapOnOver', label: 'Auto swap strike at end of over' },
            {
              key: 'enableWagonWheelPrompt',
              label: 'Prompt Wagon Wheel direction on 4s & 6s',
            },
            {
              key: 'enableCatchOutPopup',
              label: 'Trigger Catch Out popup in Live Overlay',
            },
          ].map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center gap-2.5 p-2.5 rounded border border-slate-200 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={Boolean(form[key as keyof typeof form])}
                onChange={(e) =>
                  setForm({ ...form, [key]: e.target.checked })
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateSettings(form)}
            className="inline-flex items-center gap-1.5 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-xs font-semibold px-6 py-2.5 rounded cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-5 py-2.5 rounded cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Data Backup
          </button>
          <button
            type="button"
            onClick={resetAllData}
            className="inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold px-5 py-2.5 rounded cursor-pointer ml-auto"
          >
            <RotateCcw className="w-4 h-4" /> Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
