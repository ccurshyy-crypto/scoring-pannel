import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X, Play } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Match, MatchStage } from '../types';

export const MatchView: React.FC = () => {
  const {
    state,
    activeTournament,
    createMatch,
    updateMatch,
    deleteMatch,
    openLiveScoring,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);

  const tTeams = state.teams.filter(
    (t) => t.tournamentId === activeTournament.id
  );

  const [stage, setStage] = useState<MatchStage>('GENERAL');
  const [dayLabel, setDayLabel] = useState('DAY 3');
  const [dateLabel, setDateLabel] = useState('Date - Sun, 13 December');
  const [startTime, setStartTime] = useState('4:00 PM');
  const [teamAId, setTeamAId] = useState(tTeams[0]?.id || '');
  const [teamBId, setTeamBId] = useState(tTeams[1]?.id || '');
  const [oversLimit, setOversLimit] = useState(state.settings.defaultOvers);
  const [tossWinnerId, setTossWinnerId] = useState(tTeams[0]?.id || '');
  const [tossDecision, setTossDecision] = useState<'Bat' | 'Bowl'>('Bat');

  const getTeamName = (id: string) =>
    state.teams.find((t) => t.id === id)?.name || 'Team';

  const openCreateModal = () => {
    setEditingMatch(null);
    const first = tTeams[0]?.id || '';
    const second = tTeams[1]?.id || '';
    setStage('GENERAL');
    setDayLabel('DAY 3');
    setDateLabel('Date - Sun, 13 December');
    setStartTime(
      new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    );
    setTeamAId(first);
    setTeamBId(second);
    setOversLimit(state.settings.defaultOvers);
    setTossWinnerId(first);
    setTossDecision('Bat');
    setModalOpen(true);
  };

  const openEditModal = (m: Match, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingMatch(m);
    setStage(m.stage);
    setDayLabel(m.dayLabel);
    setDateLabel(m.dateLabel);
    setStartTime(m.startTime);
    setTeamAId(m.teamAId);
    setTeamBId(m.teamBId);
    setOversLimit(m.oversLimit);
    setTossWinnerId(m.tossWinnerId || m.teamAId);
    setTossDecision(m.tossDecision || 'Bat');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamAId || !teamBId || teamAId === teamBId) return;
    if (editingMatch) {
      updateMatch(editingMatch.id, {
        stage,
        dayLabel,
        dateLabel,
        startTime,
        teamAId,
        teamBId,
        oversLimit,
        tossWinnerId,
        tossDecision,
      });
      setModalOpen(false);
    } else {
      const created = createMatch({
        tournamentId: activeTournament.id,
        stage,
        dayLabel,
        dateLabel,
        startTime,
        teamAId,
        teamBId,
        oversLimit,
        tossWinnerId,
        tossDecision,
      });
      setModalOpen(false);
      openLiveScoring(created.id);
    }
  };

  const tMatches = state.matches.filter(
    (m) => m.tournamentId === activeTournament.id
  );
  const filtered = tMatches.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const tA = getTeamName(m.teamAId).toLowerCase();
    const tB = getTeamName(m.teamBId).toLowerCase();
    return (
      tA.includes(q) ||
      tB.includes(q) ||
      m.dayLabel.toLowerCase().includes(q) ||
      m.stage.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative min-h-[calc(100vh-120px)]">
      {/* Search Bar matching Screenshot 8 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search match by team name, or day"
          className="w-full text-sm text-slate-700 placeholder:text-slate-400 border-b border-slate-300 focus:border-[#1a92f5] py-1.5 focus:outline-none"
        />
      </div>

      {/* 3-Column Match Card Grid matching Screenshot 8 */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((m) => {
          const isFinal = m.stage === 'FINAL';
          const headerBg = isFinal ? 'bg-[#43b948]' : 'bg-[#1a92f5]';
          const headerDivider = isFinal
            ? 'border-[#3aa33f]'
            : 'border-[#157fd8]';
          const footerBg = isFinal ? 'bg-[#5a0a8f]' : 'bg-[#005c5c]';

          return (
            <div
              key={m.id}
              onClick={() => openLiveScoring(m.id)}
              className="bg-white rounded-sm shadow-[0_1px_5px_rgba(0,0,0,0.12)] border border-slate-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow flex flex-col"
            >
              {/* Top Segmented Bar + Edit/Delete Squares */}
              <div className="flex items-stretch h-10 text-white text-xs font-semibold">
                <div
                  className={`flex-1 ${headerBg} flex items-center justify-center px-2 border-r ${headerDivider} truncate`}
                >
                  {m.stage}
                </div>
                <div
                  className={`flex-1 ${headerBg} flex items-center justify-center px-2 border-r ${headerDivider} truncate`}
                >
                  {m.dayLabel}
                </div>
                <div
                  className={`flex-1 ${headerBg} flex items-center justify-center px-2 truncate`}
                >
                  MATCH {m.matchNumber}
                </div>
                <button
                  type="button"
                  onClick={(e) => openEditModal(m, e)}
                  title="Edit Match"
                  className="w-10 bg-[#f8b314] hover:bg-[#e5a30d] flex items-center justify-center text-white shrink-0 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteMatch(m.id);
                  }}
                  title="Delete Match"
                  className="w-10 bg-[#ef3024] hover:bg-[#d6261b] flex items-center justify-center text-white shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Match Body */}
              <div className="px-4 py-3 text-center flex-1 flex flex-col justify-center">
                <div className="grid grid-cols-2 items-center relative">
                  <div className="pr-2 font-medium text-slate-800 text-[13px] truncate">
                    {getTeamName(m.teamAId)}
                  </div>
                  <div className="pl-2 font-medium text-slate-800 text-[13px] truncate border-l border-slate-400">
                    {getTeamName(m.teamBId)}
                  </div>
                </div>

                <div className="text-[11px] text-[#1a92f5] font-medium mt-1">
                  {m.dateLabel}
                </div>

                <div className="grid grid-cols-2 items-center mt-1 text-[11px] text-slate-600">
                  <div className="pr-2">Starts : {m.startTime}</div>
                  <div className="pl-2 border-l border-slate-400">
                    Ends : {m.endTime}
                  </div>
                </div>

                {m.status === 'live' && m.innings1 && (
                  <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] font-semibold text-emerald-700">
                    <Play className="w-3 h-3 fill-emerald-600" />
                    <span>
                      Click to Open Live Scoring (
                      {m.currentInnings === 2 && m.innings2
                        ? `${m.innings2.runs}/${m.innings2.wickets}`
                        : `${m.innings1.runs}/${m.innings1.wickets}`}
                      )
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Result Footer */}
              <div
                className={`${footerBg} text-white text-xs font-medium py-2 px-3 text-center`}
              >
                {m.resultText}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500 text-sm">
          No matches found in {activeTournament.shortName}. Click + to create a
          match.
        </div>
      )}

      {/* Floating + FAB */}
      <button
        type="button"
        onClick={openCreateModal}
        title="Create Match"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer z-30"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Create / Edit Match Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-6 py-4 flex items-center justify-between">
              <div className="w-6" />
              <h2 className="text-xl font-semibold">
                {editingMatch ? 'Edit Match' : 'Create New Match'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Team A
                  </label>
                  <select
                    value={teamAId}
                    onChange={(e) => {
                      setTeamAId(e.target.value);
                      if (tossWinnerId === teamAId) {
                        setTossWinnerId(e.target.value);
                      }
                    }}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm bg-white focus:outline-none"
                  >
                    {tTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Team B
                  </label>
                  <select
                    value={teamBId}
                    onChange={(e) => setTeamBId(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm bg-white focus:outline-none"
                  >
                    {tTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {teamAId === teamBId && (
                <div className="text-xs text-red-600">
                  Please select two different teams.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Match Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as MatchStage)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm bg-white focus:outline-none"
                  >
                    <option value="GENERAL">GENERAL</option>
                    <option value="QUATER">QUATER</option>
                    <option value="SEMI-FINAL">SEMI-FINAL</option>
                    <option value="FINAL">FINAL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Overs Limit
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={oversLimit}
                    onChange={(e) => setOversLimit(Number(e.target.value))}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm focus:outline-none font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Day Label
                  </label>
                  <input
                    type="text"
                    value={dayLabel}
                    onChange={(e) => setDayLabel(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Toss Won By
                  </label>
                  <select
                    value={tossWinnerId}
                    onChange={(e) => setTossWinnerId(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm bg-white focus:outline-none"
                  >
                    <option value={teamAId}>{getTeamName(teamAId)}</option>
                    <option value={teamBId}>{getTeamName(teamBId)}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Elected To
                  </label>
                  <select
                    value={tossDecision}
                    onChange={(e) =>
                      setTossDecision(e.target.value as 'Bat' | 'Bowl')
                    }
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm bg-white focus:outline-none"
                  >
                    <option value="Bat">Bat</option>
                    <option value="Bowl">Bowl</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Match Date Label
                  </label>
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={teamAId === teamBId}
                  className="bg-[#1a92f5] hover:bg-[#0d82e3] disabled:opacity-50 text-white text-xs font-semibold px-7 py-2.5 rounded shadow cursor-pointer"
                >
                  {editingMatch ? 'UPDATE MATCH' : 'START & SCORE MATCH'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
