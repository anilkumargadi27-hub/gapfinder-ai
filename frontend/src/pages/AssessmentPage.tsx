import React, { useState, useEffect } from 'react';
import {
  HelpCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  FileText,
  Bookmark
} from 'lucide-react';
import api from '../services/api';
import { Quiz, QuizQuestion, QuizResult } from '../types';

export const AssessmentPage: React.FC = () => {
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [scopeType, setScopeType] = useState('full_syllabus');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (activeQuiz && !quizResult) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeQuiz, quizResult]);

  const handleStartQuiz = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/diagnostic/generate', {
        scope_type: scopeType,
        question_count: 5,
        difficulty: 'medium'
      });
      setActiveQuiz(res.data);
      setCurrentIdx(0);
      setAnswers({});
      setMarkedForReview({});
      setTimerSeconds(0);
      setQuizResult(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to generate diagnostic quiz.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (qId: string, opt: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: opt }));
  };

  const toggleMarkForReview = (qId: string) => {
    setMarkedForReview((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleSubmit = async () => {
    if (!activeQuiz) return;
    if (!window.confirm("Submit your diagnostic assessment for clinical knowledge gap evaluation?")) {
      return;
    }
    setIsSubmitting(true);
    try {
      const subList = Object.entries(answers).map(([qId, resp]) => ({
        question_id: qId,
        student_response: resp
      }));

      // Ensure all questions are included
      activeQuiz.questions.forEach((q) => {
        if (!answers[q.id]) {
          subList.push({ question_id: q.id, student_response: '' });
        }
      });

      const res = await api.post(`/diagnostic/${activeQuiz.id}/submit`, {
        answers: subList,
        duration_seconds: timerSeconds
      });
      setQuizResult(res.data);
    } catch (err: any) {
      alert('Failed to submit assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // If result is displayed
  if (quizResult) {
    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-12 font-sans">
        {/* Result Header */}
        <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800 text-center">
          <div className="inline-flex p-3 rounded-full bg-indigo-500/10 text-indigo-400 mb-3">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white">Diagnostic Evaluation Complete</h2>
          <p className="text-xs text-slate-400 mt-1">
            Answers evaluated against source ground truth and stored rubrics.
          </p>

          <div className="flex items-center justify-center gap-6 mt-6">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 min-w-36">
              <span className="text-[11px] text-slate-400">Score</span>
              <p className="text-2xl font-extrabold text-white mt-1">
                {quizResult.score} / {quizResult.total_possible_score}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 min-w-36">
              <span className="text-[11px] text-slate-400">Accuracy</span>
              <p className="text-2xl font-extrabold text-cyan-400 mt-1">
                {quizResult.accuracy_percentage}%
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 min-w-36">
              <span className="text-[11px] text-slate-400">Duration</span>
              <p className="text-2xl font-extrabold text-slate-300 mt-1">
                {formatTimer(quizResult.duration_seconds)}
              </p>
            </div>
          </div>

          {/* Adaptive Plan Adaptation Notification */}
          {quizResult.plan_updated && (
            <div className="mt-6 p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/40 text-left flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Adaptive Revision Plan Automatically Updated
                </h4>
                <p className="text-xs text-slate-300 mt-1">{quizResult.plan_update_summary}</p>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-center gap-3">
            <button
              onClick={() => {
                setActiveQuiz(null);
                setQuizResult(null);
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
            >
              Take Another Test
            </button>
            <button
              onClick={() => (window.location.href = '/gaps')}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md flex items-center gap-1.5"
            >
              <span>Inspect Updated Gap Report</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Detailed Question Review */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-300">Question Evaluation & Source Evidence</h3>
          {quizResult.evaluations.map((evalItem, i) => (
            <div
              key={evalItem.question_id}
              className={`p-5 rounded-2xl border ${
                evalItem.is_correct
                  ? 'border-emerald-500/30 bg-emerald-950/10'
                  : 'border-red-500/30 bg-red-950/10'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white">Question {i + 1}</span>
                <span
                  className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                    evalItem.is_correct
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {evalItem.is_correct ? 'Correct' : 'Incorrect'}
                </span>
              </div>

              <div className="mt-3 text-xs space-y-2">
                <div>
                  <span className="text-slate-400">Student Response:</span>{' '}
                  <strong className="text-white">{evalItem.student_response || '(Left Unanswered)'}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Correct Answer:</span>{' '}
                  <strong className="text-emerald-400">{evalItem.correct_answer}</strong>
                </div>
                <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-300 leading-relaxed">
                  <span className="font-semibold text-indigo-300">Grounded Explanation:</span>{' '}
                  {evalItem.explanation}
                </div>

                {evalItem.misconception_detected && (
                  <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300">
                    <span className="font-bold">Detected Misconception:</span> {evalItem.misconception_detected} (
                    {evalItem.misconception_category})
                  </div>
                )}

                <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 pt-1">
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Citation: {evalItem.source_citation || 'DBMS Notes Section'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Active Quiz View
  if (activeQuiz) {
    const currentQuestion = activeQuiz.questions[currentIdx];
    const totalQ = activeQuiz.questions.length;
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="max-w-4xl mx-auto space-y-6 pb-12 font-sans">
        {/* Top Header bar with Timer & Progress */}
        <div className="p-4 rounded-2xl bg-[#131D31] border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-white">{activeQuiz.title}</span>
            <span className="text-[11px] text-slate-400 font-mono">
              Question {currentIdx + 1} of {totalQ}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 font-mono text-xs text-cyan-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTimer(timerSeconds)}</span>
            </div>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition"
            >
              {isSubmitting ? 'Evaluating...' : 'Submit Test'}
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-indigo-500 h-full transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / totalQ) * 100}%` }}
          />
        </div>

        {/* Question Palette / Number Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {activeQuiz.questions.map((q, idx) => {
            const isAnswered = !!answers[q.id];
            const isCurrent = idx === currentIdx;
            const isMarked = !!markedForReview[q.id];

            return (
              <button
                key={q.id}
                onClick={() => setCurrentIdx(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition flex items-center justify-center relative ${
                  isCurrent
                    ? 'bg-indigo-600 text-white ring-2 ring-indigo-400'
                    : isAnswered
                    ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {idx + 1}
                {isMarked && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 absolute -top-1 -right-1" />
                )}
              </button>
            );
          })}
        </div>

        {/* Question Card */}
        {currentQuestion && (
          <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Topic: {currentQuestion.topic_name || 'DBMS Curriculum'}
              </span>
              <button
                onClick={() => toggleMarkForReview(currentQuestion.id)}
                className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg border transition ${
                  markedForReview[currentQuestion.id]
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{markedForReview[currentQuestion.id] ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>

            <h3 className="text-base font-semibold text-white leading-relaxed">
              {currentQuestion.question_text}
            </h3>

            {/* MCQ Options */}
            {currentQuestion.question_type === 'mcq' && currentQuestion.options?.length > 0 ? (
              <div className="space-y-3">
                {currentQuestion.options.map((opt, i) => {
                  const isSelected = answers[currentQuestion.id] === opt;
                  return (
                    <div
                      key={i}
                      onClick={() => handleSelectOption(currentQuestion.id, opt)}
                      className={`p-3.5 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${
                        isSelected
                          ? 'border-indigo-500 bg-indigo-600/20 text-white font-semibold'
                          : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800/80'
                      }`}
                    >
                      <span>{opt}</span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          isSelected ? 'border-indigo-400 bg-indigo-500' : 'border-slate-600'
                        }`}
                      >
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Short Answer input */
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">Your Answer:</label>
                <textarea
                  rows={4}
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleSelectOption(currentQuestion.id, e.target.value)}
                  placeholder="Type your explanation based on your study material..."
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
            )}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>

              {currentIdx < totalQ - 1 ? (
                <button
                  onClick={() => setCurrentIdx((prev) => Math.min(totalQ - 1, prev + 1))}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Submit Assessment</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Quiz Launcher / Selection View
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Diagnostic Assessment Engine</h1>
        <p className="text-xs text-slate-400 mt-1">
          Generate grounded diagnostic tests to discover what you don't know and detect conceptual misconceptions.
        </p>
      </div>

      <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800 space-y-6">
        <h3 className="text-sm font-bold text-white">Select Diagnostic Scope</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { id: 'full_syllabus', title: 'Full Syllabus', desc: 'Comprehensive diagnosis across all units and topics.' },
            { id: 'weak_topics', title: 'Targeted Weak Topics', desc: 'Focus specifically on topics scoring under 50%.' },
            { id: 'unit', title: 'Unit-Wise Diagnostic', desc: 'Deep-dive into specific course units and concepts.' }
          ].map((scope) => (
            <div
              key={scope.id}
              onClick={() => setScopeType(scope.id)}
              className={`p-4 rounded-xl border cursor-pointer transition ${
                scopeType === scope.id
                  ? 'border-indigo-500 bg-indigo-600/15 shadow-md shadow-indigo-600/10'
                  : 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80'
              }`}
            >
              <h4 className="text-xs font-bold text-white">{scope.title}</h4>
              <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{scope.desc}</p>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-400">
            Questions are generated strictly using your uploaded notes.
          </span>
          <button
            onClick={handleStartQuiz}
            disabled={generating}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 transition"
          >
            {generating ? (
              <span>Synthesizing Grounded Questions...</span>
            ) : (
              <>
                <HelpCircle className="w-4 h-4" />
                <span>Begin Diagnostic Assessment</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
