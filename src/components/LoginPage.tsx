import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  Eye,
  EyeOff,
  Facebook,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  Twitter,
  UserPlus,
  X,
  CheckCircle2,
  Tv,
  Trophy,
  Palette,
  Phone,
} from 'lucide-react';
import { DbnLogo } from './DbnLogo';
import { useAppStore } from '../store/useAppStore';

type InfoModal = null | 'service' | 'pricing' | 'themes' | 'about' | 'contact' | 'forgot';

export const LoginPage: React.FC = () => {
  const { state, login, showToast } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoModal, setInfoModal] = useState<InfoModal>(null);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  const handleHeaderLoginClick = () => {
    if (!email.trim() || !password) {
      setInfoModal(null);
      emailInputRef.current?.focus();
      return;
    }
    const res = login(email, password);
    if (!res.ok && res.error) setError(res.error);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotSent(true);
    showToast(`Password reset instructions sent to ${forgotEmail}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#000b5a] text-white">
      {/* Top Navbar */}
      <header className="w-full bg-[#00094b] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between gap-8">
          <a
            href="#login"
            onClick={(e) => {
              e.preventDefault();
              setInfoModal(null);
            }}
            className="whitespace-nowrap shrink-0"
          >
            <DbnLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-[15px] font-medium text-slate-100">
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="hover:text-[#158cf3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('service')}
              className="inline-flex items-center gap-1 hover:text-[#158cf3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Service <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('pricing')}
              className="hover:text-[#158cf3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Pricing
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('themes')}
              className="hover:text-[#158cf3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Themes
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('about')}
              className="hover:text-[#158cf3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('contact')}
              className="hover:text-[#158cf3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Contact
            </button>
          </nav>

          <button
            type="button"
            onClick={handleHeaderLoginClick}
            className="inline-flex items-center gap-2 bg-[#158cf3] hover:bg-[#0d7ce0] text-white font-semibold px-6 py-2.5 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Login
          </button>
        </div>
      </header>

      {/* Main Centered Login Form */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-[440px]">
          <h1 className="text-center text-3xl sm:text-4xl font-bold tracking-tight mb-9 text-balance">
            <span className="text-white">Login </span>
            <span className="text-[#158cf3]">Access Your Dashboard</span>
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative flex items-center bg-[#f1f5ff] rounded-md border border-slate-200 focus-within:ring-2 focus-within:ring-[#158cf3]">
              <span className="pl-3.5 pr-2 text-slate-600">
                <Mail className="w-4 h-4" />
              </span>
              <input
                ref={emailInputRef}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                autoComplete="off"
                required
                className="w-full py-3 pr-3.5 bg-transparent text-slate-800 placeholder:text-slate-500 text-[15px] focus:outline-none"
              />
            </div>

            <div className="relative flex items-center bg-[#f1f5ff] rounded-md border border-slate-200 focus-within:ring-2 focus-within:ring-[#158cf3]">
              <span className="pl-3.5 pr-2 text-slate-600">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="new-password"
                required
                className="w-full py-3 pr-10 bg-transparent text-slate-800 placeholder:text-slate-500 text-[15px] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="pr-3.5 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {showPassword ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-400/50 text-red-200 text-xs px-3.5 py-2.5 rounded">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#158cf3] hover:bg-[#0e7ce0] text-white font-semibold py-3 rounded-md transition-colors cursor-pointer"
            >
              Login
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setForgotSent(false);
                  setInfoModal('forgot');
                }}
                className="text-[#158cf3] hover:underline text-sm font-medium cursor-pointer"
              >
                Forgot Password
              </button>
            </div>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-[#010b63] via-[#041487] to-[#020e70] border-t border-white/10 py-14 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-4">
            <DbnLogo />
            <p className="text-sm text-slate-200 leading-relaxed max-w-xs">
              we are committed to enhancing your experience with our advanced
              technology for sports, events, and meetings.
            </p>
            <div className="pt-2">
              <div className="flex items-center gap-3 text-sm font-semibold text-white mb-3">
                <span className="w-6 h-[2px] bg-[#158cf3]" />
                <span>Follow Us On</span>
              </div>
              <div className="flex items-center gap-2.5">
                {[
                  { icon: Facebook, label: 'Facebook' },
                  { icon: Twitter, label: 'Twitter' },
                  { icon: Linkedin, label: 'LinkedIn' },
                  { icon: Instagram, label: 'Instagram' },
                ].map(({ icon: Icon, label }) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={label}
                    onClick={() => showToast(`Opening Star Event Live ${label}`)}
                    className="w-9 h-9 rounded-full bg-[#158cf3] hover:bg-[#0e7ce0] flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('about')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('contact')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleHeaderLoginClick}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Login
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('service')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Services
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('service')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Live Streaming
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('service')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Live Streaming Application
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('pricing')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Pricing
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setInfoModal('themes')}
                  className="hover:text-[#158cf3] cursor-pointer"
                >
                  » Themes
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>

      {/* Public Info / Forgot Password Modals */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white text-slate-800 rounded-md shadow-2xl w-full max-w-xl overflow-hidden">
            <div className="bg-[#0d94f7] text-white px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold capitalize">
                {infoModal === 'forgot'
                  ? 'Reset Password'
                  : infoModal === 'service'
                  ? 'Star Event Live Broadcast Services'
                  : infoModal === 'pricing'
                  ? 'Subscription Plans & Pricing'
                  : infoModal === 'themes'
                  ? 'Broadcast Overlay Themes'
                  : infoModal === 'about'
                  ? 'About Star Event Live'
                  : 'Contact Support'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="text-white/90 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {infoModal === 'forgot' && (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  {forgotSent ? (
                    <div className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Reset link sent</p>
                        <p className="mt-1">
                          Password reset instructions have been sent to{' '}
                          <span className="font-semibold">{forgotEmail}</span>.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-slate-600">
                        Enter your registered account email to receive password
                        reset instructions.
                      </p>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        required
                        className="w-full border-b-2 border-slate-300 focus:border-[#0d94f7] py-2 text-sm focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="bg-[#0d94f7] hover:bg-[#0b80d8] text-white px-5 py-2 rounded text-sm font-medium cursor-pointer"
                      >
                        Send Reset Link
                      </button>
                    </>
                  )}
                </form>
              )}

              {infoModal === 'service' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 border border-slate-200 rounded">
                    <Tv className="w-5 h-5 text-[#0d94f7] mb-2" />
                    <h4 className="font-semibold mb-1">vMix & OBS Live Overlays</h4>
                    <p className="text-slate-600">
                      Browser-source real-time scorebugs, batting cards, wagon
                      wheels, and catch-out popups synced instantly.
                    </p>
                  </div>
                  <div className="p-4 border border-slate-200 rounded">
                    <Trophy className="w-5 h-5 text-[#0d94f7] mb-2" />
                    <h4 className="font-semibold mb-1">Tournament & Scoring Engine</h4>
                    <p className="text-slate-600">
                      Ball-by-ball scoring, automated points tables, NRR
                      predictor, and player leaderboards.
                    </p>
                  </div>
                </div>
              )}

              {infoModal === 'pricing' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  {[
                    { name: 'Monthly', price: '₹2,499', desc: '10 Tournament Days' },
                    { name: 'Quarterly', price: '₹5,999', desc: '35 Tournament Days' },
                    { name: 'Yearly', price: '₹14,999', desc: 'Unlimited Seasons' },
                  ].map((plan) => (
                    <div
                      key={plan.name}
                      className="border border-slate-200 rounded p-4 text-center"
                    >
                      <div className="font-bold text-slate-900">{plan.name}</div>
                      <div className="text-xl font-bold text-[#0d94f7] my-2 font-mono-num">
                        {plan.price}
                      </div>
                      <div className="text-xs text-slate-500">{plan.desc}</div>
                    </div>
                  ))}
                </div>
              )}

              {infoModal === 'themes' && (
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {state.themes.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-3 p-2.5 border border-slate-200 rounded"
                    >
                      <Palette className="w-4 h-4 shrink-0" style={{ color: t.secondaryColor }} />
                      <div>
                        <div className="font-semibold text-xs">{t.id.toUpperCase()}</div>
                        <div className="text-xs text-slate-500">{t.name}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {infoModal === 'about' && (
                <p className="text-sm text-slate-600 leading-relaxed">
                  Star Event Live builds broadcast-grade cricket scoring consoles,
                  tournament management tools, and instant vMix/OBS browser
                  overlays trusted by local and regional tennis-ball & leather-ball
                  cricket broadcasters across India.
                </p>
              )}

              {infoModal === 'contact' && (
                <div className="space-y-3 text-sm text-slate-700">
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 text-[#0d94f7]" />
                    <span>{state.user.email}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="w-4 h-4 text-[#0d94f7]" />
                    <span>+91 98901 75727</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
