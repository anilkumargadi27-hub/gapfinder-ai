import os
import uuid
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import (
    User, StudentProfile, Document, DocumentChunk, Topic, Subtopic,
    PastPaperQuestion, TopicQuestionMapping, TopicMastery, GapReport, GapDetail,
    RevisionPlan, RevisionTask, Quiz, QuizQuestion, QuizAttempt, QuizAnswer
)
from app.services.vector_store import vector_store
from app.services.gap_analysis_service import gap_analysis_service
from app.services.revision_planner_service import revision_planner_service

from app.api.deps import get_current_user
from app.core.security import hash_password

router = APIRouter(prefix="/demo", tags=["Judge Demonstration Mode"])

@router.post("/initialize")
def initialize_demo_workspace(
    db: Session = Depends(get_db)
):
    """Initializes rich demonstration dataset for Database Management Systems (DBMS)."""
    demo_email = "student@demo.com"
    demo_user = db.query(User).filter(User.email == demo_email).first()

    if not demo_user:
        demo_user = User(
            email=demo_email,
            full_name="Alex Rivers (Judge Demo)",
            hashed_password=hash_password("demo123"),
            is_active=True,
            is_demo=True
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)

    return seed_workspace_for_user(demo_user.id, db)

@router.post("/seed-my-account")
def seed_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Initializes rich demonstration dataset for the currently logged-in user."""
    return seed_workspace_for_user(current_user.id, db)

def seed_workspace_for_user(user_id: str, db: Session):
    # 1. Clear existing demo records
    _clear_user_data(user_id, db)

    # 2. Seed profile
    target_date = datetime.now(timezone.utc) + timedelta(days=12)
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user_id).first()
    if not profile:
        profile = StudentProfile(user_id=user_id)
        db.add(profile)
    profile.education_level = "Undergraduate Computer Science"
    profile.target_exam_name = "DBMS University Examination"
    profile.exam_date = target_date
    profile.available_study_days = 12
    profile.daily_study_hours = 2.5
    profile.onboarding_completed = True
    db.commit()

    # 3. Seed original DBMS Study Documents (Syllabus, Notes, Past Paper)
    dbms_syllabus_text = """
Database Management Systems (DBMS) - Official Course Syllabus
Unit 1: Relational Model and Relational Algebra
- Relational data model concepts, domains, tuples, relations, candidate keys, primary keys, and foreign keys.
- Entity-Relationship (ER) modeling, ER-to-relational schema mapping.
- Referential integrity constraints and cascading deletions.

Unit 2: Database Design, Functional Dependencies & Normalization
- Informal design guidelines for relation schemas.
- Functional dependencies (FDs), inference rules (Armstrong's Axioms), and attribute closure.
- Normal forms based on primary keys: First Normal Form (1NF), Second Normal Form (2NF).
- Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF). Lossless join and dependency preservation.

Unit 3: Transaction Management & Concurrency Control
- Transaction concept, states, and ACID properties (Atomicity, Consistency, Isolation, Durability).
- Concurrent execution, serializability, conflict serializability, and precedence graphs.
- Two-Phase Locking (2PL), strict 2PL, and lock conversion.
- Deadlock detection, wait-for graphs, wait-die and wound-wait deadlock prevention schemes.

Unit 4: Indexing, Hashing & Storage Architecture
- File organizations, unordered, ordered, and hashed files.
- Indexing structures for files: primary indexes, clustering indexes, secondary indexes.
- B-trees and B+ trees search, insertion, and deletion algorithms.
"""

    dbms_notes_text = """
Comprehensive Study Notes: Database Management Systems

Section: Relational Data Model & Integrity Constraints
A relation is defined as a subset of the Cartesian product of a list of domains. Each tuple represents an entity or relationship.
Integrity constraints enforce database validity:
1. Key Constraint: Every relation must have a primary key whose values uniquely identify distinct tuples.
2. Entity Integrity: No primary key attribute may contain a null value.
3. Referential Integrity: A foreign key in referencing relation R1 must match a primary key value in referenced relation R2 or be null.
Referential actions on deletion include RESTRICT, CASCADE, and SET NULL.

Section: Functional Dependencies & Normalization (2NF, 3NF, BCNF)
A functional dependency X -> Y holds if whenever two tuples have identical X-values, they must have identical Y-values.
Armstrong's Axioms: Reflexivity (if Y subset of X, then X->Y), Augmentation (if X->Y, then XZ->YZ), Transitivity (if X->Y and Y->Z, then X->Z).
Normal Forms:
- 1NF: Attribute values must be atomic (no multivalued or composite attributes).
- 2NF: The relation is in 1NF and every non-prime attribute is fully functionally dependent on any candidate key (no partial dependencies).
- 3NF: The relation is in 2NF and no non-prime attribute is transitively dependent on any candidate key (for every X -> A, either X is a superkey or A is prime).
- BCNF: For every non-trivial functional dependency X -> A, X must be a superkey. BCNF strictly eliminates all redundancies based on functional dependencies.

Section: Transaction Processing & ACID Properties
A transaction is a logical unit of database processing that includes one or more database access operations.
ACID Properties:
- Atomicity: A transaction is an all-or-nothing unit of work. Handled by recovery management using Write-Ahead Logging (WAL).
- Consistency: Execution of a transaction in isolation preserves database integrity constraints.
- Isolation: Transactions execute concurrently without interference. Enforced by concurrency control subsystem.
- Durability: Once a transaction commits, its updates persist in non-volatile storage despite subsequent system crashes.

Section: Concurrency Control & Deadlock Handling
Concurrent execution without control leads to lost updates, dirty reads (temporary update), and unrepeatable reads.
Conflict Serializability: A schedule S is conflict serializable if it is conflict equivalent to some serial schedule. A precedence graph has cycles if and only if the schedule is non-serializable.
Two-Phase Locking (2PL):
1. Growing phase: Locks are acquired, no locks released.
2. Shrinking phase: Locks are released, no locks acquired.
Strict 2PL guarantees that exclusive locks are held until transaction commits, preventing cascading rollbacks.
Deadlock occurs when two or more transactions are in a simultaneous wait state for locks held by each other.
Deadlock Handling:
- Detection: Maintaining a directed Wait-For Graph (WFG) where vertices are transactions and edges represent wait states. Cycles indicate deadlocks.
- Prevention Schemes:
  * Wait-Die: Non-preemptive. If older requests lock held by younger, older waits; if younger requests lock held by older, younger dies (aborts).
  * Wound-Wait: Preemptive. If older requests lock held by younger, older wounds (preempts) younger; if younger requests lock held by older, younger waits.

Section: Indexing Structures & B+ Trees
Indexes are auxiliary access structures designed to speed up the retrieval of records in response to specific search conditions.
Types of Indexes:
- Primary Index: Ordered file of records on an ordered key field.
- Clustering Index: Ordered file of records on an ordered non-key field.
- Secondary Index: Provides an alternate access path on non-ordering attributes.
B+ Trees:
A balanced search tree of order p where every internal node has between ceil(p/2) and p tree pointers.
All data records or record pointers reside strictly in the leaf nodes, which are linked together in a doubly linked list for fast sequential scans.
"""

    dbms_past_papers_text = """
University Past Examination Papers (2022 - 2024) - DBMS

Paper 2024:
Q1. [10 Marks] Explain 2NF, 3NF, and BCNF with examples. Given relation R(A, B, C, D) with FDs AB->C, C->D, D->A, find candidate keys and determine normal form.
Q2. [8 Marks] What is a deadlock in transaction processing? Explain Wait-Die and Wound-Wait schemes with clear timeline examples.
Q3. [8 Marks] Explain the Four ACID properties and describe how Atomicity is guaranteed through Write-Ahead Logging.
Q4. [10 Marks] Construct a B+ tree of order 4 inserting keys: 5, 15, 25, 35, 45, 55, 65. Show intermediate splits.

Paper 2023:
Q5. [8 Marks] State and prove why Strict Two-Phase Locking (Strict 2PL) prevents cascading aborts.
Q6. [10 Marks] Differentiate between Primary, Clustering, and Secondary Indexes in database storage structures.
Q7. [8 Marks] Given schedule S: r1(X), r2(Y), w1(X), r1(Y), w2(Y). Construct the precedence graph and determine if S is conflict serializable.
Q8. [6 Marks] Define Entity Integrity and Referential Integrity with SQL DDL examples.
"""

    # Create Documents
    doc_syllabus = Document(
        user_id=user_id,
        filename="dbms_syllabus_2026.txt",
        original_name="DBMS_Course_Syllabus.txt",
        document_type="syllabus",
        file_size=len(dbms_syllabus_text.encode('utf-8')),
        mime_type="text/plain",
        file_path="sample_data/dbms_syllabus.txt",
        status="ready",
        page_count=1,
        chunk_count=4
    )
    doc_notes = Document(
        user_id=user_id,
        filename="dbms_study_notes_comprehensive.txt",
        original_name="DBMS_Comprehensive_Notes.txt",
        document_type="notes",
        file_size=len(dbms_notes_text.encode('utf-8')),
        mime_type="text/plain",
        file_path="sample_data/dbms_notes.txt",
        status="ready",
        page_count=1,
        chunk_count=8
    )
    doc_past = Document(
        user_id=user_id,
        filename="dbms_past_papers_2022_2024.txt",
        original_name="DBMS_University_Past_Papers.txt",
        document_type="past_paper",
        file_size=len(dbms_past_papers_text.encode('utf-8')),
        mime_type="text/plain",
        file_path="sample_data/dbms_past_papers.txt",
        status="ready",
        page_count=1,
        chunk_count=6
    )
    db.add_all([doc_syllabus, doc_notes, doc_past])
    db.commit()

    # Create Chunks & Vector Store entries for Notes
    chunks_data = [
        {
            "chunk_id": f"chunk_relational_{user_id}",
            "text": "A relation is defined as a subset of the Cartesian product of a list of domains. Integrity constraints enforce database validity: Key Constraint, Entity Integrity (no null primary keys), and Referential Integrity (foreign keys must match valid primary keys or null). Referential actions include RESTRICT, CASCADE, and SET NULL.",
            "section": "Relational Data Model & Integrity Constraints",
            "page": 1
        },
        {
            "chunk_id": f"chunk_norm_{user_id}",
            "text": "Functional dependencies X -> Y define integrity constraints. Normal Forms: 1NF requires atomic values. 2NF eliminates partial dependencies on candidate keys. 3NF eliminates transitive dependencies (for X->A, X must be superkey or A prime). BCNF requires X to be a superkey for every non-trivial dependency X->A.",
            "section": "Functional Dependencies & Normalization (2NF, 3NF, BCNF)",
            "page": 2
        },
        {
            "chunk_id": f"chunk_acid_{user_id}",
            "text": "ACID properties govern transaction processing: Atomicity guarantees all-or-nothing execution via Write-Ahead Logging. Consistency preserves integrity constraints. Isolation ensures concurrent transactions execute without interference. Durability guarantees committed data survives crashes.",
            "section": "Transaction Processing & ACID Properties",
            "page": 3
        },
        {
            "chunk_id": f"chunk_concurrency_{user_id}",
            "text": "Concurrency Control: Conflict serializability is verified using Precedence Graphs (acyclic indicates serializability). Two-Phase Locking (2PL) has growing and shrinking phases. Strict 2PL holds exclusive locks until commit, preventing cascading rollbacks.",
            "section": "Concurrency Control & Deadlock Handling",
            "page": 4
        },
        {
            "chunk_id": f"chunk_deadlock_{user_id}",
            "text": "Deadlock handling: Wait-For Graph cycles denote deadlocks. Prevention schemes: Wait-Die is non-preemptive where older waits and younger dies; Wound-Wait is preemptive where older wounds (aborts) younger and younger waits.",
            "section": "Concurrency Control & Deadlock Handling",
            "page": 4
        },
        {
            "chunk_id": f"chunk_indexing_{user_id}",
            "text": "Indexing Structures: Primary Index on ordered key, Clustering Index on ordered non-key, Secondary Index on non-ordering field. B+ Trees are balanced search trees where internal nodes store search keys and leaf nodes store data record pointers linked in a doubly linked list.",
            "section": "Indexing Structures & B+ Trees",
            "page": 5
        }
    ]

    db_chunks = []
    vector_chunks = []
    for i, cd in enumerate(chunks_data):
        dc = DocumentChunk(
            user_id=user_id,
            document_id=doc_notes.id,
            chunk_index=i,
            page_number=cd["page"],
            section_heading=cd["section"],
            paragraph_number=i + 1,
            text=cd["text"],
            content_hash=f"hash_{cd['chunk_id']}",
            chroma_id=cd["chunk_id"]
        )
        db_chunks.append(dc)
        vector_chunks.append({
            "chunk_id": cd["chunk_id"],
            "text": cd["text"],
            "page_number": cd["page"],
            "section_heading": cd["section"],
            "paragraph_number": i + 1
        })

    db.bulk_save_objects(db_chunks)
    db.commit()

    # Index in ChromaDB
    vector_store.add_chunks(
        user_id=user_id,
        document_id=doc_notes.id,
        document_type="notes",
        filename="DBMS_Comprehensive_Notes.txt",
        chunks=vector_chunks
    )

    # 4. Seed Topics with varied masteries to illustrate Knowledge Gaps
    topic_configs = [
        ("Relational Data Model & Integrity Constraints", "Unit 1: Relational Model & SQL", 0.65, 0.75, "medium"),
        ("SQL Queries & Aggregations", "Unit 1: Relational Model & SQL", 0.55, 0.85, "strong"),
        ("Functional Dependencies & Normalization (2NF, 3NF, BCNF)", "Unit 2: Database Design & Normalization", 0.90, 0.25, "weak"),
        ("Transaction Processing & ACID Properties", "Unit 3: Transactions & Concurrency", 0.80, 0.90, "strong"),
        ("Concurrency Control & Deadlock Handling", "Unit 3: Transactions & Concurrency", 0.85, 0.33, "weak"),
        ("Indexing Structures & B+ Trees", "Unit 4: Storage & Indexing", 0.75, 0.50, "medium")
    ]

    created_topics = []
    for name, unit, weight, accuracy, mastery in topic_configs:
        t = Topic(
            user_id=user_id,
            name=name,
            unit_name=unit,
            order_index=len(created_topics) + 1,
            description=f"Core syllabus topic covering {name}.",
            source_citation="DBMS_Course_Syllabus.txt",
            material_coverage_status="covered",
            historical_weightage=weight,
            historical_question_count=int(weight * 8),
            current_accuracy=accuracy,
            mastery_status=mastery
        )
        db.add(t)
        db.commit()
        db.refresh(t)
        created_topics.append(t)

        # Seed TopicMastery
        total_att = 4
        correct_cnt = int(total_att * accuracy)
        tm = TopicMastery(
            user_id=user_id,
            topic_id=t.id,
            total_attempted=total_att,
            correct_count=correct_cnt,
            earned_marks=float(correct_cnt),
            total_marks=float(total_att),
            accuracy=accuracy,
            mastery_level=mastery
        )
        db.add(tm)

    db.commit()

    # 5. Seed Past Paper Questions & Mappings
    pp_data = [
        ("Q1", "Explain 2NF, 3NF, and BCNF with examples and determine normal form.", "2024", 10, created_topics[2].id),
        ("Q2", "What is a deadlock in transaction processing? Explain Wait-Die and Wound-Wait schemes.", "2024", 8, created_topics[4].id),
        ("Q3", "Explain the Four ACID properties and describe how Atomicity is guaranteed through WAL.", "2024", 8, created_topics[3].id),
        ("Q4", "Construct a B+ tree of order 4 inserting keys: 5, 15, 25, 35, 45, 55, 65.", "2024", 10, created_topics[5].id),
        ("Q5", "State and prove why Strict Two-Phase Locking (Strict 2PL) prevents cascading aborts.", "2023", 8, created_topics[4].id),
        ("Q6", "Differentiate between Primary, Clustering, and Secondary Indexes in storage.", "2023", 10, created_topics[5].id),
        ("Q7", "Construct the precedence graph and determine if schedule S is conflict serializable.", "2023", 8, created_topics[4].id),
        ("Q8", "Define Entity Integrity and Referential Integrity with SQL DDL examples.", "2022", 6, created_topics[0].id)
    ]

    for qnum, qtext, yr, mrk, tid in pp_data:
        pq = PastPaperQuestion(
            user_id=user_id,
            document_id=doc_past.id,
            question_number=qnum,
            question_text=qtext,
            year=yr,
            marks=mrk,
            is_repeated=False
        )
        db.add(pq)
        db.commit()
        db.refresh(pq)

        mapping = TopicQuestionMapping(
            topic_id=tid,
            past_paper_question_id=pq.id,
            confidence_score=0.92,
            mapped_by="semantic_rag",
            citation_excerpt=qtext
        )
        db.add(mapping)

    db.commit()

    # 6. Seed a prior diagnostic Quiz Attempt showing realistic performance
    quiz = Quiz(
        user_id=user_id,
        title="Baseline Diagnostic Assessment — DBMS",
        scope_type="full_syllabus",
        question_count=6,
        time_limit_minutes=15,
        status="completed"
    )
    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    attempt = QuizAttempt(
        quiz_id=quiz.id,
        user_id=user_id,
        score=3.5,
        total_possible_score=6.0,
        accuracy_percentage=58.3,
        duration_seconds=540,
        completed_at=datetime.now(timezone.utc) - timedelta(days=2)
    )
    db.add(attempt)
    db.commit()

    # 7. Generate fresh Gap Report & Revision Plan
    gap_rep = gap_analysis_service.calculate_gap_report(user_id=user_id, db=db)
    rev_plan = revision_planner_service.generate_revision_plan(user_id=user_id, db=db)

    return {
        "status": "success",
        "message": "Demo workspace successfully initialized with DBMS curriculum, past papers, diagnostic baseline, gap diagnosis, and adaptive revision plan.",
        "user_id": user_id,
        "topics_count": len(created_topics),
        "gap_report_id": gap_rep.id,
        "revision_plan_id": rev_plan.id
    }

@router.post("/reset")
def reset_demo_workspace(
    db: Session = Depends(get_db)
):
    """Resets only the demo user's data to a clean initial state."""
    demo_email = "student@demo.com"
    demo_user = db.query(User).filter(User.email == demo_email).first()
    if not demo_user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Demo user not found")

    _clear_user_data(demo_user.id, db)
    return initialize_demo_workspace(db=db)

def _clear_user_data(user_id: str, db: Session):
    """Safely removes user-specific data from relational and vector storage."""
    vector_store.reset_user_chunks(user_id)

    # Delete relational records safely using explicit ID filters
    db.query(QuizAnswer).filter(QuizAnswer.user_id == user_id).delete(synchronize_session=False)
    db.query(QuizAttempt).filter(QuizAttempt.user_id == user_id).delete(synchronize_session=False)

    quiz_ids = [q[0] for q in db.query(Quiz.id).filter(Quiz.user_id == user_id).all()]
    if quiz_ids:
        db.query(QuizQuestion).filter(QuizQuestion.quiz_id.in_(quiz_ids)).delete(synchronize_session=False)
    db.query(Quiz).filter(Quiz.user_id == user_id).delete(synchronize_session=False)

    plan_ids = [p[0] for p in db.query(RevisionPlan.id).filter(RevisionPlan.user_id == user_id).all()]
    if plan_ids:
        db.query(RevisionTask).filter(RevisionTask.revision_plan_id.in_(plan_ids)).delete(synchronize_session=False)
    db.query(RevisionPlan).filter(RevisionPlan.user_id == user_id).delete(synchronize_session=False)

    report_ids = [r[0] for r in db.query(GapReport.id).filter(GapReport.user_id == user_id).all()]
    if report_ids:
        db.query(GapDetail).filter(GapDetail.gap_report_id.in_(report_ids)).delete(synchronize_session=False)
    db.query(GapReport).filter(GapReport.user_id == user_id).delete(synchronize_session=False)

    db.query(TopicMastery).filter(TopicMastery.user_id == user_id).delete(synchronize_session=False)

    topic_ids = [t[0] for t in db.query(Topic.id).filter(Topic.user_id == user_id).all()]
    if topic_ids:
        db.query(Subtopic).filter(Subtopic.topic_id.in_(topic_ids)).delete(synchronize_session=False)
        db.query(TopicQuestionMapping).filter(TopicQuestionMapping.topic_id.in_(topic_ids)).delete(synchronize_session=False)
    db.query(PastPaperQuestion).filter(PastPaperQuestion.user_id == user_id).delete(synchronize_session=False)
    db.query(Topic).filter(Topic.user_id == user_id).delete(synchronize_session=False)

    db.query(DocumentChunk).filter(DocumentChunk.user_id == user_id).delete(synchronize_session=False)
    db.query(Document).filter(Document.user_id == user_id).delete(synchronize_session=False)
    db.commit()
