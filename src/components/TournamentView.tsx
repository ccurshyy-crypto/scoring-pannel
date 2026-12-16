import React, { useState } from 'react';
import {
  Camera,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
  Check,
  Users,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  Tournament,
  TournamentStatus,
  TournamentTime,
  TournamentType,
} from '../types';

export const TournamentView: React.FC = () => {
  const {
    state,
    createTournament,
    updateTournament,
    activateTournament,
    showToast,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bannerModalTournament, setBannerModalTournament] =
    useState<Tournament | null>(null);

  // Form states matching Screenshot 5
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [place, setPlace] = useState('');
  const [description, setDescription] = useState('');
  const [dates, setDates] = useState('');
  const [totalTickets, setTotalTickets] = useState(0);
  const [tournamentDays, setTournamentDays] = useState(0);
  const [balanceTickets, setBalanceTickets] = useState(0);
  const [status, setStatus] = useState<TournamentStatus>('live');
  const [time, setTime] = useState<TournamentTime>('Day');
  const [tournamentType, setTournamentType] =
    useState<TournamentType>('Knockout');
  const [wagonWheel, setWagonWheel] = useState(false);
  const [catchOutPopup, setCatchOutPopup] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setShortName('');
    setPlace('');
    setDescription('');
    setDates('16 Dec 2026, 17 Dec 2026');
    setTotalTickets(2);
    setTournamentDays(2);
    setBalanceTickets(state.user.balanceTournaments);
    setStatus('live');
    setTime('Day');
    setTournamentType('Knockout');
    setWagonWheel(false);
    setCatchOutPopup(false);
    setModalOpen(true);
  };

  const openEdit = (t: Tournament) => {
    setEditingId(t.id);
    setName(t.name);
    setShortName(t.shortName);
    setPlace(t.place);
    setDescription(t.description);
    setDates(t.dates);
    setTotalTickets(t.totalTickets);
    setTournamentDays(t.tournamentDays);
    setBalanceTickets(t.balanceTickets);
    setStatus(t.status);
    setTime(t.time);
    setTournamentType(t.tournamentType);
    setWagonWheel(t.wagonWheel);
    setCatchOutPopup(t.catchOutPopup);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const payload = {
      name: name.trim(),
      shortName: shortName.trim() || name.trim(),
      place: place.trim() || 'Ground',
      description: description.trim(),
      dates: dates.trim() || '16 Dec 2026',
      totalTickets,
      tournamentDays,
      balanceTickets,
      status,
      time,
      tournamentType,
      wagonWheel,
      catchOutPopup,
    };
    if (editingId) {
      updateTournament(editingId, payload);
    } else {
      createTournament(payload);
    }
    setModalOpen(false);
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !bannerModalTournament) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateTournament(bannerModalTournament.id, {
        bannerUrl: String(reader.result),
      });
      setBannerModalTournament({
        ...bannerModalTournament,
        bannerUrl: String(reader.result),
      });
      showToast('Tournament banner updated');
    };
    reader.readAsDataURL(file);
  };

  const filtered = state.tournaments.filter((t) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      t.name.toLowerCase().includes(q) ||
      t.shortName.toLowerCase().includes(q) ||
      t.place.toLowerCase().includes(q)
    );
  });

  return (
    <div className="relative min-h-[calc(100vh-120px)]">
      {/* Search Bar matching Screenshot 4 */}
      <div className="bg-white border-b border-slate-200 px-5 py-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tournament by name,short name,place"
          className="w-full text-sm text-slate-700 placeholder:text-slate-400 border-b border-slate-300 focus:border-[#1a92f5] py-1.5 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white overflow-x-auto">
        <table className="w-full text-[13px] text-center border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-slate-700 font-semibold">
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Short Name</th>
              <th className="py-3.5 px-4">Place</th>
              <th className="py-3.5 px-4">Tournament Dates</th>
              <th className="py-3.5 px-3">Activate</th>
              <th className="py-3.5 px-3">Status</th>
              <th className="py-3.5 px-3">Banner</th>
              <th className="py-3.5 px-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((t, idx) => (
              <tr
                key={t.id}
                className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}
              >
                <td className="py-3.5 px-4 text-slate-700">{t.name}</td>
                <td className="py-3.5 px-4 text-slate-700">{t.shortName}</td>
                <td className="py-3.5 px-4 text-slate-700">{t.place}</td>
                <td className="py-3.5 px-4 text-slate-600">{t.dates}</td>
                <td className="py-3.5 px-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={t.active}
                    onClick={() => activateTournament(t.id)}
                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                      t.active ? 'bg-[#7dc1bd]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full shadow transition-transform ${
                        t.active
                          ? 'translate-x-5 bg-[#208e88]'
                          : 'translate-x-0 bg-white'
                      }`}
                    />
                  </button>
                </td>
                <td className="py-3.5 px-3">
                  <span
                    className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold text-white ${
                      t.status === 'live'
                        ? 'bg-emerald-600'
                        : t.status === 'upcoming'
                        ? 'bg-amber-500'
                        : 'bg-[#f41c13]'
                    }`}
                  >
                    {t.status === 'live'
                      ? 'Live'
                      : t.status === 'upcoming'
                      ? 'Upcoming'
                      : 'Expired'}
                  </span>
                </td>
                <td className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => setBannerModalTournament(t)}
                    title="Upload / View Banner"
                    className={`w-9 h-9 rounded-full inline-flex items-center justify-center text-white transition-colors cursor-pointer ${
                      t.bannerUrl
                        ? 'bg-[#16967c] hover:bg-[#117a65]'
                        : 'bg-[#454a4f] hover:bg-slate-700'
                    }`}
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </td>
                <td className="py-3.5 px-3">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    title="Edit Tournament"
                    className="w-9 h-9 rounded-full bg-[#1a92f5] hover:bg-[#0d82e3] inline-flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Floating + FAB */}
      <button
        type="button"
        onClick={openCreate}
        title="Create Tournament"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer z-30"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Create / Edit Tournament Modal matching Screenshot 5 */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-6 py-4 flex items-center justify-between">
              <div className="w-6" />
              <h2 className="text-xl font-semibold">
                {editingId ? 'Edit Tournament' : 'Create Tournament'}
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
                    placeholder="Short Name"
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Place"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <input
                  type="text"
                  placeholder="Select Multiple Tournament Dates (e.g. 16 Dec 2026, 17 Dec 2026)"
                  value={dates}
                  onChange={(e) => setDates(e.target.value)}
                  className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Total Tickets
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={totalTickets}
                    onChange={(e) => setTotalTickets(Number(e.target.value))}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm text-slate-800 focus:outline-none font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Tournament Days
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tournamentDays}
                    onChange={(e) => setTournamentDays(Number(e.target.value))}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm text-slate-800 focus:outline-none font-mono-num"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Balance Tickets
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={balanceTickets}
                    onChange={(e) => setBalanceTickets(Number(e.target.value))}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm text-slate-800 focus:outline-none font-mono-num"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as TournamentStatus)
                    }
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm text-slate-800 bg-white focus:outline-none"
                  >
                    <option value="live">live</option>
                    <option value="upcoming">upcoming</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Time
                  </label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value as TournamentTime)}
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm text-slate-800 bg-white focus:outline-none"
                  >
                    <option value="Day">Day</option>
                    <option value="Night">Night</option>
                    <option value="Day/Night">Day/Night</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-0.5">
                    Tournament Type
                  </label>
                  <select
                    value={tournamentType}
                    onChange={(e) =>
                      setTournamentType(e.target.value as TournamentType)
                    }
                    className="w-full border-b border-slate-400 focus:border-[#0d94f7] py-1.5 text-sm text-slate-800 bg-white focus:outline-none"
                  >
                    <option value="Knockout">Knockout</option>
                    <option value="League">League</option>
                    <option value="League + Knockout">League + Knockout</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-700">
                    Do you want WAGON WHEEL?
                  </span>
                  <button
                    type="button"
                    onClick={() => setWagonWheel((v) => !v)}
                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                      wagonWheel ? 'bg-[#7dc1bd]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full shadow transition-transform ${
                        wagonWheel
                          ? 'translate-x-5 bg-[#208e88]'
                          : 'translate-x-0 bg-white'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-700">
                    Do you want Catch Out Player Popup?
                  </span>
                  <button
                    type="button"
                    onClick={() => setCatchOutPopup((v) => !v)}
                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors cursor-pointer ${
                      catchOutPopup ? 'bg-[#7dc1bd]' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full shadow transition-transform ${
                        catchOutPopup
                          ? 'translate-x-5 bg-[#208e88]'
                          : 'translate-x-0 bg-white'
                      }`}
                    />
                  </button>
                </div>
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-xs font-semibold px-7 py-2.5 rounded shadow cursor-pointer"
                >
                  {editingId ? 'UPDATE' : 'CREATE'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Banner Modal */}
      {bannerModalTournament && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded shadow-2xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold text-sm truncate">
                Tournament Banner - {bannerModalTournament.shortName}
              </h3>
              <button
                type="button"
                onClick={() => setBannerModalTournament(null)}
                className="cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {bannerModalTournament.bannerUrl ? (
                <img
                  src={bannerModalTournament.bannerUrl}
                  alt="Tournament Banner"
                  className="w-full h-44 object-cover rounded border border-slate-200"
                />
              ) : (
                <div className="w-full h-44 bg-gradient-to-br from-[#122e8c] to-[#1a92f5] rounded flex flex-col items-center justify-center text-white p-4 text-center">
                  <div className="font-bold text-base">
                    {bannerModalTournament.name}
                  </div>
                  <div className="text-xs text-blue-100 mt-1">
                    {bannerModalTournament.place}
                  </div>
                </div>
              )}
              <label className="block">
                <span className="inline-flex items-center justify-center w-full gap-2 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-medium py-2.5 rounded cursor-pointer">
                  <Camera className="w-4 h-4" /> Upload Custom Banner Image
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerUpload}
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

export const TournamentGroupsView: React.FC = () => {
  const {
    state,
    activeTournament,
    createGroup,
    deleteGroup,
    toggleTeamInGroup,
  } = useAppStore();
  const [groupName, setGroupName] = useState('');

  const tGroups = state.groups.filter(
    (g) => g.tournamentId === activeTournament.id
  );
  const tTeams = state.teams.filter(
    (t) => t.tournamentId === activeTournament.id
  );

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    createGroup(activeTournament.id, groupName.trim());
    setGroupName('');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-5">
        <h2 className="text-base font-semibold text-slate-800 mb-3">
          Create Tournament Group ({activeTournament.shortName})
        </h2>
        <form onSubmit={handleAdd} className="flex flex-wrap gap-3">
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group Name (e.g. Pool A, Group C)"
            required
            className="flex-1 min-w-[220px] border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-semibold px-5 py-2 rounded cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Group
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {tGroups.map((g) => (
          <div
            key={g.id}
            className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden"
          >
            <div className="bg-[#213c99] text-white px-5 py-3 flex items-center justify-between">
              <div className="font-semibold flex items-center gap-2">
                <Users className="w-4 h-4" />
                {g.name} ({g.teamIds.length} Teams)
              </div>
              <button
                type="button"
                onClick={() => deleteGroup(g.id)}
                className="text-red-200 hover:text-white cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 grid grid-cols-2 gap-2 max-h-72 overflow-y-auto">
              {tTeams.map((tm) => {
                const selected = g.teamIds.includes(tm.id);
                return (
                  <button
                    key={tm.id}
                    type="button"
                    onClick={() => toggleTeamInGroup(g.id, tm.id)}
                    className={`flex items-center justify-between px-3 py-2 rounded border text-xs font-medium text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-blue-50 border-[#1a92f5] text-[#122e8c]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate">{tm.name}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TournamentTeamsView: React.FC = () => {
  const { state, activeTournament, setScoringRoute } = useAppStore();
  const tTeams = state.teams.filter(
    (t) => t.tournamentId === activeTournament.id
  );
  const tGroups = state.groups.filter(
    (g) => g.tournamentId === activeTournament.id
  );

  return (
    <div className="p-6 space-y-5">
      <div className="bg-white rounded shadow-sm border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Teams Enrolled in {activeTournament.shortName}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Total {tTeams.length} teams active across {tGroups.length} groups
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScoringRoute('team')}
          className="bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-xs font-semibold px-4 py-2 rounded cursor-pointer"
        >
          Manage Teams & Squads
        </button>
      </div>

      <div className="bg-white rounded shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr>
              <th className="px-5 py-3">#</th>
              <th className="px-5 py-3">Team Name</th>
              <th className="px-5 py-3">Short Name</th>
              <th className="px-5 py-3">Group</th>
              <th className="px-5 py-3">Squad Size</th>
              <th className="px-5 py-3">Place</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tTeams.map((tm, i) => {
              const grp = tGroups.find((g) => g.teamIds.includes(tm.id));
              const squadCount = state.players.filter(
                (p) => p.teamId === tm.id
              ).length;
              return (
                <tr key={tm.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-mono-num text-slate-500">
                    {i + 1}
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-800">
                    {tm.name}
                  </td>
                  <td className="px-5 py-3 font-mono-num">{tm.shortName}</td>
                  <td className="px-5 py-3 text-slate-600">
                    {grp ? grp.name : 'Unassigned'}
                  </td>
                  <td className="px-5 py-3 font-mono-num">
                    {squadCount} Players
                  </td>
                  <td className="px-5 py-3 text-slate-600">{tm.place}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
