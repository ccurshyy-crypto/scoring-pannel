import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { DbnLogo, RedWarningBanner } from './DbnLogo';
import { UserDetailsCard } from './UserAccountView';
import {
  TournamentGroupsView,
  TournamentTeamsView,
  TournamentView,
} from './TournamentView';
import { TeamView } from './TeamView';
import { MatchView } from './MatchView';
import { LiveScoringConsole } from './LiveScoringConsole';
import { OverlayView } from './OverlayView';
import {
  PlayerPositionView,
  PointTableView,
  RunratePredictorView,
  SettingsView,
  StatisticsView,
  ThemeSetupView,
} from './AnalyticsViews';
import { useAppStore } from '../store/useAppStore';
import { ScoringRoute } from '../types';

export const ScoringPanelLayout: React.FC = () => {
  const {
    state,
    activeTournament,
    setScoringRoute,
    setAppMode,
    setAccountRoute,
    logout,
  } = useAppStore();

  const [tournamentOpen, setTournamentOpen] = useState(
    state.scoringRoute === 'tournament' ||
      state.scoringRoute === 'tournament_groups' ||
      state.scoringRoute === 'tournament_teams'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const go = (route: ScoringRoute) => {
    setScoringRoute(route);
    setMobileMenuOpen(false);
  };

  const navLinks: { id: ScoringRoute; label: string }[] = [
    { id: 'team', label: 'TEAM' },
    { id: 'match', label: 'MATCH' },
    { id: 'overlay', label: 'OVERLAY' },
    { id: 'edit_point_table', label: 'EDIT POINT TABLE' },
    { id: 'runrate_predictor', label: 'RUNRATE PREDICTOR' },
    { id: 'player_position', label: 'PLAYER POSITION' },
    { id: 'theme_setup', label: 'THEME SETUP' },
    { id: 'statistics', label: 'STATISTICS' },
    { id: 'setting', label: 'SETTING' },
  ];

  const isTournamentRoute =
    state.scoringRoute === 'tournament' ||
    state.scoringRoute === 'tournament_groups' ||
    state.scoringRoute === 'tournament_teams';

  const renderBreadcrumb = () => {
    switch (state.scoringRoute) {
      case 'home':
        return <span>Home</span>;
      case 'tournament':
        return <span>Tournament</span>;
      case 'tournament_groups':
        return (
          <>
            <span>{activeTournament.shortName}</span>
            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Tournament Groups</span>
          </>
        );
      case 'tournament_teams':
        return (
          <>
            <span>{activeTournament.shortName}</span>
            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Tournament Teams</span>
          </>
        );
      case 'team':
        return (
          <>
            <span className="truncate max-w-[260px]">
              {activeTournament.shortName}
            </span>
            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Teams</span>
          </>
        );
      case 'match':
        return (
          <>
            <span className="truncate max-w-[260px]">
              {activeTournament.shortName}
            </span>
            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Matches</span>
          </>
        );
      case 'live_scoring':
        return (
          <>
            <span className="truncate max-w-[240px]">
              {activeTournament.shortName}
            </span>
            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            <span>Live Scoring Console</span>
          </>
        );
      case 'overlay':
        return <span>Overlay</span>;
      case 'edit_point_table':
        return <span>Edit Point Table</span>;
      case 'runrate_predictor':
        return <span>Runrate Predictor</span>;
      case 'player_position':
        return <span>Player Position</span>;
      case 'theme_setup':
        return <span>Theme Setup</span>;
      case 'statistics':
        return <span>Statistics</span>;
      case 'setting':
        return <span>Setting</span>;
    }
  };

  const rightHeaderLabel =
    state.scoringRoute === 'tournament'
      ? 'Tournaments List'
      : state.scoringRoute === 'match'
      ? 'Match List'
      : '';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-[210px]">
      <div className="bg-[#122e8c] text-white px-4 py-4 flex flex-col items-center text-center">
        <DbnLogo size="sm" />
        <div className="text-[13px] font-medium mt-2 text-slate-100 truncate max-w-full">
          {state.user.name}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto">
        <button
          type="button"
          onClick={() => go('home')}
          className={`w-full text-left px-4 py-3 text-[12px] font-medium tracking-wide border-b border-slate-100 transition-colors cursor-pointer ${
            state.scoringRoute === 'home'
              ? 'bg-[#edf4ff] text-[#122e8c] font-semibold'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          HOME
        </button>

        {/* Expandable TOURNAMENT Accordion */}
        <div className="border-b border-slate-100">
          <button
            type="button"
            onClick={() => {
              setTournamentOpen((v) => !v);
              if (!isTournamentRoute) go('tournament');
            }}
            className={`w-full flex items-center justify-between px-4 py-3 text-[12px] font-medium tracking-wide transition-colors cursor-pointer ${
              isTournamentRoute
                ? 'bg-[#edf4ff] text-[#122e8c] font-semibold'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>TOURNAMENT</span>
            {tournamentOpen ? (
              <ChevronDown className="w-4 h-4 text-slate-500" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-slate-500" />
            )}
          </button>

          {tournamentOpen && (
            <div className="bg-slate-50/70">
              <button
                type="button"
                onClick={() => go('tournament')}
                className={`w-full text-left pl-4 pr-3 py-2.5 text-[11px] font-medium border-t border-slate-100 cursor-pointer ${
                  state.scoringRoute === 'tournament'
                    ? 'bg-[#e8f0fe] text-[#122e8c] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                TOURNAMENT
              </button>
              <button
                type="button"
                onClick={() => go('tournament_groups')}
                className={`w-full text-left pl-4 pr-3 py-2.5 text-[11px] font-medium border-t border-slate-100 cursor-pointer ${
                  state.scoringRoute === 'tournament_groups'
                    ? 'bg-[#e8f0fe] text-[#122e8c] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                TOURNAMENT GROUPS
              </button>
              <button
                type="button"
                onClick={() => go('tournament_teams')}
                className={`w-full text-left pl-4 pr-3 py-2.5 text-[11px] font-medium border-t border-slate-100 cursor-pointer ${
                  state.scoringRoute === 'tournament_teams'
                    ? 'bg-[#e8f0fe] text-[#122e8c] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                TOURNAMENT TEAMS
              </button>
            </div>
          )}
        </div>

        {navLinks.map((item) => {
          const active =
            state.scoringRoute === item.id ||
            (item.id === 'match' && state.scoringRoute === 'live_scoring');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`w-full text-left px-4 py-3 text-[12px] font-medium tracking-wide border-b border-slate-100 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#edf4ff] text-[#122e8c] font-semibold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          );
        })}

        <div className="p-3 space-y-2.5 mt-1">
          <button
            type="button"
            onClick={() => {
              setAppMode('account');
              setAccountRoute('dashboard');
            }}
            className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-[12px] font-semibold py-2.5 rounded shadow-sm transition-colors cursor-pointer"
          >
            USER ACCOUNT
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full bg-[#1a92f5] hover:bg-[#0d82e3] text-white text-[12px] font-semibold py-2.5 rounded shadow-sm transition-colors cursor-pointer"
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="relative z-10">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Blue Breadcrumb Header */}
        <header className="h-[52px] bg-[#213c99] text-white px-5 flex items-center justify-between shrink-0 gap-4">
          <div className="flex items-center gap-2 text-sm font-medium min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden mr-1 p-1 hover:bg-white/10 rounded cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
            <div className="flex items-center gap-2 min-w-0 truncate">
              {renderBreadcrumb()}
            </div>
          </div>

          {rightHeaderLabel && (
            <div className="text-sm font-medium text-slate-100 whitespace-nowrap shrink-0">
              {rightHeaderLabel}
            </div>
          )}
        </header>

        {state.scoringRoute === 'home' && <RedWarningBanner />}

        <main className="flex-1 overflow-y-auto">
          {state.scoringRoute === 'home' && (
            <div className="p-5 sm:p-6">
              <UserDetailsCard
                showCounts
                onOpenOverlay={() => go('overlay')}
              />
            </div>
          )}
          {state.scoringRoute === 'tournament' && <TournamentView />}
          {state.scoringRoute === 'tournament_groups' && (
            <TournamentGroupsView />
          )}
          {state.scoringRoute === 'tournament_teams' && (
            <TournamentTeamsView />
          )}
          {state.scoringRoute === 'team' && <TeamView />}
          {state.scoringRoute === 'match' && <MatchView />}
          {state.scoringRoute === 'live_scoring' && <LiveScoringConsole />}
          {state.scoringRoute === 'overlay' && <OverlayView />}
          {state.scoringRoute === 'edit_point_table' && <PointTableView />}
          {state.scoringRoute === 'runrate_predictor' && (
            <RunratePredictorView />
          )}
          {state.scoringRoute === 'player_position' && <PlayerPositionView />}
          {state.scoringRoute === 'theme_setup' && <ThemeSetupView />}
          {state.scoringRoute === 'statistics' && <StatisticsView />}
          {state.scoringRoute === 'setting' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};
