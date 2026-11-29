# Tasks & Implementation Status — GapFinder AI

## Phase 1: Architecture, Environment & Project Setup
- [x] Create project directory structure (`frontend/`, `backend/`, `storage/`, `sample_data/`, `scripts/`, `docs/`)
- [x] Author `implementation_plan.md`, `TASKS.md`, `.gitignore`, `.env.example`, `docker-compose.yml`
- [ ] Install and verify Python backend packages (`fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`, `chromadb`, `pymupdf`, `google-genai`)
- [ ] Initialize React + TypeScript + Vite frontend with Tailwind CSS and UI icons

## Phase 2: Database, Authentication & Demo Account
- [ ] Implement SQLAlchemy ORM models with normalized schemas and indexes
- [ ] Implement JWT authentication, password hashing, and user profile management
- [ ] Seed default demo account (`student@demo.com` / `demo123`) and isolation checks
- [ ] Expose `/api/auth/register`, `/api/auth/login`, `/api/auth/me`

## Phase 3: Document Ingestion, Chunking & Vector Storage
- [ ] Implement file upload validator (PDF, TXT) with secure naming and storage
- [ ] Implement PyMuPDF and TXT text extraction preserving page, section, and line offsets
- [ ] Implement sentence/paragraph-aware chunking (500-800 chars, ~100 overlap)
- [ ] Implement ChromaDB persistent vector collection with strict user-id isolation
- [ ] Expose `/api/documents/upload`, `/api/documents`, `/api/documents/{id}/status`, `DELETE /api/documents/{id}`

## Phase 4: Syllabus Mapping & Past-Paper Exam Intelligence
- [ ] Implement hierarchical syllabus topic extraction (Subject -> Unit -> Topic -> Subtopic)
- [ ] Implement past-paper question extraction (question text, marks, year)
- [ ] Implement semantic topic-to-exam question mapping and historical frequency/weightage calculation
- [ ] Expose `/api/syllabus/analyze`, `/api/syllabus/topics`, `/api/exams/analyze`, `/api/exams/weightage`

## Phase 5: Strict Two-Stage RAG & Grounded Generation
- [ ] Implement Stage A independent retrieval service with relevance scoring and citation metadata
- [ ] Implement Stage B generation service with strict untrusted-content system prompt
- [ ] Implement Pydantic schema validation and citation verification against retrieved chunks
- [ ] Implement graceful fallback when evidence is insufficient
- [ ] Expose `/api/rag/evidence/{output_id}` and inspector metadata

## Phase 6: Diagnostic Assessment & Answer Evaluation
- [ ] Implement grounded diagnostic quiz generator (MCQ and short answer)
- [ ] Secure answer masking on the backend until submission
- [ ] Implement deterministic MCQ grading and rubric-based short-answer evaluation
- [ ] Expose `/api/diagnostic/generate`, `/api/diagnostic/{id}`, `/api/diagnostic/{id}/submit`, `/api/diagnostic/attempts`

## Phase 7: Knowledge Gap Analysis & Misconception Detector
- [ ] Calculate topic accuracy: Earned Marks / Available Marks
- [ ] Implement classification thresholds: Weak (<50%), Medium (50-79%), Strong (>=80%), Not Assessed
- [ ] Implement Gap Severity algorithm: Knowledge Deficit * Historical Exam Weightage
- [ ] Implement Misconception Detector categorizing errors with cited evidence
- [ ] Expose `/api/gaps/report` and `/api/gaps/topic/{id}`

## Phase 8: Adaptive Revision Planner & Reassessment
- [ ] Implement deterministic time-budget revision scheduler based on exam date and daily hours
- [ ] Implement automatic plan adaptation: recalculate priorities and adjust task allocations after retests
- [ ] Expose `/api/revision/generate`, `/api/revision/current`, `PATCH /api/revision/tasks/{id}`, `/api/revision/regenerate`

## Phase 9: Grounded AI Tutor & Evidence Viewer
- [ ] Implement source-grounded chat service rejecting queries outside uploaded context
- [ ] Implement document passage highlighter and citation linking
- [ ] Expose `/api/tutor/chat` and `/api/tutor/history`

## Phase 10: Intelligent Frontend Dashboard & Pages
- [ ] Build Landing Page with interactive preview and problem-solution contrast
- [ ] Build Onboarding Wizard (profile, exam date, daily hours, material upload)
- [ ] Build Navigation Sidebar and Header with exam countdown
- [ ] Build Dashboard with donut chart, bar chart, mastery heatmap, and daily AI insight
- [ ] Build Knowledge Gap Report (hero screen) with priority cards and treatment recommendations
- [ ] Build Exam Intelligence view with historical question mapping
- [ ] Build Syllabus Explorer with expandable tree and missing material warnings
- [ ] Build Diagnostic Assessment runner with progress bar, question palette, and timer
- [ ] Build Adaptive Revision Planner with daily schedule, weekly calendar, and checkboxes
- [ ] Build AI Study Tutor chat with markdown and citation cards
- [ ] Build Progress Analytics with before-and-after comparison

## Phase 11: Differentiators (Knowledge DNA, RAG Inspector & Judge Demo)
- [ ] Build interactive Knowledge DNA network visualization with zoom, pan, and colored mastery nodes
- [ ] Build RAG Inspector transparency panel (Query -> Search -> Chunks -> Grounding -> Output)
- [ ] Pre-package original DBMS study materials, past papers, syllabus, and demo assessments
- [ ] Build one-click Judge Demo login and isolated workspace reset

## Phase 12: End-to-End Verification, Tests & Startup Scripts
- [ ] Write backend unit & integration tests (`pytest`) covering auth, RAG, gaps, and revision planning
- [ ] Verify complete end-to-end user workflow
- [ ] Create one-click startup scripts (`run_dev.ps1`, `run_dev.bat`) and comprehensive `README.md`
