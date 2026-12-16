import React from 'react';
import { AppProvider, useAppStore } from './store/useAppStore';
import { LoginPage } from './components/LoginPage';
import { UserAccountView } from './components/UserAccountView';
import { ScoringPanelLayout } from './components/ScoringPanelLayout';
import { BroadcastOverlayCanvas } from './components/OverlayView';

const AppRouter: React.FC = () => {
  const { state, toast } = useAppStore();

  const isOverlayMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('overlay') === '1';

  if (isOverlayMode) {
    return <BroadcastOverlayCanvas standalone />;
  }

  return (
    <>
      {!state.isAuthenticated || state.appMode === 'login' ? (
        <LoginPage />
      ) : state.appMode === 'account' ? (
        <UserAccountView />
      ) : (
        <ScoringPanelLayout />
      )}

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded shadow-xl border border-white/15">
          {toast}
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
