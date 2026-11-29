import React, { useState, useEffect } from 'react';
import {
  Upload,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Sparkles,
  BookOpen
} from 'lucide-react';
import api from '../services/api';
import { DocumentItem } from '../types';

export const MaterialsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [docType, setDocType] = useState<'syllabus' | 'notes' | 'past_paper'>('notes');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const res = await api.get('/documents');
      setDocuments(res.data);
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', docType);

    try {
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (docType === 'syllabus') {
        setUploadSuccess('Syllabus uploaded and topics successfully parsed into the curriculum! You can now start your Diagnostic Assessment.');
      } else {
        setUploadSuccess(`${file.name} uploaded and indexed successfully.`);
      }
      await fetchDocuments();
    } catch (err: any) {
      setUploadError(err.response?.data?.detail || 'Document upload or extraction failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this document? Associated vector chunks will be invalidated.")) {
      return;
    }
    try {
      await api.delete(`/documents/${id}`);
      setDocuments((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      alert('Failed to delete document.');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Study Material Management</h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload your course syllabus, textbook notes, and past examination papers. Chunks are embedded and indexed in ChromaDB.
        </p>
      </div>

      {/* Upload Box */}
      <div className="p-6 rounded-2xl bg-[#131D31] border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Upload New Document</h3>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-400">Select Document Category:</span>
          {(['syllabus', 'notes', 'past_paper'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setDocType(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                docType === t
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {t === 'past_paper' ? 'Past Examination Paper' : t === 'notes' ? 'Study Material / Notes' : 'Syllabus'}
            </button>
          ))}
        </div>

        <div className="border-2 border-dashed border-slate-700/80 hover:border-indigo-500/60 rounded-xl p-8 text-center transition bg-slate-900/40">
          <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-white">Choose a PDF or TXT document</p>
          <p className="text-xs text-slate-500 mt-1">Accepts digital PDFs and plain text lecture notes up to 35 MB</p>

          <label className="mt-4 inline-block px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shadow-md transition">
            <span>{uploading ? 'Parsing & Indexing...' : 'Browse File'}</span>
            <input
              type="file"
              accept=".pdf,.txt"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {uploadError && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        {uploadSuccess && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
            <button
              onClick={() => (window.location.href = '/assessment')}
              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] ml-2 shrink-0"
            >
              Start Diagnostic
            </button>
          </div>
        )}
      </div>

      {/* Uploaded Documents List */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white">Indexed Documents ({documents.length})</h3>

        {documents.map((doc) => (
          <div
            key={doc.id}
            className="p-4 rounded-xl bg-[#131D31] border border-slate-800 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 truncate">
              <div className="p-2.5 rounded-lg bg-slate-800 text-indigo-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-white truncate">{doc.original_name}</h4>
                  <span className="text-[10px] uppercase font-bold bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                    {doc.document_type}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {doc.page_count} pages • {doc.chunk_count} ChromaDB chunks • {(doc.file_size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Ready</span>
              </span>
              <button
                onClick={() => handleDelete(doc.id)}
                className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                title="Delete document"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
