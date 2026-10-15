import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  KeyRound,
  AlertCircle,
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useApp();

  const [usernameInput, setUsernameInput] = useState('admin@nibbank.com.et');
  const [passwordInput, setPasswordInput] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick Demo Accounts
  const demoAccounts = [
    {
      label: 'System Admin',
      role: 'System Administrator',
      empNo: 'NIB00100',
      email: 'admin@nibbank.com.et',
      desc: 'Full administrative access & system settings',
      badgeColor: 'bg-[#FDB913] text-[#2D1607] border-amber-400 font-extrabold',
    },
    {
      label: 'CEO / Chief Executive',
      role: 'CEO',
      empNo: 'NIB00101',
      email: 'abebe.bikila@nibbank.com.et',
      desc: 'Executive KPIs, bank-wide reports & audits',
      badgeColor: 'bg-[#8A4D1F] text-white border-amber-900 font-extrabold',
    },
    {
      label: 'Branch Manager',
      role: 'Branch Manager',
      empNo: 'NIB00201',
      email: 'alemu.tesfaye@nibbank.com.et',
      desc: 'Bole Branch tasks, staff & compliance',
      badgeColor: 'bg-amber-100 text-amber-950 border-amber-300 font-extrabold',
    },
    {
      label: 'Branch Officer',
      role: 'Employee',
      empNo: 'NIB00203',
      email: 'hana.girma@nibbank.com.et',
      desc: 'Daily task execution & manager replies',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300 font-extrabold',
    },
  ];

  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [resetEmailInput, setResetEmailInput] = useState('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    setTimeout(() => {
      const res = login(usernameInput, passwordInput);
      setIsSubmitting(false);
      if (!res.success && res.error) {
        setErrorMessage(res.error);
      }
    }, 300);
  };

  const handleDemoFillAndLogin = (email: string) => {
    setUsernameInput(email);
    setPasswordInput('password123');
    setErrorMessage(null);
    login(email, 'password123');
  };

  const handleForgotPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setResetSuccessMsg(true);
    setTimeout(() => {
      setShowForgotPasswordModal(false);
      setResetSuccessMsg(false);
      setResetEmailInput('');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 flex flex-col justify-between selection:bg-[#FDB913] selection:text-[#1C1917] relative overflow-hidden font-sans">
      {/* Background Soft NIB Brand Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[400px] bg-gradient-to-b from-[#8A4D1F]/10 via-[#FDB913]/10 to-transparent blur-3xl pointer-events-none rounded-full" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#8A4D1F]/5 blur-3xl pointer-events-none rounded-full" />

      {/* Main Login Body - Centered Layout */}
      <main className="relative z-10 flex-1 max-w-xl mx-auto w-full px-4 py-8 sm:py-12 flex flex-col items-center justify-center gap-6">
        {/* Main Login Form Card */}
        <div className="w-full bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex flex-col items-center justify-center pt-2 pb-4 border-b border-slate-100 gap-3 text-center">
            {/* NIB Circular Logo */}
            <div className="relative">
              <svg viewBox="0 0 100 100" className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md">
                <circle cx="50" cy="50" r="48" fill="white" stroke="#F1F5F9" strokeWidth="2" />
                <g clipPath="url(#nib-circle-clip)">
                  <clipPath id="nib-circle-clip">
                    <circle cx="50" cy="50" r="45" />
                  </clipPath>
                  {/* Top Brown Region */}
                  <rect x="0" y="0" width="100" height="100" fill="#5C2607" />
                  {/* Bottom Gold/Yellow Region */}
                  <path d="M -5 65 L 42 22 L 72 62 L 105 28 L 105 105 L -5 105 Z" fill="#FDB913" />
                  {/* Thick White Separator Wave */}
                  <path
                    d="M -5 65 L 42 22 L 72 62 L 105 28"
                    fill="none"
                    stroke="white"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
            </div>

            {/* NIB TO-DO Title */}
            <h2 className="text-2xl sm:text-3xl font-black text-[#41210B] tracking-tight uppercase">
              NIB TO-DO
            </h2>
          </div>

          {/* Error Message Display */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-800 p-3.5 rounded-xl text-xs flex items-start gap-2.5 animate-in fade-in duration-200 shadow-xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="font-bold block text-red-900">Authentication Error</strong>
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 block">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4 text-[#8A4D1F]" />
                </div>
                <input
                  type="email"
                  required
                  value={usernameInput}
                  onChange={e => setUsernameInput(e.target.value)}
                  placeholder="Enter Email"
                  className="w-full bg-slate-50 border border-slate-300 focus:border-[#8A4D1F] focus:ring-2 focus:ring-[#FDB913]/40 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition-all shadow-2xs font-medium"
                />
              </div>
            </div>

            {/* Password Field Header with Forgot Password Link */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 block">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmailInput(usernameInput);
                    setShowForgotPasswordModal(true);
                  }}
                  className="text-xs font-bold text-[#8A4D1F] hover:text-[#723E18] transition-colors underline underline-offset-2 cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <KeyRound className="w-4 h-4 text-[#8A4D1F]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-300 focus:border-[#8A4D1F] focus:ring-2 focus:ring-[#FDB913]/40 rounded-xl pl-10 pr-10 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition-all shadow-2xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700 transition-colors"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 font-medium">
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 rounded bg-slate-100 border-slate-300 text-[#8A4D1F] focus:ring-[#FDB913] cursor-pointer"
                />
                <span>Remember my session</span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#8A4D1F] hover:bg-[#723E18] text-white font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer border border-amber-900/50 hover:shadow-lg active:scale-[0.99]"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying Staff Credentials...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4 text-[#FDB913]" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#8A4D1F] border-b border-slate-100 pb-3">
              <KeyRound className="w-5 h-5 text-[#8A4D1F]" />
              <h3 className="font-extrabold text-base text-slate-900">Reset Password</h3>
            </div>

            {resetSuccessMsg ? (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs space-y-1">
                <p className="font-bold text-emerald-900">Password Reset Request Sent</p>
                <p>If an account associated with {resetEmailInput || 'your email'} exists, password reset instructions have been dispatched to your registered address.</p>
              </div>
            ) : (
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Enter your registered NIB staff email address below. A password reset link and verification code will be sent to your inbox.
                </p>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmailInput}
                    onChange={e => setResetEmailInput(e.target.value)}
                    placeholder="e.g. admin@nibbank.com.et"
                    className="w-full bg-slate-50 border border-slate-300 focus:border-[#8A4D1F] focus:ring-2 focus:ring-[#FDB913]/40 rounded-xl px-3.5 py-2 text-xs text-slate-900 outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPasswordModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#8A4D1F] hover:bg-[#723E18] text-white text-xs font-extrabold transition-colors shadow-sm"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="relative z-10 w-full bg-slate-100 border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-slate-600 font-medium">
            <span className="font-bold text-[#8A4D1F]">Nib International Bank S.C.</span>
            <span>• Task & Compliance Portal</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Authorized Personnel Only • Secure Staff Portal
          </div>
        </div>
      </footer>
    </div>
  );
};

