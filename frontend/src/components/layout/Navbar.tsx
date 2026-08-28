import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  Sparkles, 
  UserCheck, 
  Search, 
  HelpCircle,
  ExternalLink,
  ChevronDown
} from 'lucide-react';

interface NavbarProps {
  onStartDemo?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onStartDemo }) => {
  const { user, role, switchRoleDemo, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      {/* Brand & Logo */}
      <div className="flex items-center gap-3">
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center text-sky-400 shadow-sm group-hover:bg-slate-800 transition-colors">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-slate-900 text-lg tracking-tight">WelfareLens</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
                Civic XAI
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium -mt-1 hidden sm:block">
              Decision Intelligence Platform
            </p>
          </div>
        </Link>
      </div>

      {/* Global Quick Actions */}
      <div className="flex items-center gap-3">
        {/* Launch Guided Hackathon Demo Button */}
        <button
          onClick={onStartDemo}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white text-xs font-semibold shadow-sm transition-all hover:shadow"
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-sky-200" />
          <span>Launch Demo Tour</span>
        </button>

        {/* Role Switcher Pill */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
          <span className="px-2 text-[11px] font-semibold text-slate-500 hidden md:inline">Role:</span>
          {(['ADMIN', 'ANALYST', 'CITIZEN'] as const).map((r) => (
            <button
              key={r}
              onClick={() => switchRoleDemo(r)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                role === r
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* User Identity Chip */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="hidden lg:block text-left">
            <div className="text-xs font-semibold text-slate-900 leading-tight">
              {user?.full_name || 'Guest User'}
            </div>
            <div className="text-[10px] text-slate-500">{user?.email || 'demo@welfarelens.gov'}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
