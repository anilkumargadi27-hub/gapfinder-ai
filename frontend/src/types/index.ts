export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_demo: boolean;
  created_at: string;
  profile?: StudentProfile;
}

export interface StudentProfile {
  id: string;
  user_id: string;
  education_level: string;
  target_exam_name: string;
  exam_date?: string;
  available_study_days: number;
  daily_study_hours: number;
  onboarding_completed: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface DocumentItem {
  id: string;
  filename: string;
  original_name: string;
  document_type: 'syllabus' | 'notes' | 'past_paper';
  file_size: number;
  mime_type: string;
  status: 'processing' | 'ready' | 'failed';
  page_count: number;
  chunk_count: number;
  error_message?: string;
  created_at: string;
}

export interface Subtopic {
  id: string;
  name: string;
  description: string;
}

export interface Topic {
  id: string;
  name: string;
  unit_name: string;
  order_index: number;
  description: string;
  source_citation: string;
  material_coverage_status: 'covered' | 'partial' | 'missing';
  historical_weightage: number;
  historical_question_count: number;
  current_accuracy: number;
  mastery_status: 'unassessed' | 'weak' | 'medium' | 'strong';
  subtopics: Subtopic[];
}

export interface TopicWeightageItem {
  topic_id: string;
  topic_name: string;
  unit_name: string;
  historical_weightage: number;
  question_count: number;
  marks_total: number;
  frequent_concepts: string[];
}

export interface ExamIntelligence {
  total_questions_analyzed: number;
  total_marks_analyzed: number;
  years_covered: string[];
  topic_weightages: TopicWeightageItem[];
  unit_distribution: Record<string, number>;
  high_priority_topics: string[];
}

export interface PastPaperQuestion {
  id: string;
  question_number: string;
  question_text: string;
  year: string;
  marks: number;
  is_repeated: boolean;
  mapped_topic_id?: string;
  mapped_topic_name?: string;
  confidence_score?: number;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  topic_id: string;
  topic_name?: string;
  unit_name?: string;
  question_type: 'mcq' | 'short_answer';
  question_text: string;
  options: string[];
  difficulty: string;
  concept_tested: string;
  source_citation?: string;
}

export interface Quiz {
  id: string;
  title: string;
  scope_type: string;
  target_id?: string;
  question_count: number;
  time_limit_minutes: number;
  status: string;
  created_at: string;
  questions: QuizQuestion[];
}

export interface AnswerEvaluation {
  question_id: string;
  student_response?: string;
  correct_answer: string;
  is_correct: boolean;
  awarded_score: number;
  max_score: number;
  feedback: string;
  explanation: string;
  concept_tested: string;
  misconception_detected?: string;
  misconception_category?: string;
  source_citation: string;
  source_chunks: Array<{ chunk_id: string; text: string; section: string; page: number }>;
}

export interface QuizResult {
  attempt_id: string;
  quiz_id: string;
  score: number;
  total_possible_score: number;
  accuracy_percentage: number;
  duration_seconds: number;
  evaluations: AnswerEvaluation[];
  plan_updated: boolean;
  plan_update_summary?: string;
}

export interface GapDetail {
  topic_id: string;
  topic_name: string;
  unit_name: string;
  mastery_status: 'weak' | 'medium' | 'strong' | 'unassessed';
  accuracy: number;
  historical_weightage: number;
  knowledge_deficit: number;
  revision_priority: number;
  total_assessed: number;
  correct_count: number;
  diagnosis_summary: string;
  recommended_action: string;
  observed_weaknesses: string[];
  possible_misconceptions: string[];
  citation_references: string[];
}

export interface GapReport {
  id: string;
  overall_mastery_pct: number;
  weak_topics_count: number;
  medium_topics_count: number;
  strong_topics_count: number;
  unassessed_topics_count: number;
  generated_at: string;
  topic_details: GapDetail[];
}

export interface RevisionTask {
  id: string;
  topic_id: string;
  topic_name: string;
  unit_name: string;
  scheduled_date: string;
  duration_minutes: number;
  priority_score: number;
  priority_rank: number;
  learning_objective: string;
  source_section: string;
  reason_for_recommendation: string;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  completed_at?: string;
  reassessment_recommended: boolean;
}

export interface RevisionPlan {
  id: string;
  title: string;
  target_exam_date?: string;
  total_hours_allocated: number;
  is_active: boolean;
  version: number;
  adaptation_reason?: string;
  created_at: string;
  tasks: RevisionTask[];
}

export interface CitationItem {
  chunk_id: string;
  document_name: string;
  page_number: number;
  section_heading: string;
  text_excerpt: string;
  relevance_score: number;
}

export interface TutorResponse {
  session_id: string;
  message: string;
  is_grounded: boolean;
  citations: CitationItem[];
  grounding_status: 'fully_grounded' | 'partial' | 'insufficient_context';
}

export interface DashboardMetrics {
  overall_mastery_pct: number;
  weak_count: number;
  medium_count: number;
  strong_count: number;
  unassessed_count: number;
  days_to_exam: number;
  total_study_materials: number;
  latest_assessment_score?: number;
  revision_completion_pct: number;
  daily_insight: string;
  today_tasks: RevisionTask[];
}

export interface ProgressAnalytics {
  initial_accuracy_pct: number;
  current_accuracy_pct: number;
  improvement_percentage_points: number;
  attempt_history: Array<{ attempt_number: number; accuracy: number; date: string }>;
  topic_trends: Array<{ topic: string; accuracy: number; mastery: string }>;
  weak_to_medium_transitions: number;
  medium_to_strong_transitions: number;
}
