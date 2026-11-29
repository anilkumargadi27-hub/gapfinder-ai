# Implementation Plan — GapFinder AI

## 1. Overview
**GapFinder AI — Find What the Student Doesn't Know**
Tagline: *Discover Your Gaps. Master Your Knowledge.*

GapFinder AI acts as an AI "Study Doctor" for students preparing for high-stakes examinations. Rather than waiting for students to ask questions or treating all topics equally, GapFinder AI implements the complete closed-loop diagnostic learning cycle:
`Upload Study Material -> Syllabus & Exam Intelligence Mapping -> Grounded Diagnostic Assessment -> Knowledge Gap & Misconception Diagnosis -> Adaptive Revision Plan -> Targeted Reassessment -> Updated Plan`.

---

## 2. Architecture & Modules
- **Backend**: FastAPI (Python 3.12), SQLite (SQLAlchemy 2.0 async/sync ORM), Alembic migrations, JWT Authentication, Passlib/Bcrypt.
- **AI & RAG Pipeline**:
  - Independent **Stage A (Retrieval)**: ChromaDB vector search + semantic similarity + user/doc isolation + thresholding + citation metadata.
  - Independent **Stage B (Grounded Generation)**: Google GenAI SDK (configurable Gemini model), strict Pydantic schema validation, hallucination checking against source chunks.
- **Engines**:
  - `Document Ingestion Engine`: PyMuPDF / TXT parsing, section-aware overlapping chunker (500-800 chars, ~100 overlap), metadata preservation.
  - `Syllabus Explorer Engine`: Hierarchical syllabus structuring (Subject -> Unit -> Topic -> Subtopic), study material coverage audit.
  - `Exam Intelligence Engine`: Past-paper question extraction and semantic mapping to syllabus topics, topic weightage calculation, historical frequency.
  - `Diagnostic Assessment Engine`: Grounded MCQ and short-answer generation with rubric and citations, secure answer masking.
  - `Answer Evaluation & Misconception Detector`: Deterministic MCQ + rubric-based short-answer grading, misconception classification.
  - `Knowledge Gap Diagnostic Engine`: Weak (<50%), Medium (50-79%), Strong (>=80%), Unassessed prioritization, gap severity formula.
  - `Adaptive Revision Planner`: Deterministic daily time-budget scheduler, dynamic task reallocation upon reassessment score changes.
  - `Grounded AI Tutor`: Source-grounded interactive Q&A with direct citation evidence linking.
- **Frontend**:
  - React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Framer Motion, Recharts, TanStack Query.
  - Features: Overview Dashboard, Knowledge Gap Report (Hero feature), Knowledge DNA interactive graph, Exam Intelligence, Syllabus Explorer, Assessment Test Runner, Revision Planner, RAG Inspector, AI Tutor, Evidence Viewer, Progress Analytics, Judge Demo Mode.
- **Sample Data & Demo Mode**:
  - Preloaded comprehensive Database Management Systems (DBMS) package:
    - Sample Syllabus (4 units: Relational Model, SQL & Normalization, Transactions & Concurrency, Indexing & Storage)
    - Comprehensive Study Notes
    - Past Examination Papers (2022-2025 style)
    - Grounded Diagnostic Questions & pre-computed demo profile
    - Reset Demo Workspace capability.
