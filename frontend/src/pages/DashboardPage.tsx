import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  HelpCircle,
  TrendingUp,
  BookOpen,
  Calendar,
  Layers
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import api from '../services/api';
import { DashboardMetrics } from '../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      setMetrics(res.data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const donutData = [
    { name: 'Strong (>=80%)', value: metrics?.strong_count || 0, color: '#22C55E' },
    { name: 'Medium (50-79%)', value: metrics?.medium_count || 0, color: '#F59E0B' },
    { name: 'Weak (<50%)', value: metrics?.weak_count || 0, color: '#EF4444' },
    { name: 'Unassessed', value: metrics?.unassessed_count || 0, color: '#64748B' },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Student Knowledge Diagnosis</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time topic mastery and exam readiness based on verified diagnostic assessment.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/assessment')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Start Diagnostic Test</span>
          </button>
          <button
            onClick={() => navigate('/gaps')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 text-xs font-semibold transition"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>View Knowledge Gaps</span>
          </button>
        </div>
      </div>

      {/* AI Daily Insight */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-slate-900 border border-indigo-500/30 flex items-start gap-3.5 shadow-xl shadow-indigo-500/5">
        <div className="p-2.5 rounded-xl bg-indigo-500/20 text-cyan-400 shrink-0">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Grounded Daily Insight</h4>
          <p className="text-xs text-slate-200 mt-1 leading-relaxed">{metrics?.daily_insight}</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#131D31] border border-slate-800">
          <span className="text-xs font-medium text-slate-400">Overall Knowledge Mastery</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-white">{metrics?.overall_mastery_pct || 0}%</span>
            <span className="text-xs text-emerald-400 font-semibold">Active</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${metrics?.overall_mastery_pct || 0}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131D31] border border-slate-800">
          <span className="text-xs font-medium text-red-400 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Weak Topics (&lt;50%)</span>
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-red-400">{metrics?.weak_count || 0}</span>
            <span className="text-xs text-slate-400">high priority</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Immediate revision required</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#131D31] border border-slate-800">
          <span className="text-xs font-medium text-amber-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Medium Topics (50-79%)</span>
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-amber-400">{metrics?.medium_count || 0}</span>
            <span className="text-xs text-slate-400">moderate</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Refinement needed</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#131D31] border border-slate-800">
          <span className="text-xs font-medium text-emerald-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Strong Topics (&gt;=80%)</span>
          </span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-400">{metrics?.strong_count || 0}</span>
            <span className="text-xs text-slate-400">mastered</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Verified by assessment</p>
        </div>
      </div>

      {/* Main Charts & Schedule Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donut Chart: Knowledge Distribution */}
        <div className="p-5 rounded-2xl bg-[#131D31] border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white">Mastery Breakdown</h3>
            <span className="text-[11px] text-slate-400 font-mono">
              Total Topics: {(metrics?.weak_count || 0) + (metrics?.medium_count || 0) + (metrics?.strong_count || 0) + (metrics?.unassessed_count || 0)}
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-3 border-t border-slate-800">
            {donutData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                <span className="text-slate-300 text-[11px] truncate">{d.name}:</span>
                <span className="font-bold text-white text-[11px] ml-auto">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Adaptive Revision Tasks */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#131D31] border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Today's Priority Revision Schedule</h3>
            </div>
            <button
              onClick={() => navigate('/revision')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
            >
              <span>Full Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-64 custom-scrollbar">
            {metrics?.today_tasks && metrics.today_tasks.length > 0 ? (
              metrics.today_tasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 flex items-center justify-between gap-3"
                >
                  <div className="flex-1 truncate">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                        {task.unit_name}
                      </span>
                      <h4 className="text-xs font-bold text-white truncate">{task.topic_name}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 truncate">{task.learning_objective}</p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs font-mono font-semibold text-cyan-400 bg-cyan-950/40 px-2 py-1 rounded border border-cyan-500/20">
                      {task.duration_minutes} min
                    </span>
                    <button
                      onClick={() => navigate('/tutor')}
                      className="px-2.5 py-1 text-xs rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition"
                    >
                      Revise
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-xs text-slate-400">
                No tasks scheduled for today. Generate your adaptive plan to begin!
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 mt-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Revision Progress: <strong className="text-white">{metrics?.revision_completion_pct || 0}%</strong>
            </span>
            <button
              onClick={() => navigate('/revision')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold transition shadow-md flex items-center gap-1.5"
            >
              <span>Start Today's Revision</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
