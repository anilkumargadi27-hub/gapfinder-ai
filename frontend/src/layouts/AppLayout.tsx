import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Network,
  BookOpen,
  HelpCircle,
  AlertTriangle,
  Calendar,
  Sparkles,
  BarChart3,
  Dna,
  ShieldCheck,
  Settings,
  LogOut,
  Clock,
  RotateCcw,
  Menu,
  X,
  Search,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export const AppLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleResetDemo = async () => {
    if (!window.confirm("Reset demo workspace? This will restore clean baseline study materials, diagnosis, and revision plan.")) {
      return;
    }
    setResettingDemo(true);
    try {
      await api.post('/demo/reset');
      setResetMessage("Demo workspace reset to clean initial state!");
      setTimeout(() => {
        setResetMessage(null);
        window.location.reload();
      }, 1200);
    } catch (err) {
      alert("Failed to reset demo workspace.");
    } finally {
      setResettingDemo(false);
    }
  };

  const navItems = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/materials', label: 'Study Materials', icon: FileText },
    { to: '/syllabus', label: 'Syllabus Explorer', icon: BookOpen },
    { to: '/exams', label: 'Exam Intelligence', icon: BarChart3 },
    { to: '/assessment', label: 'Diagnostic Assessment', icon: HelpCircle },
    {
      to: '/gaps',
      label: 'Knowledge Gap Report',
      icon: AlertTriangle,
      highlight: true
    },
    { to: '/revision', label: 'Adaptive Revision Plan', icon: Calendar },
    { to: '/tutor', label: 'AI Study Tutor', icon: Sparkles },
    { to: '/analytics', label: 'Progress Analytics', icon: CheckCircle2 },
    { to: '/dna', label: 'Knowledge DNA', icon: Dna },
    { to: '/rag-inspector', label: 'RAG Inspector', icon: ShieldCheck },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-[#0B1120] text-slate-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } transition-all duration-300 bg-[#101827] border-r border-slate-800 flex flex-col z-30 select-none`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center space-x-3 overflow-hidden cursor-pointer" onClick={() => navigate('/')}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
              <Dna className="w-6 h-6 text-white animate-pulse" />
            </div>
            {sidebarOpen && (
              <div className="flex flex-col truncate">
                <span className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
                  GapFinder <span className="text-xs bg-indigo-500/20 text-indigo-400 font-semibold px-1.5 py-0.5 rounded border border-indigo-500/30">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 truncate">Discover Gaps. Master Exam.</span>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? item.highlight
                        ? 'bg-gradient-to-r from-red-500/25 to-indigo-500/20 text-white border border-red-500/40 shadow-lg shadow-red-500/10'
                        : 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-semibold'
                      : item.highlight
                      ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300 border border-red-500/20 bg-red-950/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon
                  className={`w-5 h-5 shrink-0 transition-transform group-hover:scale-110 ${
                    item.highlight ? 'text-red-400' : ''
                  }`}
                />
                {sidebarOpen && (
                  <div className="ml-3 flex-1 flex items-center justify-between min-w-0">
                    <span className="truncate pr-1">{item.label}</span>
                    {item.highlight && (
                      <span className="shrink-0 text-[10px] font-bold uppercase bg-red-500/30 text-red-300 px-1.5 py-0.5 rounded border border-red-500/30">
                        Primary
                      </span>
                    )}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-800 bg-[#0d1424]">
          {sidebarOpen ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'S'}
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-slate-200 truncate">{user?.full_name || 'Student'}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                title="Logout"
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={logout}
              title="Logout"
              className="w-full flex justify-center p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-[#101827]/80 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between z-20">
          <div className="flex items-center space-x-4">
            <span className="text-xs font-semibold tracking-wide uppercase px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {user?.profile?.target_exam_name || 'Database Management Systems'}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {/* Exam Countdown */}
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
              <Clock className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
              <span>Exam in <strong className="text-cyan-300 font-bold">{user?.profile?.available_study_days || 14} days</strong></span>
            </div>

            {/* Judge Demo Banner & Reset */}
            {user?.is_demo && (
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold bg-emerald-500/15 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Judge Demo Mode
                </span>
                <button
                  onClick={handleResetDemo}
                  disabled={resettingDemo}
                  className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-lg transition"
                  title="Reset Demo Workspace to clean baseline"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${resettingDemo ? 'animate-spin' : ''}`} />
                  <span>{resettingDemo ? 'Resetting...' : 'Reset Demo'}</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {resetMessage && (
          <div className="bg-emerald-500/20 border-b border-emerald-500/30 px-6 py-2 text-xs text-emerald-300 font-medium flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {resetMessage}
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#0B1120]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
