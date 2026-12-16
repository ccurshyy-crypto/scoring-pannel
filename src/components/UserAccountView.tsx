import React, { useState } from 'react';
import {
  ChevronRight,
  Copy,
  CreditCard,
  Plus,
  Trash2,
  CheckCircle2,
  UserCheck,
  UserX,
  Menu,
  X,
} from 'lucide-react';
import { DbnLogo, RedWarningBanner } from './DbnLogo';
import { useAppStore } from '../store/useAppStore';
import { AccountRoute } from '../types';

export const UserDetailsCard: React.FC<{
  showCounts?: boolean;
  onOpenOverlay?: () => void;
}> = ({ showCounts = false, onOpenOverlay }) => {
  const { state, showToast } = useAppStore();
  const { user, tournaments, matches, teams } = state;

  const copyVmix = () => {
    navigator.clipboard?.writeText(user.vmixLink).catch(() => {});
    showToast('vMix Overlay link copied to clipboard!');
  };

  return (
    <div className="bg-white rounded shadow-[0_2px_10px_rgba(0,0,0,0.08)] border border-slate-200 px-8 py-6">
      <h2 className="text-center text-2xl font-semibold text-slate-800 mb-6">
        User Details
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-5 gap-x-6 text-sm">
        <div>
          <div className="font-semibold text-slate-800 mb-1">User Name</div>
          <div className="text-slate-600">{user.name}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-800 mb-1">User Email</div>
          <div className="text-slate-600 break-all">{user.email}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-800 mb-1">User Mobile No.</div>
          <div className="text-slate-600 font-mono-num">{user.mobile}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-800 mb-1">User Theme</div>
          <div className="text-slate-600">{user.theme}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-800 mb-1">
            Subscription Start Date
          </div>
          <div className="text-slate-600">{user.subscriptionStart}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-800 mb-1">
            Subscription End Date
          </div>
          <div className="text-slate-600">{user.subscriptionEnd}</div>
        </div>

        {showCounts && (
          <>
            <div>
              <div className="font-semibold text-slate-800 mb-1">
                Total Tournaments
              </div>
              <div className="text-slate-600 font-mono-num">
                {tournaments.length}
              </div>
            </div>
            <div>
              <div className="font-semibold text-slate-800 mb-1">
                Total Matches
              </div>
              <div className="text-slate-600 font-mono-num">{matches.length}</div>
            </div>
            <div>
              <div className="font-semibold text-slate-800 mb-1">
                Total Teams
              </div>
              <div className="text-slate-600 font-mono-num">{teams.length}</div>
            </div>
          </>
        )}

        <div>
          <div className="font-semibold text-slate-800 mb-1">Plan Name</div>
          <div className="text-slate-600">{user.planName}</div>
        </div>
        <div>
          <div className="font-semibold text-slate-800 mb-1">
            Balance Tournaments
          </div>
          <div className="text-slate-600 font-mono-num">
            {user.balanceTournaments}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5 text-sm">
        <span className="font-semibold text-slate-800">Vmix Link :</span>
        <button
          type="button"
          onClick={copyVmix}
          title="Copy vMix Link"
          className="p-1.5 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            copyVmix();
            if (onOpenOverlay) onOpenOverlay();
          }}
          className="bg-[#f41c13] hover:bg-[#d8160e] text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors cursor-pointer"
        >
          Overlay Link
        </button>
      </div>
    </div>
  );
};

export const UserAccountView: React.FC = () => {
  const {
    state,
    setAccountRoute,
    setAppMode,
    setScoringRoute,
    logout,
    updatePassword,
    addSubUser,
    toggleSubUser,
    deleteSubUser,
    purchasePlanOrTickets,
    showToast,
  } = useAppStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Change password state
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // Sub-user form
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subMobile, setSubMobile] = useState('');
  const [subRole, setSubRole] = useState<'Scorer' | 'Operator' | 'Viewer'>('Scorer');

  // Online payment form
  const [payTickets, setPayTickets] = useState(5);
  const [payMethod, setPayMethod] = useState('UPI / QR');

  const navItems: { id: AccountRoute; label: string }[] = [
    { id: 'dashboard', label: 'DASHBOARD' },
    { id: 'online_payment', label: 'ONLINE PAYMENT' },
    { id: 'user_plans', label: 'USER PLANS' },
    { id: 'tickets_usage', label: 'TICKETS USAGE' },
    { id: 'sub_users', label: 'SUB USERS' },
    { id: 'change_password', label: 'CHANGE PASSWORD' },
  ];

  const routeTitles: Record<AccountRoute, string> = {
    dashboard: 'Home',
    online_payment: 'Online Payment',
    user_plans: 'User Plans',
    tickets_usage: 'Tickets Usage',
    sub_users: 'Sub Users',
    change_password: 'Change Password',
  };

  const goToScoringPanel = () => {
    setAppMode('scoring');
    setScoringRoute('home');
  };

  const openOverlayInScoring = () => {
    setAppMode('scoring');
    setScoringRoute('overlay');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setPassMsg({ ok: false, text: 'New passwords do not match.' });
      return;
    }
    const res = updatePassword(currPass, newPass);
    if (res.ok) {
      setPassMsg({ ok: true, text: 'Password changed successfully.' });
      setCurrPass('');
      setNewPass('');
      setConfirmPass('');
    } else {
      setPassMsg({ ok: false, text: res.error || 'Error updating password.' });
    }
  };

  const handleAddSubUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName.trim() || !subEmail.trim()) return;
    addSubUser({
      name: subName.trim(),
      email: subEmail.trim(),
      mobile: subMobile.trim() || '9800000000',
      role: subRole,
      active: true,
    });
    setSubName('');
    setSubEmail('');
    setSubMobile('');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[210px]">
      <div className="bg-[#122e8c] text-white px-4 py-4 flex flex-col items-center text-center">
        <DbnLogo size="sm" />
        <div className="text-[13px] font-medium mt-2 text-slate-100 truncate max-w-full">
          {state.user.name}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = state.accountRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAccountRoute(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3.5 text-[12px] font-medium tracking-wide border-b border-slate-100 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#edf4ff] text-[#122e8c] font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          );
        })}

        <div className="p-3 space-y-3 mt-1">
          <button
            type="button"
            onClick={goToScoringPanel}
            className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-[12px] font-semibold py-3 rounded shadow-sm transition-colors cursor-pointer"
          >
            SCORING PANEL
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-[12px] font-semibold py-3 rounded shadow-sm transition-colors cursor-pointer"
          >
            LOGOUT
          </button>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f6f9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="relative z-10">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Blue Breadcrumb Header */}
        <header className="h-[52px] bg-[#213c99] text-white px-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-sm font-medium">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden mr-1 p-1 hover:bg-white/10 rounded cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <ChevronRight className="w-4 h-4 text-slate-300" />
            <span>{routeTitles[state.accountRoute]}</span>
          </div>
          <div className="text-xs text-slate-200 hidden sm:block">
            {state.user.email}
          </div>
        </header>

        <RedWarningBanner />

        <main className="flex-1 p-5 sm:p-6 overflow-y-auto">
          {state.accountRoute === 'dashboard' && (
            <div>
              <UserDetailsCard onOpenOverlay={openOverlayInScoring} />
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={goToScoringPanel}
                  className="bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-xs font-semibold px-6 py-2.5 rounded shadow transition-colors cursor-pointer"
                >
                  SCORING PANEL
                </button>
              </div>
            </div>
          )}

          {state.accountRoute === 'online_payment' && (
            <div className="space-y-6 max-w-5xl">
              <div className="bg-white rounded shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#1a92f5]" />
                  Buy Tournament Tickets / Top-up
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Number of Tournament Tickets
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={payTickets}
                      onChange={(e) => setPayTickets(Math.max(1, Number(e.target.value)))}
                      className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={payMethod}
                      onChange={(e) => setPayMethod(e.target.value)}
                      className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm bg-white focus:outline-none"
                    >
                      <option>UPI / QR</option>
                      <option>Razorpay Card</option>
                      <option>NetBanking</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      purchasePlanOrTickets(
                        `Tournament Ticket Top-up (${payTickets} Tickets)`,
                        payTickets * 200,
                        payTickets,
                        payMethod
                      )
                    }
                    className="bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-semibold py-2.5 px-5 rounded cursor-pointer"
                  >
                    Pay ₹{(payTickets * 200).toLocaleString()}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 font-semibold text-slate-800">
                  Payment History
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Transaction ID</th>
                        <th className="px-6 py-3">Description</th>
                        <th className="px-6 py-3">Method</th>
                        <th className="px-6 py-3 text-right">Amount</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {state.payments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="px-6 py-3">{p.date}</td>
                          <td className="px-6 py-3 font-mono-num text-xs text-slate-500">
                            {p.transactionId}
                          </td>
                          <td className="px-6 py-3 font-medium">{p.planName}</td>
                          <td className="px-6 py-3 text-slate-600">{p.method}</td>
                          <td className="px-6 py-3 text-right font-mono-num font-semibold">
                            ₹{p.amount.toLocaleString()}
                          </td>
                          <td className="px-6 py-3">
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {p.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {state.accountRoute === 'user_plans' && (
            <div className="max-w-5xl space-y-6">
              <div className="bg-white rounded shadow-sm border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase text-slate-500 font-semibold">
                    Current Active Subscription
                  </div>
                  <div className="text-2xl font-bold text-slate-800 mt-1">
                    {state.user.planName} Plan
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    Valid from {state.user.subscriptionStart} to{' '}
                    {state.user.subscriptionEnd}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Balance Tournaments</div>
                  <div className="text-3xl font-bold text-[#1a92f5] font-mono-num">
                    {state.user.balanceTournaments}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    name: 'Monthly Plan',
                    price: 2499,
                    tickets: 10,
                    features: [
                      '10 Tournament Tickets',
                      'All 8 Broadcast Themes',
                      'vMix & OBS Browser Overlay',
                    ],
                  },
                  {
                    name: 'Quarterly Plan',
                    price: 5999,
                    tickets: 35,
                    features: [
                      '35 Tournament Tickets',
                      'Wagon Wheel & Catch Popup',
                      'Priority Support & 3 Sub Users',
                    ],
                  },
                  {
                    name: 'Yearly Plan',
                    price: 14999,
                    tickets: 120,
                    features: [
                      '120 Tournament Tickets',
                      'Custom Sponsor Graphics',
                      'Unlimited Sub Users',
                    ],
                  },
                ].map((plan) => (
                  <div
                    key={plan.name}
                    className="bg-white rounded shadow-sm border border-slate-200 p-6 flex flex-col justify-between"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {plan.name}
                      </h3>
                      <div className="text-3xl font-bold text-[#122e8c] my-3 font-mono-num">
                        ₹{plan.price.toLocaleString()}
                      </div>
                      <ul className="space-y-2 text-sm text-slate-600 mb-6">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        purchasePlanOrTickets(
                          plan.name,
                          plan.price,
                          plan.tickets,
                          'UPI / Instant'
                        )
                      }
                      className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-semibold py-2.5 rounded cursor-pointer"
                    >
                      Activate / Top-up
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {state.accountRoute === 'tickets_usage' && (
            <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden max-w-5xl">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">
                  Tournament Tickets Usage Ledger
                </h2>
                <span className="text-sm text-slate-600">
                  Balance:{' '}
                  <strong className="font-mono-num text-[#122e8c]">
                    {state.user.balanceTournaments}
                  </strong>
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3">Tournament</th>
                      <th className="px-6 py-3 text-right">Days</th>
                      <th className="px-6 py-3 text-right">Tickets Used</th>
                      <th className="px-6 py-3 text-right">Remaining</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.ticketUsage.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3">{row.date}</td>
                        <td className="px-6 py-3 font-medium">
                          {row.tournamentName}
                        </td>
                        <td className="px-6 py-3 text-right font-mono-num">
                          {row.days}
                        </td>
                        <td className="px-6 py-3 text-right font-mono-num text-red-600 font-semibold">
                          -{row.ticketsUsed}
                        </td>
                        <td className="px-6 py-3 text-right font-mono-num">
                          {row.remainingBalance}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {state.accountRoute === 'sub_users' && (
            <div className="max-w-5xl space-y-6">
              <form
                onSubmit={handleAddSubUser}
                className="bg-white rounded shadow-sm border border-slate-200 p-6"
              >
                <h2 className="font-semibold text-slate-800 mb-4">
                  Add Sub User (Scorer / Overlay Operator)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    required
                    className="border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                    required
                    className="border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Mobile No."
                    value={subMobile}
                    onChange={(e) => setSubMobile(e.target.value)}
                    className="border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
                  />
                  <select
                    value={subRole}
                    onChange={(e) =>
                      setSubRole(e.target.value as 'Scorer' | 'Operator' | 'Viewer')
                    }
                    className="border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm bg-white focus:outline-none"
                  >
                    <option value="Scorer">Scorer</option>
                    <option value="Operator">Overlay Operator</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-semibold py-2.5 px-4 rounded cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add User
                  </button>
                </div>
              </form>

              <div className="bg-white rounded shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Email</th>
                      <th className="px-6 py-3">Mobile</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {state.subUsers.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-6 py-3 font-medium">{s.name}</td>
                        <td className="px-6 py-3 text-slate-600">{s.email}</td>
                        <td className="px-6 py-3 font-mono-num">{s.mobile}</td>
                        <td className="px-6 py-3">{s.role}</td>
                        <td className="px-6 py-3">
                          <span
                            className={`text-xs font-semibold ${
                              s.active ? 'text-emerald-600' : 'text-red-500'
                            }`}
                          >
                            {s.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => {
                              toggleSubUser(s.id);
                              showToast(
                                `${s.name} ${s.active ? 'disabled' : 'enabled'}`
                              );
                            }}
                            title={s.active ? 'Disable' : 'Enable'}
                            className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                          >
                            {s.active ? (
                              <UserX className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSubUser(s.id)}
                            title="Delete"
                            className="p-1.5 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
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
          )}

          {state.accountRoute === 'change_password' && (
            <div className="bg-white rounded shadow-sm border border-slate-200 p-6 max-w-md">
              <h2 className="text-lg font-semibold text-slate-800 mb-5">
                Change Account Password
              </h2>
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currPass}
                    onChange={(e) => setCurrPass(e.target.value)}
                    required
                    className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    required
                    className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    required
                    className="w-full border-b-2 border-slate-300 focus:border-[#1a92f5] py-2 text-sm focus:outline-none"
                  />
                </div>

                {passMsg && (
                  <div
                    className={`text-xs px-3 py-2 rounded ${
                      passMsg.ok
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {passMsg.text}
                  </div>
                )}

                <button
                  type="submit"
                  className="bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-sm font-semibold px-6 py-2.5 rounded cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
