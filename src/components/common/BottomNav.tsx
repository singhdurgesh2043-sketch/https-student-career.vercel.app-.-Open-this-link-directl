import React from 'react';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CreditCard,
  Clock,
  FileText,
  Settings,
} from 'lucide-react';
import { ActiveScreen } from '../../types';

interface BottomNavProps {
  currentScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentScreen, onNavigate }) => {
  const navItems = [
    { id: 'dashboard' as ActiveScreen, label: 'Home', icon: LayoutDashboard },
    { id: 'students' as ActiveScreen, label: 'Students', icon: Users },
    { id: 'attendance' as ActiveScreen, label: 'Attendance', icon: CalendarCheck },
    { id: 'fees' as ActiveScreen, label: 'Fees', icon: CreditCard },
    { id: 'timetable' as ActiveScreen, label: 'Schedule', icon: Clock },
    { id: 'reports' as ActiveScreen, label: 'Reports', icon: FileText },
    { id: 'settings' as ActiveScreen, label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="sticky bottom-0 mt-auto w-full z-30 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-md mx-auto px-1.5 py-1.5 flex items-center justify-between gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex-1 min-w-0 min-h-[48px] flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'text-blue-700 font-bold'
                  : 'text-slate-600 hover:text-slate-900 active:scale-95'
              }`}
            >
              <div
                className={`p-1.5 rounded-lg transition ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-sm'
                    : 'bg-transparent text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <span
                className={`text-[10px] mt-0.5 truncate max-w-full tracking-tight ${
                  isActive ? 'font-bold text-blue-700' : 'font-medium text-slate-600'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
