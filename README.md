# GapFinder AI — Find What the Student Doesn't Know

> **Tagline**: *Discover Your Gaps. Master Your Knowledge.*  
> **Hackathon Track**: AI in Education / Knowledge Discovery (Hackathon 2026)  
> **Status**: Full-Stack Working System (10/10 Tests Passed)

---

## 1. Executive Summary & Problem Statement

Students frequently revise everything equally. They waste valuable study time reviewing familiar concepts while remaining unaware of critical blind spots. Traditional conversational AI assistants passively wait for students to ask questions—**but students cannot ask about knowledge gaps they do not know exist**.

**GapFinder AI acts as a Study Doctor.** Instead of generic chatbot banter, it runs a clinical diagnostic workflow:
1. Ingests curriculum materials (Syllabus, Textbook Notes, Past Examination Papers).
2. Maps curriculum topics to historical examination weightages.
3. Generates grounded diagnostic assessments exclusively from uploaded sources.
4. Diagnoses granular knowledge gaps (`Weak <50%`, `Medium 50-79%`, `Strong >=80%`, `Not Assessed`).
5. Calculates deterministic **Revision Priority** based on Knowledge Deficit and Exam Weightage.
6. Builds and dynamically adapts a daily time-budgeted revision plan.

---

## 2. The Mandatory 7-Stage Learning Cycle

```
[1. Upload Study Materials]
         ↓
[2. Syllabus & Exam Mapping]
         ↓
[3. Grounded Diagnostic Assessment]
         ↓
[4. Knowledge Gap Report (Hero Output)]
         ↓
[5. Personalized Revision Plan]
         ↓
[6. Targeted Reassessment]
         ↓
[7. Dynamic Plan Adaptation]
```

---

## 3. Core Mathematical Formulations

### A. Topic Accuracy & Knowledge Deficit
$$\text{Topic Accuracy} = \frac{\text{Correct Points Earned in Topic}}{\text{Total Possible Points in Topic}}$$

$$\text{Knowledge Deficit} = 1.0 - \text{Topic Accuracy} \quad (\text{Default } 1.0 \text{ if Not Assessed})$$

### B. Exam Topic Weightage
$$\text{Weightage}(T) = \frac{\text{Questions on Topic } T \text{ in Past Papers}}{\text{Total Analyzed Past Paper Questions}}$$
*(A minimum baseline weight of 0.20 is preserved for curriculum topics not explicitly observed in past papers).*

### C. Deterministic Revision Priority
$$\text{Revision Priority} = \text{round}\Big(\text{Knowledge Deficit} \times \text{Weightage}(T), \, 3\Big)$$

Topics with higher historical exam frequency and lower student diagnostic accuracy receive the highest revision priority in the daily schedule.

### D. Daily Time-Budget Scheduler
Given student daily study hours $H$:
$$\text{Max Daily Minutes} = H \times 60$$
Tasks are allocated sequentially by descending Revision Priority until the daily budget is filled, ensuring realistic, fatigue-free study sessions.

---

## 4. Strict Two-Stage RAG Pipeline Architecture

GapFinder AI enforces strict separation between retrieval and synthesis to prevent hallucinations:

```
User Query / Topic Diagnosis
              ↓
  [ Stage A: Scoped Retrieval ]
   - ChromaDB Persistent Vector Store
   - Cosine Similarity Filtering (Threshold >= 0.35)
   - User-ID Tenant Isolation
   - Strict Context Sufficiency Gate
              ↓
  [ Stage B: Grounded Synthesis ]
   - Strict Anti-Hallucination Grounding Prompt
   - Official Google GenAI SDK (Gemini 2.5 Flash)
   - Deterministic Fallback Synthesizer for Offline Demonstration
   - Citation Validator: Every citation must match retrieved chunk_id
   - Insufficient Context Rejection ("Not covered in uploaded materials")
```

---

## 5. Technology Stack

- **Frontend**:
  - React 19, TypeScript, Vite
  - Tailwind CSS v4, Lucide React icons, Framer Motion
  - Recharts (Donut mastery, topic accuracy bars, score history)
  - Interactive SVG Knowledge DNA Network
  - Axios with JWT Interceptors, TanStack React Query
- **Backend**:
  - Python 3.12 / 3.11, FastAPI, Uvicorn
  - SQLAlchemy 2.0 ORM with 21 normalized relational models
  - SQLite persistent storage (`storage/gapfinder.db`)
  - ChromaDB persistent vector database (`storage/chroma_db`)
  - Pure-Python `pypdf` extraction (zero native DLL dependencies)
  - Google GenAI SDK with fallback deterministic embeddings (768-dim)
  - Pytest test suite with TestClient
- **Security & Multi-Tenancy**:
  - Bcrypt password hashing
  - JWT Bearer Authentication with 24-hour expiration
  - Multi-tenant data isolation per `user_id`

---

## 6. Preloaded Demo Account & Judge 1-Click Access

To facilitate hackathon evaluation, a complete Computer Science Database Management Systems (DBMS) curriculum is preloaded:

- **Email**: `student@demo.com`
- **Password**: `demo123`
- **Quick Access**: Click the **"Try Judge Demo (1-Click)"** button on the Login page or Landing page.
- **Judge Reset**: Click the **"Reset Demo DBMS Workspace"** banner at the top of the application to restore clean initial assessment state anytime.

---

## 7. Windows PowerShell Quick Start Guide

### Step 1: Clone and Navigate to Directory
```powershell
cd C:\Users\DELL\.gemini\antigravity\scratch\gapfinder-ai
```

### Step 2: One-Click Startup (Recommended)
```powershell
.\run_dev.ps1
```
*Or double-click `run_dev.bat`.*

### Step 3: Manual Startup (Alternative)

**Terminal 1 — Backend:**
```powershell
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

**Terminal 2 — Frontend:**
```powershell
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

**Access URLs:**
- **Web Application**: [http://localhost:5173](http://localhost:5173)
- **API Documentation (Swagger UI)**: [http://localhost:8000/api/docs](http://localhost:8000/api/docs)
- **Health Check**: [http://localhost:8000/api/health](http://localhost:8000/api/health)

---

## 8. Verification & Automated Test Suite

Run the full automated test suite:
```powershell
cd backend
python -m pytest tests -v
```

### Test Results Summary (10/10 Passed)
| Test | Status | Description |
|------|--------|-------------|
| `test_health_check` | **PASSED** | Service readiness and version verification |
| `test_demo_login_credentials` | **PASSED** | Demo account authentication validation |
| `test_user_registration_and_isolation` | **PASSED** | Multi-tenant user isolation and duplicate rejection |
| `test_authenticated_me_endpoint` | **PASSED** | JWT token authorization verification |
| `test_mandatory_end_to_end_cycle` | **PASSED** | Full 7-stage learning cycle validation |
| `test_classification_thresholds_and_priority_formula` | **PASSED** | 50% and 80% boundary checks & priority math |
| `test_daily_time_budget_enforcement` | **PASSED** | Strict daily study hour constraint validation |
| `test_unauthorized_access_blocked` | **PASSED** | Protection on sensitive document endpoints |
| `test_insufficient_context_rejection` | **PASSED** | Anti-hallucination rejection when evidence is empty |
| `test_citation_validation` | **PASSED** | Elimination of unretrieved or fabricated chunk IDs |

---

## 9. Feature Tour

1. **Product Landing Page (`/landing`)**:
   - Headline: *Find What You Don't Know.*
   - Contrast table: Traditional Question Answering vs. Clinical Knowledge Gap Diagnosis.
   - Interactive 7-step learning cycle preview.
2. **Intelligent Dashboard (`/dashboard`)**:
   - Overall mastery score and Donut chart.
   - Topic mastery bar chart categorized into Weak, Medium, and Strong.
   - Evidence-grounded Daily AI Insight.
   - Today's prioritized revision tasks with completion checkmarks.
3. **Knowledge Gap Report (`/gaps`) — [Hero Feature]**:
   - Clinical cards displaying Knowledge Deficit, Historical Weightage, and calculated Revision Priority.
   - Clinical Diagnosis Summary and Prescribed Treatment.
   - Detected Misconception Tags.
   - Direct "Start Practice" and "Ask AI Tutor" deep-links.
4. **Knowledge DNA Graph (`/knowledge-dna`)**:
   - Interactive SVG node network showing the student's mastery topology.
   - Color coded: Red (`Weak`), Amber (`Medium`), Green (`Strong`), Grey (`Unassessed`).
   - Node radius dynamically scaled by examination weightage.
   - Accessible table view toggle.
5. **Exam Intelligence (`/exams`)**:
   - Historical weightage distribution.
   - Semantic mapping table linking past-paper exam questions to curriculum topics with cosine similarity scores.
6. **Diagnostic Assessment Runner (`/diagnostic`)**:
   - MCQ and short-answer test runner.
   - Instant scoring against rubric, mistake explanations, and immediate plan adaptation prompt.
7. **Adaptive Revision Planner (`/revision`)**:
   - Daily schedule honoring student's daily hour budget.
   - Dynamic adaptation audit log showing task changes when re-tested.
8. **RAG Inspector (`/rag-inspector`)**:
   - 5-stage live transparency pipeline showing raw query, retrieved chunks, similarity scores, grounding status, and validated citations.
9. **AI Study Tutor (`/tutor`)**:
   - Conversational assistant strictly constrained to uploaded study material with inline chunk citations.

---

## 10. Multi-Subject Scalability & Future Roadmap

- **PostgreSQL / pgvector Migration**: Ready for production via clean SQLAlchemy abstraction.
- **Teacher & Institution Dashboards**: Aggregate cohort gap heatmaps and class-wide misconception clustering.
- **Spaced Repetition & Flashcards**: Long-term retention tracking with SM-2 algorithm.

---
*Built for the 2026 AI Hackathon.*
