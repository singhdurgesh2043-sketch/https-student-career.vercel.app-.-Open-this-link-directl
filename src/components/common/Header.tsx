import React from 'react';
import { GraduationCap, ShieldCheck, User, QrCode, Download } from 'lucide-react';
import { CentreProfile, ActiveScreen } from '../../types';

interface HeaderProps {
  centre: CentreProfile;
  currentScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  hasUpdate?: boolean;
  onOpenUpdate?: () => void;
}

const formatDisplayTitle = (name?: string): string => {
  if (!name) return 'Student Career';
  const trimmed = name.trim();
  // Convert all-caps institution names to readable Title Case while keeping mixed-case names intact
  if (trimmed.length > 4 && trimmed === trimmed.toUpperCase()) {
    return trimmed
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return trimmed;
};

export const Header: React.FC<HeaderProps> = ({
  centre,
  currentScreen,
  onNavigate,
  hasUpdate = false,
  onOpenUpdate,
}) => {
  const getScreenTitle = () => {
    switch (currentScreen) {
      case 'dashboard':
        return formatDisplayTitle(centre.name);
      case 'students':
        return 'Student Directory';
      case 'teachers':
        return 'Faculty & Staff';
      case 'attendance':
        return 'Daily Attendance';
      case 'fees':
        return 'Fees Management';
      case 'timetable':
        return 'Batches & Timetable';
      case 'reports':
        return 'Academic Progress';
      case 'settings':
        return 'Centre Settings';
      case 'superadmin':
        return 'Super Admin Portal';
      case 'download':
        return 'Download App & QR';
      default:
        return 'Student Career';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-xl border-b border-white/10 text-white shadow-lg shadow-slate-950/20">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between gap-2">
        {/* Brand / Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-md border border-white/20 shrink-0">
            <GraduationCap className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-tight text-white leading-tight truncate max-w-[190px]">
              {getScreenTitle()}
            </h1>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
              <p className="text-[11px] text-blue-100 font-medium truncate max-w-[170px]">
                {centre.code || 'License Active'} • {centre.city || 'Tuition Portal'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick action buttons — unified icon button style */}
        <div className="flex items-center gap-1.5 shrink-0">
          {hasUpdate && onOpenUpdate && (
            <button
              type="button"
              onClick={onOpenUpdate}
              aria-label="New app update available — tap to update"
              title="Update App Now"
              className="relative w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 flex items-center justify-center text-white transition border border-emerald-400/50 shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-slate-950 animate-pulse"
              />
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('download')}
            aria-label="Download App & QR Code"
            title="Download App & QR Code"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white transition border border-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <QrCode className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label="Account & Licence Settings"
            title="Account & Licence"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-white transition border border-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            <User className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('superadmin')}
            aria-label="Super Admin Portal"
            title="Super Admin Portal"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 flex items-center justify-center text-amber-300 transition border border-white/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
