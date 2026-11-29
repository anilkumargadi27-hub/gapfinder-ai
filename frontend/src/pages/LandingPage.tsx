import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dna,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Brain,
  Layers,
  Sparkles,
  BookOpen,
  Calendar,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { loginDemo } = useAuth();

  const handleDemoClick = async () => {
    try {
      await loginDemo();
      navigate('/');
    } catch {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-[#101827]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Dna className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <span className="font-bold text-xl text-white tracking-tight">GapFinder AI</span>
            <span className="hidden sm:inline-block ml-2 text-xs bg-indigo-500/15 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/30">
              Hackathon 2026
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleDemoClick}
            className="text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/40 px-3.5 py-2 rounded-xl transition shadow-lg shadow-emerald-500/10 flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Try Interactive Demo</span>
          </button>
          <button
            onClick={() => navigate('/login')}
            className="text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl transition"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/register')}
            className="text-xs font-semibold bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-4 py-2 rounded-xl shadow-lg shadow-indigo-600/25 transition"
          >
            Start Diagnosis
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden flex flex-col items-center text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/25 via-transparent to-transparent pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-300 font-semibold mb-6">
          <Brain className="w-4 h-4 text-cyan-400" />
          <span>The Study Doctor — Discover Your Gaps. Master Your Knowledge.</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white max-w-4xl leading-tight">
          Find What You <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-purple-400">Don't Know</span>.
        </h1>

        <p className="mt-6 text-lg md:text-xl text-slate-300 max-w-2xl leading-relaxed">
          Stop revising what you already know. Discover your hidden knowledge gaps with AI-powered diagnostic learning grounded exclusively in your syllabus and textbook materials.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3.5 justify-center w-full max-w-md">
          <button
            onClick={() => navigate('/register')}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white font-semibold shadow-xl shadow-indigo-600/25 transition group text-sm"
          >
            <span>Start Free Diagnosis</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={handleDemoClick}
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 font-semibold transition text-sm shadow-md"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Judge Demo (Preloaded DBMS)</span>
          </button>
        </div>

        {/* Illustrative Product Preview Card */}
        <div className="mt-14 w-full max-w-4xl p-6 rounded-2xl bg-[#131D31]/90 border border-slate-800 shadow-2xl relative">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 text-xs text-slate-400">
            <span className="font-semibold text-slate-300 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Live Knowledge Gap Diagnosis Preview
            </span>
            <span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-mono">
              Course: Database Management Systems
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/30 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-red-400 tracking-wider">Weak Priority 1</span>
                <span className="text-xs font-mono font-bold text-red-400">25% Acc</span>
              </div>
              <h4 className="font-bold text-sm text-white mt-1">Functional Dependencies & Normalization</h4>
              <p className="text-xs text-slate-400 mt-2">Exam Weightage: 90%. Student confused 2NF partial dependencies with 3NF transitive dependencies.</p>
              <div className="mt-3 text-[11px] font-semibold text-red-400 bg-red-500/10 p-2 rounded border border-red-500/20">
                Action: 60m revision allocated + targeted retest
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-amber-400 tracking-wider">Medium Priority 2</span>
                <span className="text-xs font-mono font-bold text-amber-400">50% Acc</span>
              </div>
              <h4 className="font-bold text-sm text-white mt-1">Indexing Structures & B+ Trees</h4>
              <p className="text-xs text-slate-400 mt-2">Exam Weightage: 75%. Solid grasp of primary indexes; review needed on clustered leaf node splits.</p>
              <div className="mt-3 text-[11px] font-semibold text-amber-400 bg-amber-500/10 p-2 rounded border border-amber-500/20">
                Action: 45m targeted review scheduled
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-emerald-400 tracking-wider">Strong Mastery</span>
                <span className="text-xs font-mono font-bold text-emerald-400">90% Acc</span>
              </div>
              <h4 className="font-bold text-sm text-white mt-1">Transaction Processing & ACID</h4>
              <p className="text-xs text-slate-400 mt-2">Exam Weightage: 80%. Perfect scores on WAL logging, Atomicity, and Durability principles.</p>
              <div className="mt-3 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                Action: Spaced repetition maintenance (15m)
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-3 text-center italic">* Illustrative preview based on actual GapFinder diagnostic report calculations</p>
        </div>
      </section>

      {/* Problem vs Solution Section */}
      <section className="px-6 py-20 bg-[#0d1527] border-y border-slate-800">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-extrabold text-white">Traditional Study Assistants vs. GapFinder AI</h2>
            <p className="text-slate-400 text-sm mt-3">Why standard chatbots fail at high-stakes exam revision.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-left">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm mb-4">
                <AlertTriangle className="w-5 h-5" />
                <span>Traditional Study Assistants</span>
              </div>
              <ul className="space-y-3.5 text-sm text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Wait for students to ask questions — but students cannot ask about what they don't know.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Students spend 70% of revision time on familiar topics, creating false confidence.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>Hallucinate answers from generic internet training rather than specific syllabus scope.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-400 font-bold">✕</span>
                  <span>No persistent topic mastery tracking or exam weightage prioritization.</span>
                </li>
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-b from-indigo-950/40 to-slate-900 border border-indigo-500/30 text-left shadow-xl shadow-indigo-500/5">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-4">
                <CheckCircle2 className="w-5 h-5" />
                <span>GapFinder AI Study Doctor</span>
              </div>
              <ul className="space-y-3.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Proactive diagnosis:</strong> Generates grounded tests to locate hidden conceptual blind spots.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Exam weightage mapping:</strong> Analyzes past papers to prioritize high-yield weaknesses.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Strict Two-Stage RAG:</strong> Answers & questions cite exact paragraphs and pages from uploaded notes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Adaptive revision schedule:</strong> Automatically updates study tasks when student performance improves.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Mandatory Learning Cycle */}
      <section className="px-6 py-20 max-w-5xl mx-auto text-center">
        <h2 className="text-3xl font-extrabold text-white">The Closed-Loop Diagnostic Learning Cycle</h2>
        <p className="text-slate-400 text-sm mt-3">From raw materials to proven examination mastery.</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 mt-12 text-left">
          {[
            { step: '1', title: 'Upload', desc: 'Syllabus, notes, past papers' },
            { step: '2', title: 'Topic Mapping', desc: 'Syllabus & exam weightage' },
            { step: '3', title: 'Diagnostic', desc: 'Grounded assessment test' },
            { step: '4', title: 'Gap Report', desc: 'Weak / Medium / Strong' },
            { step: '5', title: 'Revision Plan', desc: 'Time-budgeted daily study' },
            { step: '6', title: 'Reassessment', desc: 'Targeted verification quiz' },
            { step: '7', title: 'Updated Plan', desc: 'Dynamic time reallocation' },
          ].map((item, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xs flex items-center justify-center border border-indigo-500/30">
                {item.step}
              </span>
              <div className="mt-3">
                <h5 className="font-bold text-xs text-white">{item.title}</h5>
                <p className="text-[11px] text-slate-400 mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 bg-[#0d1424] px-6 py-8 text-center text-xs text-slate-500">
        <p>GapFinder AI — Find What the Student Doesn't Know. Built for Hackathon 2026.</p>
        <p className="mt-1">Powered by Google GenAI Gemini, FastAPI, ChromaDB, and React.</p>
      </footer>
    </div>
  );
};
