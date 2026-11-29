import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dna, ArrowRight, CheckCircle2, BookOpen, Clock, Upload, HelpCircle } from 'lucide-react';
import api from '../services/api';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [examName, setExamName] = useState('Database Management Systems Final');
  const [studyDays, setStudyDays] = useState(14);
  const [dailyHours, setDailyHours] = useState(2.5);
  const [loading, setLoading] = useState(false);

  const handleFinish = async () => {
    setLoading(true);
    try {
      await api.put('/auth/profile', {
        target_exam_name: examName,
        available_study_days: studyDays,
        daily_study_hours: dailyHours,
        onboarding_completed: true
      });
      navigate('/');
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col justify-center items-center px-4 font-sans">
      <div className="w-full max-w-xl p-8 rounded-2xl bg-[#101827] border border-slate-800 shadow-2xl space-y-6">
        {/* Progress indicator */}
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-bold text-white">Student Onboarding (Step {step} of 3)</span>
          <span className="font-mono text-cyan-400">{Math.round((step / 3) * 100)}%</span>
        </div>
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">What examination are you preparing for?</h2>
            <p className="text-xs text-slate-400">GapFinder AI will organize your syllabus and past papers around this goal.</p>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Subject / Examination Name</label>
              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="e.g. Database Management Systems Final"
                className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1.5"
            >
              <span>Next: Study Time Budget</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Define your revision time budget</h2>
            <p className="text-xs text-slate-400">We guarantee daily study sessions stay strictly within your available time.</p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Available Days</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={studyDays}
                  onChange={(e) => setStudyDays(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Daily Study Hours</label>
                <input
                  type="number"
                  step={0.5}
                  min={0.5}
                  max={10}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
              Total Budget: <strong className="text-cyan-400 font-mono">{(studyDays * dailyHours).toFixed(1)} Hours</strong>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="w-2/3 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <span>Next: Materials & Diagnosis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Ready for your Diagnostic Assessment</h2>
            <p className="text-xs text-slate-400">
              Your profile is configured. You can upload custom course documents in Study Materials or explore the preloaded curriculum.
            </p>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Target: {examName}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Time Budget: {studyDays} days × {dailyHours} hours/day</span>
              </div>
            </div>

            <button
              onClick={handleFinish}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-1.5"
            >
              <span>{loading ? 'Launching Dashboard...' : 'Launch Knowledge Diagnosis'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
