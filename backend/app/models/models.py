import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON, Index
)
from sqlalchemy.orm import relationship
from app.database.session import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="user", cascade="all, delete-orphan")
    topics = relationship("Topic", back_populates="user", cascade="all, delete-orphan")
    quizzes = relationship("Quiz", back_populates="user", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="user", cascade="all, delete-orphan")
    gap_reports = relationship("GapReport", back_populates="user", cascade="all, delete-orphan")
    revision_plans = relationship("RevisionPlan", back_populates="user", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    education_level = Column(String(100), default="Undergraduate")
    target_exam_name = Column(String(255), default="Database Management Systems Final")
    exam_date = Column(DateTime, nullable=True)
    available_study_days = Column(Integer, default=14)
    daily_study_hours = Column(Float, default=2.5)
    onboarding_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="profile")

class Document(Base):
    __tablename__ = "documents"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    filename = Column(String(255), nullable=False)
    original_name = Column(String(255), nullable=False)
    document_type = Column(String(50), nullable=False)  # syllabus, notes, past_paper
    file_size = Column(Integer, default=0)
    mime_type = Column(String(100), default="application/pdf")
    file_path = Column(String(500), nullable=False)
    status = Column(String(50), default="processing")  # processing, ready, failed
    page_count = Column(Integer, default=0)
    chunk_count = Column(Integer, default=0)
    content_hash = Column(String(64), index=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="documents")
    chunks = relationship("DocumentChunk", back_populates="document", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_doc_user_type", "user_id", "document_type"),
    )

class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    document_id = Column(String(36), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    chunk_index = Column(Integer, nullable=False)
    page_number = Column(Integer, default=1)
    section_heading = Column(String(255), default="General")
    paragraph_number = Column(Integer, default=1)
    text = Column(Text, nullable=False)
    content_hash = Column(String(64), index=True)
    chroma_id = Column(String(100), index=True)
    created_at = Column(DateTime, default=utc_now)

    document = relationship("Document", back_populates="chunks")

    __table_args__ = (
        Index("idx_chunk_user_doc", "user_id", "document_id"),
    )

class Topic(Base):
    __tablename__ = "topics"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    unit_name = Column(String(255), default="Unit 1")
    parent_id = Column(String(36), ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    order_index = Column(Integer, default=0)
    description = Column(Text, default="")
    source_citation = Column(String(255), default="")
    material_coverage_status = Column(String(50), default="covered")  # covered, partial, missing
    historical_weightage = Column(Float, default=0.5)  # 0.0 - 1.0
    historical_question_count = Column(Integer, default=0)
    current_accuracy = Column(Float, default=0.0)  # 0.0 - 1.0
    mastery_status = Column(String(50), default="unassessed")  # unassessed, weak, medium, strong
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="topics")
    subtopics = relationship("Subtopic", back_populates="topic", cascade="all, delete-orphan")
    question_mappings = relationship("TopicQuestionMapping", back_populates="topic", cascade="all, delete-orphan")
    mastery_records = relationship("TopicMastery", back_populates="topic", cascade="all, delete-orphan")

    __table_args__ = (
        Index("idx_topic_user_mastery", "user_id", "mastery_status"),
    )

class Subtopic(Base):
    __tablename__ = "subtopics"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    created_at = Column(DateTime, default=utc_now)

    topic = relationship("Topic", back_populates="subtopics")

class PastPaperQuestion(Base):
    __tablename__ = "past_paper_questions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    document_id = Column(String(36), ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    question_number = Column(String(50), default="Q1")
    question_text = Column(Text, nullable=False)
    year = Column(String(20), default="2024")
    marks = Column(Integer, default=5)
    is_repeated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    mappings = relationship("TopicQuestionMapping", back_populates="past_paper_question", cascade="all, delete-orphan")

class TopicQuestionMapping(Base):
    __tablename__ = "topic_question_mappings"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True)
    past_paper_question_id = Column(String(36), ForeignKey("past_paper_questions.id", ondelete="CASCADE"), nullable=False, index=True)
    confidence_score = Column(Float, default=0.85)
    mapped_by = Column(String(50), default="semantic_rag")
    citation_excerpt = Column(Text, default="")
    created_at = Column(DateTime, default=utc_now)

    topic = relationship("Topic", back_populates="question_mappings")
    past_paper_question = relationship("PastPaperQuestion", back_populates="mappings")

class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    scope_type = Column(String(50), default="full_syllabus")  # full_syllabus, unit, topic, weak_topics
    target_id = Column(String(100), nullable=True)
    question_count = Column(Integer, default=5)
    time_limit_minutes = Column(Integer, default=15)
    status = Column(String(50), default="generated")  # generated, in_progress, completed
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="quizzes")
    questions = relationship("QuizQuestion", back_populates="quiz", cascade="all, delete-orphan")
    attempts = relationship("QuizAttempt", back_populates="quiz", cascade="all, delete-orphan")

class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    quiz_id = Column(String(36), ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True)
    subtopic_id = Column(String(36), nullable=True)
    question_type = Column(String(50), default="mcq")  # mcq, short_answer
    question_text = Column(Text, nullable=False)
    options = Column(JSON, default=list)  # List of options for MCQ: ["A. ...", "B. ..."]
    correct_answer = Column(Text, nullable=False)  # Hidden from student until submit
    difficulty = Column(String(20), default="medium")  # easy, medium, hard
    concept_tested = Column(String(255), default="")
    grading_rubric = Column(Text, default="")
    explanation = Column(Text, default="")
    source_chunk_ids = Column(JSON, default=list)
    citation_metadata = Column(JSON, default=dict)
    created_at = Column(DateTime, default=utc_now)

    quiz = relationship("Quiz", back_populates="questions")
    answers = relationship("QuizAnswer", back_populates="question", cascade="all, delete-orphan")

class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    quiz_id = Column(String(36), ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    score = Column(Float, default=0.0)
    total_possible_score = Column(Float, default=0.0)
    accuracy_percentage = Column(Float, default=0.0)
    started_at = Column(DateTime, default=utc_now)
    completed_at = Column(DateTime, nullable=True)
    duration_seconds = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

    quiz = relationship("Quiz", back_populates="attempts")
    user = relationship("User", back_populates="quiz_attempts")
    answers = relationship("QuizAnswer", back_populates="attempt", cascade="all, delete-orphan")

class QuizAnswer(Base):
    __tablename__ = "quiz_answers"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    attempt_id = Column(String(36), ForeignKey("quiz_attempts.id", ondelete="CASCADE"), nullable=False, index=True)
    question_id = Column(String(36), ForeignKey("quiz_questions.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    student_response = Column(Text, nullable=True)
    is_correct = Column(Boolean, default=False)
    awarded_score = Column(Float, default=0.0)
    feedback = Column(Text, default="")
    misconception_detected = Column(String(255), nullable=True)
    misconception_category = Column(String(100), nullable=True)
    source_citation = Column(String(255), default="")
    created_at = Column(DateTime, default=utc_now)

    attempt = relationship("QuizAttempt", back_populates="answers")
    question = relationship("QuizQuestion", back_populates="answers")

class TopicMastery(Base):
    __tablename__ = "topic_mastery"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True)
    total_attempted = Column(Integer, default=0)
    correct_count = Column(Integer, default=0)
    earned_marks = Column(Float, default=0.0)
    total_marks = Column(Float, default=0.0)
    accuracy = Column(Float, default=0.0)  # 0.0 - 1.0
    mastery_level = Column(String(50), default="unassessed")  # weak (<0.5), medium (0.5-0.79), strong (>=0.8), unassessed
    last_assessed_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    topic = relationship("Topic", back_populates="mastery_records")

    __table_args__ = (
        Index("idx_mastery_user_topic", "user_id", "topic_id", unique=True),
    )

class GapReport(Base):
    __tablename__ = "gap_reports"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    overall_mastery_pct = Column(Float, default=0.0)
    weak_topics_count = Column(Integer, default=0)
    medium_topics_count = Column(Integer, default=0)
    strong_topics_count = Column(Integer, default=0)
    unassessed_topics_count = Column(Integer, default=0)
    generated_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="gap_reports")
    details = relationship("GapDetail", back_populates="gap_report", cascade="all, delete-orphan")

class GapDetail(Base):
    __tablename__ = "gap_details"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    gap_report_id = Column(String(36), ForeignKey("gap_reports.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True)
    accuracy = Column(Float, default=0.0)
    historical_weightage = Column(Float, default=0.5)
    knowledge_deficit = Column(Float, default=1.0)
    revision_priority = Column(Float, default=0.5)
    diagnosis_summary = Column(Text, default="")
    recommended_action = Column(Text, default="")
    observed_weaknesses = Column(JSON, default=list)
    possible_misconceptions = Column(JSON, default=list)
    citation_references = Column(JSON, default=list)

    gap_report = relationship("GapReport", back_populates="details")
    topic = relationship("Topic")

class RevisionPlan(Base):
    __tablename__ = "revision_plans"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), default="Adaptive Revision Plan")
    target_exam_date = Column(DateTime, nullable=True)
    total_hours_allocated = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    version = Column(Integer, default=1)
    adaptation_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="revision_plans")
    tasks = relationship("RevisionTask", back_populates="revision_plan", cascade="all, delete-orphan")

class RevisionTask(Base):
    __tablename__ = "revision_tasks"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    revision_plan_id = Column(String(36), ForeignKey("revision_plans.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True)
    scheduled_date = Column(DateTime, nullable=False)
    duration_minutes = Column(Integer, default=45)
    priority_score = Column(Float, default=0.5)
    priority_rank = Column(Integer, default=1)
    learning_objective = Column(Text, default="")
    source_section = Column(String(255), default="")
    reason_for_recommendation = Column(Text, default="")
    status = Column(String(50), default="pending")  # pending, in_progress, completed, skipped
    completed_at = Column(DateTime, nullable=True)
    reassessment_recommended = Column(Boolean, default=True)

    revision_plan = relationship("RevisionPlan", back_populates="tasks")
    topic = relationship("Topic")

class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), default="New Study Session")
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    chat_session_id = Column(String(36), ForeignKey("chat_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    sender = Column(String(20), default="user")  # user, assistant
    message_text = Column(Text, nullable=False)
    retrieved_evidence = Column(JSON, default=list)
    citation_ids = Column(JSON, default=list)
    is_grounded = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

    session = relationship("ChatSession", back_populates="messages")

class RetrievalLog(Base):
    __tablename__ = "retrieval_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    query_text = Column(Text, nullable=False)
    document_type = Column(String(50), default="notes")
    top_k = Column(Integer, default=4)
    retrieved_chunk_ids = Column(JSON, default=list)
    relevance_scores = Column(JSON, default=list)
    response_id = Column(String(100), nullable=True)
    timestamp = Column(DateTime, default=utc_now)

class StudySession(Base):
    __tablename__ = "study_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    topic_id = Column(String(36), ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    duration_minutes = Column(Integer, default=25)
    session_type = Column(String(50), default="revision")  # revision, quiz, tutor
    completed_at = Column(DateTime, default=utc_now)
