import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  BookOpen,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import api from '../services/api';
import { RevisionPlan, RevisionTask } from '../types';

export const RevisionPlannerPage: React.FC = () => {
  const [plan, setPlan] = useState<RevisionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchPlan();
  }, []);

  const fetchPlan = async () => {
    try {
      const res = await api.get('/revision/current');
      setPlan(res.data);
    } catch (err) {
      console.error('Failed to load revision plan:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/revision/generate');
      setPlan(res.data);
    } catch (err) {
      alert('Failed to regenerate revision plan.');
    } finally {
      setGenerating(false);
    }
  };

  const toggleTask = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      await api.patch(`/revision/tasks/${taskId}`, { status: newStatus });
      setPlan((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus as any } : t))
        };
      });
    } catch (err) {
      alert('Failed to update task.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const completedCount = plan?.tasks.filter((t) => t.status === 'completed').length || 0;
  const totalCount = plan?.tasks.length || 0;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              Deterministic Time-Budget Scheduler
            </span>
            <span className="text-xs text-slate-400 font-mono">Plan Version {plan?.version || 1}</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Adaptive Revision Planner</h1>
          <p className="text-xs text-slate-400 mt-1">
            Personalized study schedule dynamically adapted after each diagnostic assessment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRegenerate}
            disabled={generating}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>{generating ? 'Recomputing Plan...' : 'Regenerate Plan'}</span>
          </button>
        </div>
      </div>

      {/* Plan Adaptation Notification Banner */}
      {plan?.adaptation_reason && (
        <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Automatic Adaptation Triggered by Assessment Results
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{plan.adaptation_reason}</p>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Total Allocated Revision</span>
          <p className="text-2xl font-extrabold text-white mt-1">{plan?.total_hours_allocated || 0} Hours</p>
          <span className="text-[11px] text-slate-500">Guaranteed within daily study hours limit</span>
        </div>

        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Completed Sessions</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">
            {completedCount} / {totalCount}
          </p>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-cyan-400 h-full rounded-full transition-all duration-300" style={{ width: `${completionPct}%` }} />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Target Examination Date</span>
          <p className="text-lg font-bold text-slate-200 mt-1">
            {plan?.target_exam_date ? new Date(plan.target_exam_date).toLocaleDateString() : 'In 14 Days'}
          </p>
          <span className="text-[11px] text-emerald-400 font-semibold">On Track</span>
        </div>
      </div>

      {/* Revision Task List */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white">Prioritized Revision Sessions</h3>

        {plan?.tasks.map((task) => {
          const isDone = task.status === 'completed';

          return (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition duration-150 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                isDone
                  ? 'border-emerald-500/30 bg-emerald-950/10 opacity-75'
                  : 'border-slate-800 bg-[#131D31] hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-3 flex-1">
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggleTask(task.id, task.status)}
                  className="mt-1 w-4 h-4 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                />

                <div className="space-y-1 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                      Rank #{task.priority_rank}
                    </span>
                    <span className="text-[10px] font-bold uppercase bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">
                      {task.unit_name}
                    </span>
                    <h4 className={`text-sm font-bold ${isDone ? 'line-through text-slate-400' : 'text-white'}`}>
                      {task.topic_name}
                    </h4>
                  </div>

                  <p className="text-xs text-slate-300">{task.learning_objective}</p>
                  <p className="text-[11px] text-slate-400 italic">Reason: {task.reason_for_recommendation}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end md:self-center">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-cyan-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{task.duration_minutes} mins</span>
                </div>

                <button
                  onClick={() => (window.location.href = '/tutor')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
                >
                  Revise with Tutor
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
