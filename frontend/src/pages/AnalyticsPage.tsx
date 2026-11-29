import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Award,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';
import { ProgressAnalytics } from '../types';

export const AnalyticsPage: React.FC = () => {
  const [progress, setProgress] = useState<ProgressAnalytics | null>(null);
  const [comparison, setComparison] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [progRes, compRes] = await Promise.all([
        api.get('/analytics/progress'),
        api.get('/analytics/comparison')
      ]);
      setProgress(progRes.data);
      setComparison(compRes.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Student Progress Analytics</h1>
        <p className="text-xs text-slate-400 mt-1">
          Historical improvement trends across diagnostic assessments and verified mastery growth.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Baseline Diagnostic Accuracy</span>
          <p className="text-2xl font-extrabold text-slate-300 mt-1">{progress?.initial_accuracy_pct || 0}%</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Current Accuracy</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">{progress?.current_accuracy_pct || 0}%</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Net Improvement</span>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">
            +{(progress?.improvement_percentage_points || 0) > 0 ? progress?.improvement_percentage_points : 0}% pts
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Weak-to-Medium Transitions</span>
          <p className="text-2xl font-extrabold text-indigo-400 mt-1">{progress?.weak_to_medium_transitions || 0}</p>
        </div>
      </div>

      {/* Progress Chart */}
      <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800">
        <h3 className="text-sm font-bold text-white mb-4">Diagnostic Score Progression History</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={progress?.attempt_history || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="date" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1E293B',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line type="monotone" dataKey="accuracy" stroke="#6366F1" strokeWidth={3} name="Accuracy %" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Before and After Comparison Table */}
      {comparison && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-white">Before-and-After Topic Performance Comparison</h3>
          <div className="rounded-2xl bg-[#131D31] border border-slate-800 overflow-hidden divide-y divide-slate-800">
            {comparison.topics_comparison?.map((t: any) => (
              <div key={t.topic_id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">{t.unit_name}</span>
                  <h4 className="text-xs font-bold text-white">{t.topic_name}</h4>
                </div>

                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-[10px] text-slate-500">Initial:</span>
                    <p className="font-mono text-slate-300 font-bold">{t.initial_accuracy}%</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500">Current:</span>
                    <p className="font-mono text-cyan-400 font-bold">{t.current_accuracy}%</p>
                  </div>
                  <div className="min-w-20 text-right">
                    <span
                      className={`font-mono font-bold text-xs ${
                        t.improvement >= 0 ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {t.improvement >= 0 ? `+${t.improvement}%` : `${t.improvement}%`}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
