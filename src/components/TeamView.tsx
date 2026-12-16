import React, { useState } from 'react';
import {
  Camera,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  X,
  Crown,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Player, Team, TeamColor, TextColor } from '../types';

const TEAM_COLORS: TeamColor[] = [
  'Default',
  'Red',
  'Yellow',
  'Orange',
  'Sky_blue',
  'Light_pink',
  'Blue',
  'Light_green',
  'Navy_blue',
  'Purple',
  'Green',
];

const TEXT_COLORS: TextColor[] = ['White', 'Black', 'Yellow'];

export const TeamView: React.FC = () => {
  const {
    state,
    activeTournament,
    createTeam,
    updateTeam,
    deleteTeam,
    addPlayer,
    deletePlayer,
    updatePlayer,
    showToast,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [squadTeam, setSquadTeam] = useState<Team | null>(null);
  const [logoTeam, setLogoTeam] = useState<Team | null>(null);

  // Team Form State matching Screenshot 7
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [place, setPlace] = useState('');
  const [color, setColor] = useState<TeamColor>('Default');
  const [textColor, setTextColor] = useState<TextColor>('White');

  // New Player State
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerRole, setNewPlayerRole] =
    useState<Player['role']>('All-Rounder');
  const [newPlayerJersey, setNewPlayerJersey] = useState('');

  const openCreate = () => {
    setEditingTeamId(null);
    setName('');
    setShortName('');
    setPlace(activeTournament.place || '');
    setColor('Default');
    setTextColor('White');
    setModalOpen(true);
  };

  const openEdit = (tm: Team) => {
    setEditingTeamId(tm.id);
    setName(tm.name);
    setShortName(tm.shortName);
    setPlace(tm.place);
    setColor(tm.color);
    setTextColor(tm.textColor);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      tournamentId: activeTournament.id,
      name: name.trim(),
      shortName: (shortName.trim() || name.trim().slice(0, 6)).slice(0, 8),
      place: place.trim() || activeTournament.place,
      color,
      textColor,
    };
    if (editingTeamId) {
      updateTeam(editingTeamId, payload);
    } else {
      createTeam(payload);
    }
    setModalOpen(false);
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!squadTeam || !newPlayerName.trim()) return;
    const existingCount = state.players.filter(
      (p) => p.teamId === squadTeam.id
    ).length;
    addPlayer({
      teamId: squadTeam.id,
      name: newPlayerName.trim(),
      role: newPlayerRole,
      battingOrder: existingCount + 1,
      jerseyNumber: newPlayerJersey.trim() || String(existingCount + 1),
      isCaptain: existingCount === 0,
    });
    setNewPlayerName('');
    setNewPlayerJersey('');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !logoTeam) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateTeam(logoTeam.id, { logoUrl: String(reader.result) });
      setLogoTeam({ ...logoTeam, logoUrl: String(reader.result) });
      showToast('Team logo updated');
    };
    reader.readAsDataURL(file);
  };

  const tournamentTeams = state.teams.filter(
    (t) => t.tournamentId === activeTournament.id
  );
  const filtered = tournamentTeams.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.shortName.toLowerCase().includes(q) ||
      t.place.toLowerCase().includes(q)
    );
  });

  const squadPlayers = squadTeam
    ? state.players
        .filter((p) => p.teamId === squadTeam.id)
        .sort((a, b) => a.battingOrder - b.battingOrder)
    : [];

  return (
    <div className="relative min-h-[calc(100vh-120px)]">
      {/* Search Bar matching Screenshot 6 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search team by name,short name,place"
          className="w-full text-sm text-slate-700 placeholder:text-slate-400 border-b border-slate-300 focus:border-[#1a92f5] py-1.5 focus:outline-none"
        />
      </div>

      {/* Table matching Screenshot 6 */}
      <div className="bg-white overflow-x-auto">
        <table className="w-full text-[13px] text-center border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-700 font-semibold">
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Short name</th>
              <th className="py-3.5 px-4">Color</th>
              <th className="py-3.5 px-4">Place</th>
              <th className="py-3.5 px-4">Logo</th>
              <th className="py-3.5 px-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((tm, idx) => (
              <tr
                key={tm.id}
                className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}
              >
                <td className="py-3 px-4 text-slate-700 font-medium">
                  {tm.name}
                </td>
                <td className="py-3 px-4 text-slate-700">{tm.shortName}</td>
                <td className="py-3 px-4 text-slate-700">{tm.color}</td>
                <td className="py-3 px-4 text-slate-600">{tm.place}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => setLogoTeam(tm)}
                    title="Upload / View Team Logo"
                    className="w-9 h-9 rounded-full bg-[#16967c] hover:bg-[#117a65] inline-flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    {tm.logoUrl ? (
                      <img
                        src={tm.logoUrl}
                        alt={tm.shortName}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                  </button>
                </td>
                <td className="py-3 px-4">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(tm)}
                      title="Edit Team"
                      className="w-9 h-9 rounded-full bg-[#1a92f5] hover:bg-[#0d82e3] inline-flex items-center justify-center text-white cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSquadTeam(tm)}
                      title="Manage Squad / Players"
                      className="w-9 h-9 rounded-full bg-[#1a92f5] hover:bg-[#0d82e3] inline-flex items-center justify-center text-white cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTeam(tm.id)}
                      title="Delete Team"
                      className="w-9 h-9 rounded-full bg-[#f41c13] hover:bg-[#d8160e] inline-flex items-center justify-center text-white cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-slate-500">
                  No teams found. Click + to add a team.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Floating + FAB */}
      <button
        type="button"
        onClick={openCreate}
        title="Create Team"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer z-30"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Create / Edit Team Modal matching Screenshot 7 */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-6 py-4 flex items-center justify-between">
              <div className="w-6" />
              <h2 className="text-xl font-semibold">
                {editingTeamId ? 'Edit Team' : 'Create Team'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Short Name (Max. 8 Chars)"
                    maxLength={8}
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                <div className="md:col-span-1">
                  <input
                    type="text"
                    placeholder="Place"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Team Color
                  </label>
                  <select
                    value={color}
                    onChange={(e) => setColor(e.target.value as TeamColor)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 bg-white focus:outline-none"
                  >
                    {TEAM_COLORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Text Color
                  </label>
                  <select
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value as TextColor)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 bg-white focus:outline-none"
                  >
                    {TEXT_COLORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  className="bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-xs font-semibold px-7 py-2.5 rounded shadow cursor-pointer"
                >
                  SUBMIT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Squad / Players Manager Modal */}
      {squadTeam && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="bg-[#0d94f7] text-white px-6 py-4 flex items-center justify-between shrink-0">
              <h2 className="text-lg font-semibold">
                Team Squad - {squadTeam.name} ({squadPlayers.length} Players)
              </h2>
              <button
                type="button"
                onClick={() => setSquadTeam(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleAddPlayer}
              className="p-5 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end bg-slate-50 shrink-0"
            >
              <input
                type="text"
                placeholder="Player Name"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                required
                className="sm:col-span-2 border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm bg-transparent focus:outline-none"
              />
              <select
                value={newPlayerRole}
                onChange={(e) =>
                  setNewPlayerRole(e.target.value as Player['role'])
                }
                className="border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm bg-transparent focus:outline-none"
              >
                <option value="Batsman">Batsman</option>
                <option value="Bowler">Bowler</option>
                <option value="All-Rounder">All-Rounder</option>
                <option value="Wicket-Keeper">Wicket-Keeper</option>
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="#"
                  value={newPlayerJersey}
                  onChange={(e) => setNewPlayerJersey(e.target.value)}
                  className="w-12 border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm bg-transparent focus:outline-none font-mono-num"
                />
                <button
                  type="submit"
                  className="flex-1 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-xs font-semibold py-2 px-3 rounded cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </form>

            <div className="p-4 overflow-y-auto flex-1">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-2">#</th>
                    <th className="py-2 px-2">Player Name</th>
                    <th className="py-2 px-2">Role</th>
                    <th className="py-2 px-2">Captain</th>
                    <th className="py-2 px-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {squadPlayers.map((pl, idx) => (
                    <tr key={pl.id} className="hover:bg-slate-50">
                      <td className="py-2 px-2 font-mono-num text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-2 font-medium text-slate-800">
                        {pl.name}
                      </td>
                      <td className="py-2 px-2 text-slate-600 text-xs">
                        {pl.role}
                      </td>
                      <td className="py-2 px-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePlayer(pl.id, { isCaptain: !pl.isCaptain })
                          }
                          className={`p-1 rounded cursor-pointer ${
                            pl.isCaptain
                              ? 'text-amber-500 bg-amber-50'
                              : 'text-slate-300 hover:text-slate-500'
                          }`}
                          title="Toggle Captain"
                        >
                          <Crown className="w-4 h-4" />
                        </button>
                      </td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => deletePlayer(pl.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Logo Upload Modal */}
      {logoTeam && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold text-sm">
                Team Logo - {logoTeam.name}
              </h3>
              <button
                type="button"
                onClick={() => setLogoTeam(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col items-center gap-4">
              {logoTeam.logoUrl ? (
                <img
                  src={logoTeam.logoUrl}
                  alt={logoTeam.shortName}
                  className="w-28 h-28 rounded-full object-cover border-2 border-slate-200"
                />
              ) : (
                <div className="w-28 h-28 rounded-full bg-[#122e8c] text-white flex items-center justify-center font-bold text-xl">
                  {logoTeam.shortName}
                </div>
              )}
              <label className="w-full">
                <span className="inline-flex items-center justify-center w-full gap-2 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-medium py-2.5 rounded cursor-pointer">
                  <Camera className="w-4 h-4" /> Upload Team Logo
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
