import React from 'react';
import { Copy, ExternalLink, Tv, Eye, EyeOff } from 'lucide-react';
import { formatOvers, useAppStore } from '../store/useAppStore';
import { OverlayGraphicMode } from '../types';

export const BroadcastOverlayCanvas: React.FC<{ standalone?: boolean }> = ({
  standalone = false,
}) => {
  const { state, activeTournament } = useAppStore();
  const { overlayState, themes, user, settings } = state;
  const theme =
    themes.find((t) => t.id === user.theme) || themes[themes.length - 1];

  const match =
    state.matches.find((m) => m.id === overlayState.activeMatchId) ||
    state.matches.find((m) => m.status === 'live') ||
    state.matches[0];

  const getTeam = (id?: string) => state.teams.find((t) => t.id === id);
  const inn =
    match?.currentInnings === 2 && match?.innings2
      ? match.innings2
      : match?.innings1;
  const batTeam = getTeam(inn?.battingTeamId || match?.teamAId);
  const bowlTeam = getTeam(inn?.bowlingTeamId || match?.teamBId);

  const striker = inn?.strikerId ? inn.batsmen[inn.strikerId] : undefined;
  const nonStriker = inn?.nonStrikerId
    ? inn.batsmen[inn.nonStrikerId]
    : undefined;
  const bowler = inn?.currentBowlerId
    ? inn.bowlers[inn.currentBowlerId]
    : undefined;

  const ballsPerOver = settings.ballsPerOver || 6;
  const oversText = inn ? formatOvers(inn.legalBalls, ballsPerOver) : '0.0';
  const crr =
    inn && inn.legalBalls > 0
      ? ((inn.runs / inn.legalBalls) * ballsPerOver).toFixed(2)
      : '0.00';

  const target =
    match?.currentInnings === 2 && match.innings1
      ? match.innings1.runs + 1
      : null;
  const needRuns =
    target !== null && inn ? Math.max(0, target - inn.runs) : null;
  const remBalls =
    match && inn
      ? Math.max(0, match.oversLimit * ballsPerOver - inn.legalBalls)
      : 0;

  const bgClass =
    overlayState.chromaBackground === 'green'
      ? 'bg-[#00b140]'
      : overlayState.chromaBackground === 'transparent'
      ? 'bg-slate-900/90'
      : 'bg-gradient-to-br from-slate-900 via-[#08153d] to-slate-950';

  const containerH = standalone ? 'min-h-screen' : 'h-[430px] rounded-md';

  const recentBalls = inn ? inn.balls.slice(-6) : [];

  return (
    <div
      className={`relative w-full overflow-hidden flex flex-col justify-between select-none ${bgClass} ${containerH}`}
    >
      {/* Top Info Pill / Sponsor */}
      <div className="p-4 flex items-center justify-between">
        <div
          className="px-4 py-1.5 rounded text-white text-xs font-bold tracking-wider shadow"
          style={{ backgroundColor: theme.primaryColor }}
        >
          {overlayState.sponsorText || 'DBN MEDIA LIVE'}
        </div>
        {match && (
          <div className="px-3 py-1 rounded bg-black/50 text-white text-xs font-semibold">
            {activeTournament.shortName} • {match.stage} • MATCH{' '}
            {match.matchNumber}
          </div>
        )}
      </div>

      {/* Center Graphic Modes */}
      <div className="flex-1 flex items-center justify-center px-6">
        {overlayState.graphicMode === 'batting_card' && inn && (
          <div className="w-full max-w-2xl rounded overflow-hidden shadow-2xl border border-white/20 bg-slate-950/95 text-white">
            <div
              className="px-5 py-2.5 flex items-center justify-between font-bold text-sm"
              style={{ backgroundColor: theme.primaryColor }}
            >
              <span>{batTeam?.name} — BATTING SCORECARD</span>
              <span className="font-mono-num">
                {inn.runs}/{inn.wickets} ({oversText} Ov)
              </span>
            </div>
            <table className="w-full text-xs">
              <thead className="bg-white/10 text-slate-300">
                <tr>
                  <th className="py-2 px-4 text-left">Batsman</th>
                  <th className="py-2 px-3 text-left">Status</th>
                  <th className="py-2 px-3 text-right">R</th>
                  <th className="py-2 px-3 text-right">B</th>
                  <th className="py-2 px-3 text-right">4s</th>
                  <th className="py-2 px-4 text-right">6s</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {inn.battingOrderIds.slice(0, 6).map((pid) => {
                  const b = inn.batsmen[pid];
                  if (!b) return null;
                  return (
                    <tr key={pid}>
                      <td className="py-2 px-4 font-semibold">{b.name}</td>
                      <td className="py-2 px-3 text-slate-300">
                        {b.dismissalText}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-num font-bold text-amber-300">
                        {b.runs}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-num">
                        {b.balls}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-num">
                        {b.fours}
                      </td>
                      <td className="py-2 px-4 text-right font-mono-num">
                        {b.sixes}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {overlayState.graphicMode === 'bowling_card' && inn && (
          <div className="w-full max-w-xl rounded overflow-hidden shadow-2xl border border-white/20 bg-slate-950/95 text-white">
            <div
              className="px-5 py-2.5 font-bold text-sm"
              style={{ backgroundColor: theme.primaryColor }}
            >
              {bowlTeam?.name} — BOWLING FIGURES
            </div>
            <table className="w-full text-xs">
              <thead className="bg-white/10 text-slate-300">
                <tr>
                  <th className="py-2 px-4 text-left">Bowler</th>
                  <th className="py-2 px-3 text-right">O</th>
                  <th className="py-2 px-3 text-right">M</th>
                  <th className="py-2 px-3 text-right">R</th>
                  <th className="py-2 px-4 text-right">W</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {inn.bowlingOrderIds.map((pid) => {
                  const bl = inn.bowlers[pid];
                  if (!bl) return null;
                  return (
                    <tr key={pid}>
                      <td className="py-2 px-4 font-semibold">{bl.name}</td>
                      <td className="py-2 px-3 text-right font-mono-num">
                        {formatOvers(bl.legalBalls, ballsPerOver)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-num">
                        {bl.maidens}
                      </td>
                      <td className="py-2 px-3 text-right font-mono-num">
                        {bl.runsConceded}
                      </td>
                      <td className="py-2 px-4 text-right font-mono-num font-bold text-amber-300">
                        {bl.wickets}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {overlayState.graphicMode === 'match_summary' && match && (
          <div className="w-full max-w-xl rounded overflow-hidden shadow-2xl border border-white/20 bg-slate-950/95 text-white p-6 text-center space-y-3">
            <div
              className="inline-block px-4 py-1 rounded text-xs font-bold uppercase"
              style={{ backgroundColor: theme.secondaryColor }}
            >
              Match Summary • {match.stage}
            </div>
            <div className="text-xl font-bold">
              {getTeam(match.teamAId)?.name} vs {getTeam(match.teamBId)?.name}
            </div>
            {match.innings1 && (
              <div className="text-sm text-slate-200 font-mono-num">
                {getTeam(match.innings1.battingTeamId)?.name}:{' '}
                <strong>
                  {match.innings1.runs}/{match.innings1.wickets}
                </strong>{' '}
                ({formatOvers(match.innings1.legalBalls, ballsPerOver)} Ov)
              </div>
            )}
            {match.innings2 && (
              <div className="text-sm text-slate-200 font-mono-num">
                {getTeam(match.innings2.battingTeamId)?.name}:{' '}
                <strong>
                  {match.innings2.runs}/{match.innings2.wickets}
                </strong>{' '}
                ({formatOvers(match.innings2.legalBalls, ballsPerOver)} Ov)
              </div>
            )}
            <div
              className="py-2 px-4 rounded font-bold text-sm text-slate-950"
              style={{ backgroundColor: theme.accentColor }}
            >
              {match.resultText}
            </div>
          </div>
        )}

        {overlayState.graphicMode === 'toss' && match && (
          <div className="w-full max-w-lg rounded overflow-hidden shadow-2xl border border-white/20 bg-slate-950/95 text-white p-6 text-center space-y-2">
            <div className="text-xs uppercase tracking-widest text-amber-300 font-bold">
              Toss Report
            </div>
            <div className="text-lg font-bold">
              {getTeam(match.tossWinnerId || match.teamAId)?.name} won the toss
            </div>
            <div className="text-sm text-slate-300">
              Elected to {match.tossDecision || 'Bat'} first ({match.oversLimit}{' '}
              Overs)
            </div>
          </div>
        )}

        {overlayState.graphicMode === 'catch_popup' && (
          <div className="w-full max-w-md rounded overflow-hidden shadow-2xl border-2 border-amber-400 bg-slate-950/95 text-white p-5 text-center space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-widest text-red-400">
              CATCH OUT!
            </div>
            <div className="text-lg font-bold text-amber-300">
              Caught by{' '}
              {overlayState.lastCatchPopup?.fielderName || 'Fielder'}
            </div>
            <div className="text-xs text-slate-300">
              Batter: {overlayState.lastCatchPopup?.batsmanName || striker?.name || 'Batsman'}
            </div>
          </div>
        )}

        {overlayState.graphicMode === 'wagon_wheel' && inn && (
          <div className="bg-slate-950/90 border border-white/20 rounded p-4 flex items-center gap-6 text-white">
            <svg viewBox="0 0 180 180" className="w-36 h-36">
              <circle
                cx="90"
                cy="90"
                r="82"
                fill="#166534"
                stroke="#fff"
                strokeWidth="2"
              />
              <rect x="85" y="72" width="10" height="36" fill="#fde68a" />
              {inn.balls
                .filter((b) => b.runsBat >= 4 || b.wagonZone)
                .map((b, i) => {
                  const angle = b.wagonZone?.angle ?? ((i * 53 + 25) % 360);
                  const rad = (angle * Math.PI) / 180;
                  const len = b.runsBat === 6 ? 78 : 66;
                  return (
                    <line
                      key={b.id}
                      x1="90"
                      y1="84"
                      x2={90 + Math.sin(rad) * len}
                      y2={84 - Math.cos(rad) * len}
                      stroke={b.runsBat === 6 ? '#facc15' : '#38bdf8'}
                      strokeWidth="2.5"
                    />
                  );
                })}
            </svg>
            <div className="space-y-1 text-xs">
              <div className="font-bold text-sm uppercase text-amber-300">
                Wagon Wheel
              </div>
              <div>{batTeam?.name}</div>
              <div className="font-mono-num">
                4s: {inn.balls.filter((b) => b.runsBat === 4).length} • 6s:{' '}
                {inn.balls.filter((b) => b.runsBat === 6).length}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Lower-Third Scorebug */}
      {overlayState.showScorebug && (
        <div className="w-full">
          <div
            className="mx-3 mb-2 rounded overflow-hidden shadow-2xl border border-white/20 text-white"
            style={{ backgroundColor: theme.primaryColor }}
          >
            <div className="grid grid-cols-12 items-center">
              {/* Batting Team & Score */}
              <div
                className="col-span-12 md:col-span-4 px-4 py-2.5 flex items-center justify-between"
                style={{ backgroundColor: theme.secondaryColor }}
              >
                <div className="font-bold text-sm truncate pr-2">
                  {batTeam?.shortName || batTeam?.name || 'TEAM'}
                  <span className="text-xs font-normal opacity-80 ml-1.5">
                    v {bowlTeam?.shortName || 'OPP'}
                  </span>
                </div>
                <div className="flex items-baseline gap-2 shrink-0">
                  <span className="text-2xl font-extrabold font-mono-num">
                    {inn ? `${inn.runs}-${inn.wickets}` : '0-0'}
                  </span>
                  <span className="text-xs font-mono-num opacity-90">
                    ({oversText}/{match?.oversLimit || 4})
                  </span>
                </div>
              </div>

              {/* Batters */}
              <div className="col-span-7 md:col-span-4 px-4 py-2 text-xs space-y-0.5 border-r border-white/15">
                <div className="flex items-center justify-between">
                  <span className="font-semibold truncate pr-2">
                    ▶ {striker?.name || 'Striker'}
                  </span>
                  <span className="font-mono-num font-bold text-amber-300 shrink-0">
                    {striker ? `${striker.runs} (${striker.balls})` : '0 (0)'}
                  </span>
                </div>
                <div className="flex items-center justify-between opacity-85">
                  <span className="truncate pr-2">
                    {nonStriker?.name || 'Non-Striker'}
                  </span>
                  <span className="font-mono-num shrink-0">
                    {nonStriker
                      ? `${nonStriker.runs} (${nonStriker.balls})`
                      : '0 (0)'}
                  </span>
                </div>
              </div>

              {/* Bowler & Last Balls */}
              <div className="col-span-5 md:col-span-4 px-4 py-2 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold truncate pr-2">
                    {bowler?.name || 'Bowler'}
                  </span>
                  <span className="font-mono-num shrink-0">
                    {bowler
                      ? `${bowler.wickets}-${bowler.runsConceded} (${formatOvers(
                          bowler.legalBalls,
                          ballsPerOver
                        )})`
                      : '0-0 (0.0)'}
                  </span>
                </div>
                {theme.showLastBalls && (
                  <div className="flex items-center gap-1 overflow-hidden">
                    {recentBalls.map((b) => (
                      <span
                        key={b.id}
                        className="px-1.5 py-0.5 rounded bg-black/30 font-mono-num text-[10px] font-bold"
                      >
                        {b.isWicket ? 'W' : b.runsBat + b.extraRuns}
                      </span>
                    ))}
                    {theme.showRunRate && (
                      <span className="ml-auto font-mono-num text-[10px] opacity-85">
                        CRR {crr}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Ticker / Target Equation */}
            <div
              className="px-4 py-1 text-[11px] font-bold flex items-center justify-between"
              style={{
                backgroundColor: theme.accentColor,
                color: '#0f172a',
              }}
            >
              <span className="truncate">
                {target !== null && needRuns !== null
                  ? `${batTeam?.name} NEED ${needRuns} RUNS IN ${remBalls} BALLS`
                  : overlayState.tickerText}
              </span>
              <span className="ml-4 shrink-0 uppercase">
                {theme.id}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const OverlayView: React.FC = () => {
  const {
    state,
    activeTournament,
    updateOverlayState,
    setOverlayGraphicMode,
    showToast,
  } = useAppStore();

  const { overlayState, user } = state;
  const tMatches = state.matches.filter(
    (m) => m.tournamentId === activeTournament.id
  );

  const modes: { id: OverlayGraphicMode; label: string }[] = [
    { id: 'lower_third', label: 'Lower-Third Scorebug' },
    { id: 'batting_card', label: 'Batting Scorecard' },
    { id: 'bowling_card', label: 'Bowling Card' },
    { id: 'match_summary', label: 'Match Summary' },
    { id: 'toss', label: 'Toss Report' },
    { id: 'wagon_wheel', label: 'Wagon Wheel' },
    { id: 'catch_popup', label: 'Catch Out Popup' },
  ];

  const standaloneUrl = `${window.location.origin}${window.location.pathname}?overlay=1`;

  return (
    <div className="p-5 space-y-5 max-w-[1400px] mx-auto">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Tv className="w-5 h-5 text-[#1a92f5]" />
            vMix / OBS Live Broadcast Overlay Controller
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes sync live across browser tabs to your vMix / OBS Browser Source.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(standaloneUrl).catch(() => {});
              showToast('Live Browser Overlay URL copied!');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Overlay URL
          </button>
          <a
            href={standaloneUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#f41c13] hover:bg-[#d8160e] text-white text-xs font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Open Standalone vMix Output
          </a>
        </div>
      </div>

      {/* Live Preview */}
      <BroadcastOverlayCanvas />

      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded shadow-sm border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 uppercase">
              On-Air Graphic Switcher
            </h3>
            <button
              type="button"
              onClick={() =>
                updateOverlayState({ showScorebug: !overlayState.showScorebug })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold cursor-pointer ${
                overlayState.showScorebug
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {overlayState.showScorebug ? (
                <>
                  <Eye className="w-3.5 h-3.5" /> Scorebug ON
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Scorebug OFF
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setOverlayGraphicMode(m.id)}
                className={`py-2.5 px-3 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                  overlayState.graphicMode === m.id
                    ? 'bg-[#122e8c] text-white border-[#122e8c]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded shadow-sm border border-slate-200 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase">
            Broadcast Feed Settings
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Active Match Feed
              </label>
              <select
                value={overlayState.activeMatchId}
                onChange={(e) =>
                  updateOverlayState({ activeMatchId: e.target.value })
                }
                className="w-full border-b border-slate-300 py-1.5 text-xs bg-white focus:outline-none"
              >
                {tMatches.map((m) => (
                  <option key={m.id} value={m.id}>
                    Match {m.matchNumber} ({m.stage})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Chroma Key Background
              </label>
              <select
                value={overlayState.chromaBackground}
                onChange={(e) =>
                  updateOverlayState({
                    chromaBackground: e.target.value as
                      | 'studio'
                      | 'green'
                      | 'transparent',
                  })
                }
                className="w-full border-b border-slate-300 py-1.5 text-xs bg-white focus:outline-none"
              >
                <option value="studio">Studio Dark</option>
                <option value="green">Chroma Green (#00b140)</option>
                <option value="transparent">Transparent</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Sponsor Badge Text
            </label>
            <input
              type="text"
              value={overlayState.sponsorText}
              onChange={(e) =>
                updateOverlayState({ sponsorText: e.target.value })
              }
              className="w-full border-b border-slate-300 py-1.5 text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Bottom Ticker Text (Theme: {user.theme})
            </label>
            <input
              type="text"
              value={overlayState.tickerText}
              onChange={(e) =>
                updateOverlayState({ tickerText: e.target.value })
              }
              className="w-full border-b border-slate-300 py-1.5 text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
