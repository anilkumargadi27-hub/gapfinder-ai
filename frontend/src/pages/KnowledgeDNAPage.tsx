import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dna,
  ZoomIn,
  ZoomOut,
  Maximize2,
  HelpCircle,
  Sparkles,
  BookOpen,
  ArrowRight,
  List
} from 'lucide-react';
import api from '../services/api';
import { Topic } from '../types';

export const KnowledgeDNAPage: React.FC = () => {
  const navigate = useNavigate();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [viewMode, setViewMode] = useState<'network' | 'table'>('network');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const res = await api.get('/syllabus/topics');
      setTopics(res.data);
      if (res.data.length > 0) {
        setSelectedTopic(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to load topics:', err);
    } finally {
      setLoading(false);
    }
  };

  const getNodeColor = (status: string) => {
    switch (status) {
      case 'weak':
        return '#EF4444'; // Red
      case 'medium':
        return '#F59E0B'; // Amber
      case 'strong':
        return '#22C55E'; // Green
      default:
        return '#64748B'; // Grey
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Pre-calculated orbital layout coordinates for nodes
  const centerX = 360;
  const centerY = 240;
  const radius = 170;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              Hackathon Differentiator
            </span>
            <span className="text-xs text-slate-400 font-mono">Interactive Knowledge DNA</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">Knowledge DNA Visualization</h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual network representing syllabus concepts as connected nodes. Node color indicates mastery; node size reflects examination importance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === 'network' ? 'table' : 'network')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
          >
            <List className="w-3.5 h-3.5" />
            <span>{viewMode === 'network' ? 'Accessible Table View' : 'Interactive Graph'}</span>
          </button>
        </div>
      </div>

      {viewMode === 'network' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Interactive SVG Network Pane */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#131D31] border border-slate-800 relative flex flex-col items-center justify-center min-h-[480px] overflow-hidden">
            {/* Zoom Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1.5 rounded-xl z-10">
              <button
                onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.15))}
                className="p-1 text-slate-400 hover:text-white rounded"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono text-slate-300 px-1">{Math.round(zoomLevel * 100)}%</span>
              <button
                onClick={() => setZoomLevel((z) => Math.min(1.4, z + 0.15))}
                className="p-1 text-slate-400 hover:text-white rounded"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            {/* SVG Canvas */}
            <svg
              className="w-full h-[440px] cursor-grab active:cursor-grabbing"
              viewBox="0 0 720 480"
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center' }}
            >
              <defs>
                <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx={centerX} cy={centerY} r={radius + 30} fill="url(#centerGlow)" />

              {/* Central Knowledge Hub */}
              <circle cx={centerX} cy={centerY} r={32} fill="#1E293B" stroke="#6366F1" strokeWidth={2} />
              <text
                x={centerX}
                y={centerY + 4}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={11}
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                DBMS
              </text>

              {/* Connecting Edges and Topic Nodes */}
              {topics.map((t, i) => {
                const angle = (i / Math.max(1, topics.length)) * 2 * Math.PI;
                const nodeX = centerX + radius * Math.cos(angle);
                const nodeY = centerY + radius * Math.sin(angle);
                const nodeSize = 18 + t.historical_weightage * 16;
                const color = getNodeColor(t.mastery_status);
                const isSelected = selectedTopic?.id === t.id;

                return (
                  <g key={t.id} onClick={() => setSelectedTopic(t)} className="cursor-pointer group">
                    {/* Edge line */}
                    <line
                      x1={centerX}
                      y1={centerY}
                      x2={nodeX}
                      y2={nodeY}
                      stroke={isSelected ? '#06B6D4' : '#334155'}
                      strokeWidth={isSelected ? 2 : 1}
                      strokeDasharray={t.mastery_status === 'unassessed' ? '4 4' : 'none'}
                    />

                    {/* Node circle */}
                    <circle
                      cx={nodeX}
                      cy={nodeY}
                      r={nodeSize}
                      fill="#0F172A"
                      stroke={color}
                      strokeWidth={isSelected ? 4 : 2.5}
                      className="transition-all duration-200 group-hover:scale-110"
                    />

                    {/* Inner glowing core */}
                    <circle cx={nodeX} cy={nodeY} r={nodeSize * 0.4} fill={color} opacity={0.6} />

                    {/* Node Label */}
                    <text
                      x={nodeX}
                      y={nodeY + nodeSize + 14}
                      textAnchor="middle"
                      fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                      fontSize={10}
                      fontWeight={isSelected ? 'bold' : 'normal'}
                      fontFamily="sans-serif"
                    >
                      {t.name.length > 18 ? t.name.substring(0, 16) + '...' : t.name}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 flex items-center gap-3 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl text-[11px]">
              <span className="flex items-center gap-1.5 text-red-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Weak (&lt;50%)
              </span>
              <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Medium (50-79%)
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Strong (&gt;=80%)
              </span>
              <span className="flex items-center gap-1.5 text-slate-400 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-500" /> Unassessed
              </span>
            </div>
          </div>

          {/* Selected Node Details Pane */}
          {selectedTopic && (
            <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {selectedTopic.unit_name}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">{selectedTopic.name}</h3>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{selectedTopic.description}</p>

                <div className="mt-4 space-y-2.5 pt-4 border-t border-slate-800 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mastery Classification:</span>
                    <strong
                      className={`uppercase text-[11px] ${
                        selectedTopic.mastery_status === 'weak'
                          ? 'text-red-400'
                          : selectedTopic.mastery_status === 'medium'
                          ? 'text-amber-400'
                          : selectedTopic.mastery_status === 'strong'
                          ? 'text-emerald-400'
                          : 'text-slate-400'
                      }`}
                    >
                      {selectedTopic.mastery_status}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Diagnostic Accuracy:</span>
                    <strong className="text-white font-mono">{Math.round(selectedTopic.current_accuracy * 100)}%</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Exam Importance:</span>
                    <strong className="text-cyan-400 font-mono">
                      {Math.round(selectedTopic.historical_weightage * 100)}% Weightage
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Material Coverage:</span>
                    <span className="text-emerald-400 font-semibold capitalize">
                      {selectedTopic.material_coverage_status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-800">
                <button
                  onClick={() => navigate('/assessment')}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-md flex items-center justify-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Start Targeted Diagnostic</span>
                </button>
                <button
                  onClick={() => navigate('/tutor')}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                >
                  Explain Concept with Tutor
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Accessible Table Alternative */
        <div className="rounded-2xl bg-[#131D31] border border-slate-800 overflow-hidden">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900/80 text-[11px] uppercase font-bold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-4">Topic Name</th>
                <th className="p-4">Unit</th>
                <th className="p-4">Mastery</th>
                <th className="p-4">Accuracy</th>
                <th className="p-4">Exam Weight</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {topics.map((t) => (
                <tr key={t.id} className="hover:bg-slate-900/40">
                  <td className="p-4 font-bold text-white">{t.name}</td>
                  <td className="p-4 text-slate-400">{t.unit_name}</td>
                  <td className="p-4">
                    <span
                      className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded ${
                        t.mastery_status === 'weak'
                          ? 'bg-red-500/20 text-red-300'
                          : t.mastery_status === 'medium'
                          ? 'bg-amber-500/20 text-amber-300'
                          : t.mastery_status === 'strong'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {t.mastery_status}
                    </span>
                  </td>
                  <td className="p-4 font-mono font-bold text-white">{Math.round(t.current_accuracy * 100)}%</td>
                  <td className="p-4 font-mono text-cyan-400">{Math.round(t.historical_weightage * 100)}%</td>
                  <td className="p-4">
                    <button
                      onClick={() => navigate('/assessment')}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      Diagnose &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
