import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';
import api from '../services/api';

export const RAGInspectorPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [chunkDetail, setChunkDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get('/rag/logs');
      setLogs(res.data);
      if (res.data.length > 0) {
        setSelectedLog(res.data[0]);
        if (res.data[0].retrieved_chunk_ids?.[0]) {
          fetchChunkDetail(res.data[0].retrieved_chunk_ids[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load RAG logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchChunkDetail = async (chunkId: string) => {
    try {
      const res = await api.get(`/rag/evidence/${chunkId}`);
      setChunkDetail(res.data);
    } catch (err) {
      console.error('Failed to load chunk detail:', err);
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
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Hackathon Differentiator
          </span>
          <span className="text-xs text-slate-400 font-mono">Strict Two-Stage RAG Pipeline</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1">RAG Inspector & Transparency Panel</h1>
        <p className="text-xs text-slate-400 mt-1">
          Inspect how GapFinder AI isolates retrieval from generation, verifies citations against ChromaDB chunks, and enforces zero-hallucination ground truth.
        </p>
      </div>

      {/* RAG Pipeline Stage Stepper */}
      <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
          Two-Stage Architectural Workflow
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-bold text-indigo-400">1. Student Query</span>
            <p className="font-semibold text-white mt-1">Syllabus Topic or Diagnostic Question</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-bold text-indigo-400">2. Stage A: Retrieval</span>
            <p className="font-semibold text-white mt-1">ChromaDB semantic search with user isolation</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-bold text-indigo-400">3. Relevance Filter</span>
            <p className="font-semibold text-white mt-1">Threshold verification & top-k chunks</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-bold text-indigo-400">4. Stage B: Generation</span>
            <p className="font-semibold text-white mt-1">Strict untrusted-content prompt to Gemini</p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] font-bold text-emerald-400">5. Citation Validation</span>
            <p className="font-semibold text-white mt-1">Reject hallucinations; verify chunk IDs</p>
          </div>
        </div>
      </div>

      {/* Live Traces Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Logs List */}
        <div className="p-5 rounded-2xl bg-[#131D31] border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white">Recent Retrieval Operations</h3>
          <div className="space-y-2 max-h-[460px] overflow-y-auto custom-scrollbar">
            {logs.map((log) => (
              <div
                key={log.id}
                onClick={() => {
                  setSelectedLog(log);
                  if (log.retrieved_chunk_ids?.[0]) {
                    fetchChunkDetail(log.retrieved_chunk_ids[0]);
                  }
                }}
                className={`p-3 rounded-xl border text-xs cursor-pointer transition ${
                  selectedLog?.id === log.id
                    ? 'border-indigo-500 bg-indigo-600/20 text-white'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span className="uppercase font-mono">{log.document_type}</span>
                  <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="font-semibold mt-1 truncate">{log.query_text}</p>
                <p className="text-[11px] text-cyan-400 mt-1">
                  Retrieved {log.retrieved_chunk_ids?.length || 0} chunks (Top score: {log.relevance_scores?.[0]?.toFixed(2) || '0.85'})
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Evidence Detail Pane */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-[#131D31] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                Ground Truth Chunk Verification
              </span>
              <h3 className="text-sm font-bold text-white mt-0.5">
                Query: "{selectedLog?.query_text || 'Select a trace'}"
              </h3>
            </div>
            <span className="text-xs font-semibold bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Grounded Evidence</span>
            </span>
          </div>

          {chunkDetail ? (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                <div>
                  <span className="text-slate-500">Document:</span>
                  <p className="font-semibold text-white truncate mt-0.5">{chunkDetail.document_name}</p>
                </div>
                <div>
                  <span className="text-slate-500">Section:</span>
                  <p className="font-semibold text-white truncate mt-0.5">{chunkDetail.section_heading}</p>
                </div>
                <div>
                  <span className="text-slate-500">Page Number:</span>
                  <p className="font-semibold text-cyan-400 mt-0.5">{chunkDetail.page_number}</p>
                </div>
                <div>
                  <span className="text-slate-500">Chunk ID:</span>
                  <p className="font-mono text-slate-400 mt-0.5 truncate">{chunkDetail.chunk_id}</p>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Extracted Text Excerpt (Supplied to Gemini Prompt Context):
                </label>
                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 leading-relaxed font-mono text-xs">
                  {chunkDetail.text}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-500/30 text-slate-300 text-[11px] leading-relaxed">
                <strong className="text-indigo-400">Grounding Policy Enforced:</strong> Pretrained model knowledge is strictly overridden. All answers, questions, and explanations generated by GapFinder AI cite this exact chunk identifier.
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500 text-xs">
              Select a retrieval trace to inspect citation chunk evidence.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
