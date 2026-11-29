import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Send,
  FileText,
  AlertCircle,
  HelpCircle,
  MessageSquare,
  BookOpen
} from 'lucide-react';
import api from '../services/api';
import { CitationItem, Topic } from '../types';

const renderFormattedText = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="text-white font-semibold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

export const TutorPage: React.FC = () => {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string; citations?: CitationItem[]; is_grounded?: boolean }>>([
    {
      sender: 'assistant',
      text: "Hello! I am your source-grounded AI Study Tutor. Ask me any question regarding your syllabus or notes. I strictly cite your uploaded documents and do not hallucinate external internet answers.",
      is_grounded: true
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const res = await api.get('/syllabus/topics');
      setTopics(res.data);
    } catch (err) {
      console.error('Failed to load topics:', err);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userQuery = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userQuery }]);
    setLoading(true);

    try {
      const res = await api.post('/tutor/chat', {
        message: userQuery,
        topic_id: selectedTopicId || undefined,
        session_id: sessionId || undefined
      });
      setSessionId(res.data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: res.data.message,
          citations: res.data.citations,
          is_grounded: res.data.is_grounded
        }
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: "An error occurred while generating grounded response. Please ensure backend services are active.",
          is_grounded: false
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-7rem)] flex flex-col max-w-5xl mx-auto font-sans">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <span>Grounded AI Study Tutor</span>
          </h1>
          <p className="text-xs text-slate-400">Strictly answers using your uploaded study material evidence.</p>
        </div>

        {/* Topic filter */}
        <select
          value={selectedTopicId}
          onChange={(e) => setSelectedTopicId(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-xs text-slate-200 px-3 py-1.5 rounded-xl focus:outline-none focus:border-indigo-500"
        >
          <option value="">All Topics (Auto-Detect Context)</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 custom-scrollbar">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`p-4 rounded-2xl max-w-2xl text-xs leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-sm'
                  : 'bg-[#131D31] text-slate-200 border border-slate-800 rounded-bl-sm space-y-2'
              }`}
            >
              <p className="whitespace-pre-wrap">{renderFormattedText(m.text)}</p>

              {/* Citations block */}
              {m.citations && m.citations.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    Verified Source Citations:
                  </span>
                  {m.citations.map((c, ci) => (
                    <div key={ci} className="p-2 rounded bg-slate-900/80 border border-slate-800 text-[11px] text-slate-300">
                      <div className="flex items-center justify-between text-slate-400 text-[10px]">
                        <span>{c.document_name} • Section: {c.section_heading}</span>
                        <span>Page {c.page_number}</span>
                      </div>
                      <p className="mt-1 italic text-slate-300">"{c.text_excerpt}"</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span>Retrieving factual evidence from study notes...</span>
          </div>
        )}
      </div>

      {/* Input box */}
      <div className="p-3 bg-[#131D31] border border-slate-800 rounded-2xl flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask a question about your study material (e.g. 'Explain 2NF vs 3NF', 'What are ACID properties?')"
          className="flex-1 bg-transparent border-none text-xs text-white placeholder-slate-500 focus:outline-none px-2"
        />
        <button
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
