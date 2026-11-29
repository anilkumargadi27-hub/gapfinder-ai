import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  BookOpen,
  ArrowRight,
  Filter,
  FileText,
  RotateCcw
} from 'lucide-react';
import api from '../services/api';
import { GapReport, GapDetail } from '../types';

export const GapReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [report, setReport] = useState<GapReport | null>(null);
  const [filter, setFilter] = useState<'all' | 'weak' | 'medium' | 'strong' | 'unassessed'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      const res = await api.get('/gaps/report');
      setReport(res.data);
    } catch (err) {
      console.error('Failed to load gap report:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTopics = report?.topic_details.filter((t) => {
    if (filter === 'all') return true;
    return t.mastery_status === filter;
  }) || [];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
              Primary Project Feature
            </span>
            <span className="text-xs text-slate-400 font-mono">Deterministic Formula: Priority = Deficit × Exam Weight</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Knowledge Gap Diagnosis Report</h1>
          <p className="text-xs text-slate-400 mt-1">
            Revealing conceptual deficits, observed misconceptions, and source citations derived from your test answers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/assessment')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Retake Diagnostic Assessment</span>
          </button>
        </div>
      </div>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-[11px] font-medium text-slate-400">Overall Mastery</span>
          <p className="text-xl font-extrabold text-white mt-1">{report?.overall_mastery_pct || 0}%</p>
          <span className="text-[10px] text-slate-500">across syllabus</span>
        </div>

        <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/30">
          <span className="text-[11px] font-semibold text-red-400 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Weak (&lt;50%)
          </span>
          <p className="text-xl font-extrabold text-red-400 mt-1">{report?.weak_topics_count || 0}</p>
          <span className="text-[10px] text-red-300">Highest Revision Urgency</span>
        </div>

        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30">
          <span className="text-[11px] font-semibold text-amber-400">Medium (50-79%)</span>
          <p className="text-xl font-extrabold text-amber-400 mt-1">{report?.medium_topics_count || 0}</p>
          <span className="text-[10px] text-amber-300">Targeted Remediation</span>
        </div>

        <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
          <span className="text-[11px] font-semibold text-emerald-400">Strong (&gt;=80%)</span>
          <p className="text-xl font-extrabold text-emerald-400 mt-1">{report?.strong_topics_count || 0}</p>
          <span className="text-[10px] text-emerald-300">Verified Mastery</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-[11px] font-semibold text-slate-400">Not Assessed</span>
          <p className="text-xl font-extrabold text-slate-300 mt-1">{report?.unassessed_topics_count || 0}</p>
          <span className="text-[10px] text-slate-500">Pending Baseline</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <Filter className="w-4 h-4 text-slate-400 mr-1" />
        {(['all', 'weak', 'medium', 'strong', 'unassessed'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
              filter === tab
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab === 'all' ? `All Topics (${report?.topic_details.length || 0})` : `${tab}`}
          </button>
        ))}
      </div>

      {/* Topic Diagnostic Cards */}
      <div className="space-y-4">
        {filteredTopics.map((topic) => {
          const isWeak = topic.mastery_status === 'weak';
          const isMedium = topic.mastery_status === 'medium';
          const isStrong = topic.mastery_status === 'strong';

          const cardBorder = isWeak
            ? 'border-red-500/40 bg-red-950/10'
            : isMedium
            ? 'border-amber-500/30 bg-amber-950/10'
            : isStrong
            ? 'border-emerald-500/30 bg-emerald-950/10'
            : 'border-slate-800 bg-[#131D31]';

          return (
            <div
              key={topic.topic_id}
              className={`p-5 rounded-2xl border ${cardBorder} shadow-lg transition duration-200`}
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-800/80">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {topic.unit_name}
                  </span>
                  <h3 className="text-base font-bold text-white mt-0.5">{topic.topic_name}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-1 rounded-md border ${
                      isWeak
                        ? 'bg-red-500/20 text-red-300 border-red-500/30'
                        : isMedium
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : isStrong
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {topic.mastery_status}
                  </span>

                  <span className="text-xs font-mono font-bold bg-slate-900 text-slate-200 px-2.5 py-1 rounded-md border border-slate-700">
                    {Math.round(topic.accuracy * 100)}% Accuracy
                  </span>
                </div>
              </div>

              {/* Core Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-3 text-xs border-b border-slate-800/80">
                <div>
                  <span className="text-slate-400">Historical Exam Weight</span>
                  <p className="font-mono font-bold text-white mt-0.5">{Math.round(topic.historical_weightage * 100)}%</p>
                </div>
                <div>
                  <span className="text-slate-400">Knowledge Deficit</span>
                  <p className="font-mono font-bold text-red-400 mt-0.5">{Math.round(topic.knowledge_deficit * 100)}%</p>
                </div>
                <div>
                  <span className="text-slate-400">Revision Priority Score</span>
                  <p className="font-mono font-bold text-indigo-400 mt-0.5">{topic.revision_priority.toFixed(2)}</p>
                </div>
                <div>
                  <span className="text-slate-400">Priority Urgency</span>
                  <p className="font-semibold text-white mt-0.5">
                    {topic.revision_priority > 0.5 ? 'Critical Remediation' : topic.revision_priority > 0.25 ? 'Moderate' : 'Maintenance'}
                  </p>
                </div>
              </div>

              {/* Clinical AI Diagnosis & Treatment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-3">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                  <span className="font-bold text-slate-300 flex items-center gap-1.5 text-indigo-300">
                    <AlertTriangle className="w-3.5 h-3.5 text-indigo-400" />
                    Clinical Diagnosis:
                  </span>
                  <p className="text-slate-300 mt-1 leading-relaxed">{topic.diagnosis_summary}</p>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                  <span className="font-bold text-slate-300 flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    Recommended Treatment:
                  </span>
                  <p className="text-slate-300 mt-1 leading-relaxed">{topic.recommended_action}</p>
                </div>
              </div>

              {/* Misconceptions & Weaknesses if any */}
              {topic.observed_weaknesses && topic.observed_weaknesses.length > 0 && (
                <div className="py-2 flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-slate-400 font-semibold">Observed Weaknesses:</span>
                  {topic.observed_weaknesses.map((w, idx) => (
                    <span key={idx} className="bg-red-500/10 text-red-300 px-2 py-0.5 rounded border border-red-500/20">
                      {w}
                    </span>
                  ))}
                  {topic.possible_misconceptions?.map((m, idx) => (
                    <span key={idx} className="bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded border border-amber-500/20">
                      Misconception: {m}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                    <FileText className="w-3 h-3 text-cyan-400" />
                    Source: {topic.citation_references?.[0] || 'DBMS Course Notes'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate('/tutor')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                  >
                    Explain in Tutor
                  </button>
                  <button
                    onClick={() => navigate('/revision')}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shadow-md flex items-center gap-1"
                  >
                    <span>Fix This Gap</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
