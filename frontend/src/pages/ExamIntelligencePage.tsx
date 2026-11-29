import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  FileText,
  Sparkles,
  TrendingUp,
  Layers,
  HelpCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';
import { ExamIntelligence, PastPaperQuestion } from '../types';

export const ExamIntelligencePage: React.FC = () => {
  const [examData, setExamData] = useState<ExamIntelligence | null>(null);
  const [questions, setQuestions] = useState<PastPaperQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExamIntelligence();
  }, []);

  const fetchExamIntelligence = async () => {
    try {
      const [intelRes, qRes] = await Promise.all([
        api.get('/exams/weightage'),
        api.get('/exams/questions')
      ]);
      setExamData(intelRes.data);
      setQuestions(qRes.data);
    } catch (err) {
      console.error('Failed to load exam intelligence:', err);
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

  const chartData = examData?.topic_weightages.map((tw) => ({
    name: tw.topic_name.length > 20 ? tw.topic_name.substring(0, 18) + '...' : tw.topic_name,
    weightage: Math.round(tw.historical_weightage * 100),
    questions: tw.question_count,
    marks: tw.marks_total
  })) || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Exam Intelligence Engine</h1>
        <p className="text-xs text-slate-400 mt-1">
          Analysis of past university examination papers mapped semantically to course syllabus topics.
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Total Questions Analyzed</span>
          <p className="text-2xl font-extrabold text-white mt-1">{examData?.total_questions_analyzed || 0}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Total Marks Evaluated</span>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">{examData?.total_marks_analyzed || 0}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">Exam Years Covered</span>
          <p className="text-base font-bold text-slate-200 mt-1">{examData?.years_covered.join(', ') || '2022-2024'}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#131D31] border border-slate-800">
          <span className="text-xs text-slate-400">High Weightage Topics</span>
          <p className="text-2xl font-extrabold text-indigo-400 mt-1">{examData?.high_priority_topics.length || 0}</p>
        </div>
      </div>

      {/* Historical Examination Weightage Bar Chart */}
      <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800">
        <h3 className="text-sm font-bold text-white mb-4">Historical Examination Weightage Distribution (%)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={11} interval={0} angle={-15} textAnchor="end" />
              <YAxis stroke="#64748B" fontSize={11} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1E293B',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey="weightage" fill="#6366F1" radius={[4, 4, 0, 0]} name="Weightage %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Question Semantic Mapping Table */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white">Extracted Examination Questions & Topic Mappings</h3>
        <div className="divide-y divide-slate-800/80 rounded-2xl bg-[#131D31] border border-slate-800 overflow-hidden">
          {questions.map((q) => (
            <div key={q.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-cyan-400 font-mono">{q.question_number}</span>
                  <span className="bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono text-[10px]">
                    Year {q.year} • {q.marks} Marks
                  </span>
                </div>
                <p className="text-slate-200">{q.question_text}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400">Semantic Topic Mapping:</span>
                  <p className="font-bold text-indigo-400">{q.mapped_topic_name || 'DBMS Core'}</p>
                </div>
                <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-1 rounded border border-emerald-500/30">
                  {Math.round((q.confidence_score || 0.88) * 100)}% match
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
