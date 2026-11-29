import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  FileText
} from 'lucide-react';
import api from '../services/api';
import { Topic } from '../types';

export const SyllabusPage: React.FC = () => {
  const navigate = useNavigate();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSyllabus();
  }, []);

  const fetchSyllabus = async () => {
    try {
      const res = await api.get('/syllabus/topics');
      setTopics(res.data);
      // Expand all units initially
      const unitsMap: Record<string, boolean> = {};
      res.data.forEach((t: Topic) => {
        unitsMap[t.unit_name] = true;
      });
      setExpandedUnits(unitsMap);
    } catch (err) {
      console.error('Failed to load syllabus:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleUnit = (unitName: string) => {
    setExpandedUnits((prev) => ({ ...prev, [unitName]: !prev[unitName] }));
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Group topics by unit
  const unitsGrouped: Record<string, Topic[]> = {};
  topics.forEach((t) => {
    if (!unitsGrouped[t.unit_name]) {
      unitsGrouped[t.unit_name] = [];
    }
    unitsGrouped[t.unit_name].push(t);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">AI Syllabus Explorer</h1>
        <p className="text-xs text-slate-400 mt-1">
          Hierarchical course curriculum cross-referenced against your uploaded study notes and past examination papers.
        </p>
      </div>

      <div className="space-y-4">
        {Object.entries(unitsGrouped).map(([unitName, unitTopics]) => {
          const isExpanded = !!expandedUnits[unitName];

          return (
            <div key={unitName} className="rounded-2xl bg-[#131D31] border border-slate-800 overflow-hidden">
              <div
                onClick={() => toggleUnit(unitName)}
                className="p-4 bg-slate-900/80 flex items-center justify-between cursor-pointer hover:bg-slate-900 transition"
              >
                <div className="flex items-center gap-2.5">
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                  <h3 className="text-sm font-bold text-white">{unitName}</h3>
                  <span className="text-[11px] text-slate-400 font-mono">({unitTopics.length} topics)</span>
                </div>
              </div>

              {isExpanded && (
                <div className="divide-y divide-slate-800/80">
                  {unitTopics.map((topic) => (
                    <div key={topic.id} className="p-4 hover:bg-slate-900/30 transition flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-xs font-bold text-white">{topic.name}</h4>

                          {/* Coverage Badge */}
                          {topic.material_coverage_status === 'missing' ? (
                            <span className="text-[10px] font-semibold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30 flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              Missing Study Material
                            </span>
                          ) : topic.material_coverage_status === 'partial' ? (
                            <span className="text-[10px] font-semibold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                              Partial Coverage
                            </span>
                          ) : (
                            <span className="text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                              Fully Covered
                            </span>
                          )}

                          {/* Mastery Status */}
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              topic.mastery_status === 'weak'
                                ? 'bg-red-500/20 text-red-300'
                                : topic.mastery_status === 'medium'
                                ? 'bg-amber-500/20 text-amber-300'
                                : topic.mastery_status === 'strong'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            {topic.mastery_status}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-400">{topic.description}</p>

                        {topic.subtopics && topic.subtopics.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {topic.subtopics.map((st) => (
                              <span key={st.id} className="text-[10px] bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded">
                                • {st.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => navigate('/assessment')}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
                        >
                          Diagnose
                        </button>
                        <button
                          onClick={() => navigate('/tutor')}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                        >
                          Explain
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
