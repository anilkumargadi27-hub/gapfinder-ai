from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

# --- Auth & User ---
class UserBase(BaseModel):
    email: str
    full_name: str

class UserCreate(UserBase):
    password: str = Field(min_length=6)

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class UserResponse(UserBase):
    id: str
    is_active: bool
    is_demo: bool
    created_at: datetime
    profile: Optional["ProfileResponse"] = None

    class Config:
        from_attributes = True

# --- Profile ---
class ProfileBase(BaseModel):
    education_level: str = "Undergraduate"
    target_exam_name: str = "Database Management Systems Final"
    exam_date: Optional[datetime] = None
    available_study_days: int = 14
    daily_study_hours: float = 2.5
    onboarding_completed: bool = False

class ProfileUpdate(ProfileBase):
    pass

class ProfileResponse(ProfileBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Documents ---
class DocumentResponse(BaseModel):
    id: str
    filename: str
    original_name: str
    document_type: str
    file_size: int
    mime_type: str
    status: str
    page_count: int
    chunk_count: int
    error_message: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentChunkResponse(BaseModel):
    id: str
    document_id: str
    chunk_index: int
    page_number: int
    section_heading: str
    paragraph_number: int
    text: str
    content_hash: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Syllabus & Topics ---
class SubtopicResponse(BaseModel):
    id: str
    name: str
    description: str

    class Config:
        from_attributes = True

class TopicResponse(BaseModel):
    id: str
    name: str
    unit_name: str
    parent_id: Optional[str] = None
    order_index: int
    description: str
    source_citation: str
    material_coverage_status: str
    historical_weightage: float
    historical_question_count: int
    current_accuracy: float
    mastery_status: str
    subtopics: List[SubtopicResponse] = []

    class Config:
        from_attributes = True

class SyllabusHierarchyResponse(BaseModel):
    subject: str
    total_units: int
    total_topics: int
    topics: List[TopicResponse]

# --- Exam Intelligence ---
class PastPaperQuestionResponse(BaseModel):
    id: str
    question_number: str
    question_text: str
    year: str
    marks: int
    is_repeated: bool
    mapped_topic_id: Optional[str] = None
    mapped_topic_name: Optional[str] = None
    confidence_score: Optional[float] = None

    class Config:
        from_attributes = True

class TopicWeightageItem(BaseModel):
    topic_id: str
    topic_name: str
    unit_name: str
    historical_weightage: float
    question_count: int
    marks_total: int
    frequent_concepts: List[str] = []

class ExamIntelligenceResponse(BaseModel):
    total_questions_analyzed: int
    total_marks_analyzed: int
    years_covered: List[str]
    topic_weightages: List[TopicWeightageItem]
    unit_distribution: Dict[str, int]
    high_priority_topics: List[str]

# --- Diagnostic Assessment ---
class QuizGenerateRequest(BaseModel):
    scope_type: str = "full_syllabus"  # full_syllabus, unit, topic, weak_topics
    target_id: Optional[str] = None
    question_count: int = 5
    difficulty: Optional[str] = "medium"

class QuizQuestionPublicResponse(BaseModel):
    id: str
    quiz_id: str
    topic_id: str
    topic_name: Optional[str] = None
    unit_name: Optional[str] = None
    question_type: str
    question_text: str
    options: List[str] = []
    difficulty: str
    concept_tested: str
    source_citation: Optional[str] = None

    class Config:
        from_attributes = True

class QuizResponse(BaseModel):
    id: str
    title: str
    scope_type: str
    target_id: Optional[str]
    question_count: int
    time_limit_minutes: int
    status: str
    created_at: datetime
    questions: List[QuizQuestionPublicResponse] = []

    class Config:
        from_attributes = True

class AnswerSubmissionItem(BaseModel):
    question_id: str
    student_response: str

class QuizSubmissionRequest(BaseModel):
    answers: List[AnswerSubmissionItem]
    duration_seconds: int = 0

class AnswerEvaluationDetail(BaseModel):
    question_id: str
    student_response: Optional[str]
    correct_answer: str
    is_correct: bool
    awarded_score: float
    max_score: float = 1.0
    feedback: str
    explanation: str
    concept_tested: str
    misconception_detected: Optional[str] = None
    misconception_category: Optional[str] = None
    source_citation: str
    source_chunks: List[Dict[str, Any]] = []

class QuizResultResponse(BaseModel):
    attempt_id: str
    quiz_id: str
    score: float
    total_possible_score: float
    accuracy_percentage: float
    duration_seconds: int
    evaluations: List[AnswerEvaluationDetail]
    plan_updated: bool = False
    plan_update_summary: Optional[str] = None

# --- Knowledge Gap Report ---
class GapDetailResponse(BaseModel):
    topic_id: str
    topic_name: str
    unit_name: str
    mastery_status: str
    accuracy: float
    historical_weightage: float
    knowledge_deficit: float
    revision_priority: float
    total_assessed: int
    correct_count: int
    diagnosis_summary: str
    recommended_action: str
    observed_weaknesses: List[str] = []
    possible_misconceptions: List[str] = []
    citation_references: List[str] = []

class GapReportResponse(BaseModel):
    id: str
    overall_mastery_pct: float
    weak_topics_count: int
    medium_topics_count: int
    strong_topics_count: int
    unassessed_topics_count: int
    generated_at: datetime
    topic_details: List[GapDetailResponse]

# --- Adaptive Revision Planner ---
class RevisionTaskResponse(BaseModel):
    id: str
    topic_id: str
    topic_name: str
    unit_name: str
    scheduled_date: datetime
    duration_minutes: int
    priority_score: float
    priority_rank: int
    learning_objective: str
    source_section: str
    reason_for_recommendation: str
    status: str
    completed_at: Optional[datetime] = None
    reassessment_recommended: bool

    class Config:
        from_attributes = True

class RevisionPlanResponse(BaseModel):
    id: str
    title: str
    target_exam_date: Optional[datetime]
    total_hours_allocated: float
    is_active: bool
    version: int
    adaptation_reason: Optional[str]
    created_at: datetime
    tasks: List[RevisionTaskResponse] = []

    class Config:
        from_attributes = True

class TaskUpdateRequest(BaseModel):
    status: str  # pending, completed, skipped

# --- Grounded Tutor ---
class CitationItem(BaseModel):
    chunk_id: str
    document_name: str
    page_number: int
    section_heading: str
    text_excerpt: str
    relevance_score: float

class TutorChatRequest(BaseModel):
    message: str
    topic_id: Optional[str] = None
    session_id: Optional[str] = None

class TutorChatResponse(BaseModel):
    session_id: str
    message: str
    is_grounded: bool
    citations: List[CitationItem] = []
    grounding_status: str  # fully_grounded, partial, insufficient_context

# --- RAG Inspector ---
class RAGInspectorDetail(BaseModel):
    query: str
    document_type_searched: str
    retrieval_threshold: float
    retrieved_chunks: List[CitationItem]
    grounding_validated: bool
    model_used: str
    generation_prompt_summary: str
    output_text: str

# --- Analytics & Dashboard ---
class DashboardMetricsResponse(BaseModel):
    overall_mastery_pct: float
    weak_count: int
    medium_count: int
    strong_count: int
    unassessed_count: int
    days_to_exam: int
    total_study_materials: int
    latest_assessment_score: Optional[float] = None
    revision_completion_pct: float
    daily_insight: str
    today_tasks: List[RevisionTaskResponse] = []

class ProgressAnalyticsResponse(BaseModel):
    initial_accuracy_pct: float
    current_accuracy_pct: float
    improvement_percentage_points: float
    attempt_history: List[Dict[str, Any]] = []
    topic_trends: List[Dict[str, Any]] = []
    weak_to_medium_transitions: int
    medium_to_strong_transitions: int

# Update forward refs
UserResponse.model_rebuild()
