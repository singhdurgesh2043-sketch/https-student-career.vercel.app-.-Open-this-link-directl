import React, { useState } from 'react';
import { GraduationCap, Lock, Phone, ArrowRight, UserCheck, ShieldCheck, Sparkles, AlertCircle, Plus } from 'lucide-react';
import { CentreProfile } from '../types';
import { AppStorage, INITIAL_CENTRE } from '../lib/storage';

interface LoginScreenProps {
  centre: CentreProfile;
  onLoginSuccess: (role: 'centre_owner' | 'teacher', userName: string) => void;
  onNavigateToRegister: () => void;
  onNavigateToActivation: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  centre,
  onLoginSuccess,
  onNavigateToRegister,
  onNavigateToActivation,
}) => {
  // Inputs start completely blank by default - no hardcoded demo credentials
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState<'centre_owner' | 'teacher'>('centre_owner');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanPhone = phone.trim().replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setErrorMsg('Please enter your 10-digit registered mobile number');
      return;
    }

    if (!pin.trim()) {
      setErrorMsg('Please enter your PIN / Password');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      // Search registered centres across multi-tenant database
      const allCentres = AppStorage.getAllCentres();
      const matchedCentre = allCentres.find(
        (c) => c.owner_phone === cleanPhone || c.whatsapp_number === cleanPhone
      );

      if (matchedCentre) {
        if (matchedCentre.status === 'inactive') {
          setErrorMsg('This centre account has been deactivated. Please contact Super Admin.');
          return;
        }

        // Switch active tenant to this centre
        AppStorage.switchCentre(matchedCentre.id);
        const displayName =
          role === 'centre_owner'
            ? matchedCentre.owner_name
            : `${matchedCentre.name} Staff`;

        onLoginSuccess(role, displayName);
        return;
      }

      // If active centre matches
      if (centre && (centre.owner_phone === cleanPhone || centre.whatsapp_number === cleanPhone)) {
        onLoginSuccess(
          role,
          role === 'centre_owner' ? centre.owner_name : `${centre.name} Staff`
        );
        return;
      }

      setErrorMsg(
        `No registered coaching centre found with mobile "${cleanPhone}". Please check your number or register a new centre below.`
      );
    }, 400);
  };

  const handleDemoDirector = () => {
    setErrorMsg(null);
    // Switch to demo centre explicitly
    AppStorage.switchCentre(INITIAL_CENTRE.id);
    setPhone('9876543210');
    setPin('1234');
    setRole('centre_owner');
    onLoginSuccess('centre_owner', `${INITIAL_CENTRE.owner_name} (Sample Account)`);
  };

  const handleDemoTeacher = () => {
    setErrorMsg(null);
    AppStorage.switchCentre(INITIAL_CENTRE.id);
    setPhone('9823456781');
    setPin('1234');
    setRole('teacher');
    onLoginSuccess('teacher', 'Dr. Sunita Verma (Sample Account)');
  };

  const btnBase =
    'h-11 rounded-xl font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed';
  const btnPrimary = `${btnBase} w-full text-sm bg-blue-700 hover:bg-blue-800 active:scale-[0.98] text-white shadow-sm`;
  const btnSecondary = `${btnBase} w-full px-3 text-xs bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300`;
  const btnLink =
    'min-h-[40px] px-2 rounded-lg text-xs font-semibold text-blue-700 hover:text-blue-800 hover:underline inline-flex items-center gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-100/40 via-slate-50 to-slate-100 flex flex-col justify-center px-4 py-8">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Centre Branding Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-blue-600/25 border border-white/40 transform hover:scale-105 transition duration-300">
            <GraduationCap className="w-9 h-9 text-white drop-shadow-sm" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {centre?.name || 'STUDENT CAREER APP'}
          </h1>
          <p className="text-xs text-slate-600 font-medium">
            {centre?.tagline || 'Tuition & Coaching Portal'}
            {centre?.city ? ` • ${centre.city}` : ''}
          </p>
        </div>

        {/* Login Box */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-7 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.08)] border border-slate-200/80">
          {/* Role Selector Tabs — flush edge-to-edge with inputs and submit button */}
          <div
            role="tablist"
            aria-label="Account role"
            className="grid grid-cols-2 w-full bg-slate-100 rounded-xl mb-5 border border-slate-200 overflow-hidden"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === 'centre_owner'}
              onClick={() => setRole('centre_owner')}
              className={`h-11 px-3 text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                role === 'centre_owner'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-700 hover:bg-slate-200/60'
              }`}
            >
              Centre Owner / Admin
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'teacher'}
              onClick={() => setRole('teacher')}
              className={`h-11 px-3 text-xs font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                role === 'teacher'
                  ? 'bg-blue-700 text-white'
                  : 'text-slate-700 hover:bg-slate-200/60'
              }`}
            >
              Teacher / Staff
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 p-3.5 bg-rose-50/90 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start gap-2.5 animate-fadeIn shadow-sm"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="font-medium leading-relaxed">{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-phone"
                className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider"
              >
                Registered Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" aria-hidden="true" />
                <input
                  id="login-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="Enter 10-digit mobile number"
                  maxLength={10}
                  className="w-full h-11 pl-10 pr-3.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white focus:border-transparent transition-all shadow-sm"
                  required
                  autoComplete="tel"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-pin"
                className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider"
              >
                Security PIN / Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" aria-hidden="true" />
                <input
                  id="login-pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter PIN (e.g. 1234)"
                  className="w-full h-11 pl-10 pr-3.5 bg-slate-50/80 border border-slate-200 rounded-xl text-sm font-medium tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white focus:border-transparent transition-all shadow-sm"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`${btnPrimary} mt-3`}
            >
              {isLoading ? (
                <>
                  <span
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"
                    aria-hidden="true"
                  />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Clearly Badged Demonstration Account for Evaluation */}
          <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                Evaluation &amp; Demo Mode
              </p>
              <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                Sample Data
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium">
              Want a quick preview? Launch sample coaching centre with 1 click:
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDemoDirector}
                className={btnSecondary}
              >
                <UserCheck className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Demo Director</span>
              </button>
              <button
                type="button"
                onClick={handleDemoTeacher}
                className={btnSecondary}
              >
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
                <span>Demo Teacher</span>
              </button>
            </div>
          </div>

          {/* Grouped Footer Actions — centered inside card for clear proximity */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
            <button
              type="button"
              onClick={onNavigateToRegister}
              className={btnLink}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Register New Centre</span>
            </button>
            <button
              type="button"
              onClick={onNavigateToActivation}
              className={btnLink}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Licence Activation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
