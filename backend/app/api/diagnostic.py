from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Quiz, QuizQuestion, QuizAttempt, Topic
from app.schemas.schemas import (
    QuizGenerateRequest, QuizResponse, QuizQuestionPublicResponse,
    QuizSubmissionRequest, QuizResultResponse
)
from app.api.deps import get_current_user
from app.services.assessment_service import assessment_service

router = APIRouter(prefix="/diagnostic", tags=["Diagnostic Assessment"])

@router.post("/generate", response_model=QuizResponse, status_code=status.HTTP_201_CREATED)
def generate_assessment(
    req: QuizGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    quiz = assessment_service.generate_quiz(
        user_id=current_user.id,
        scope_type=req.scope_type,
        target_id=req.target_id,
        question_count=req.question_count,
        difficulty=req.difficulty or "medium",
        db=db
    )

    questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz.id).all()
    pub_questions = []
    for q in questions:
        topic = db.query(Topic).filter(Topic.id == q.topic_id).first()
        pub_questions.append(QuizQuestionPublicResponse(
            id=q.id,
            quiz_id=q.quiz_id,
            topic_id=q.topic_id,
            topic_name=topic.name if topic else "",
            unit_name=topic.unit_name if topic else "",
            question_type=q.question_type,
            question_text=q.question_text,
            options=q.options,
            difficulty=q.difficulty,
            concept_tested=q.concept_tested,
            source_citation=f"Section: {q.citation_metadata.get('section', '')}" if q.citation_metadata else ""
        ))

    return QuizResponse(
        id=quiz.id,
        title=quiz.title,
        scope_type=quiz.scope_type,
        target_id=quiz.target_id,
        question_count=quiz.question_count,
        time_limit_minutes=quiz.time_limit_minutes,
        status=quiz.status,
        created_at=quiz.created_at,
        questions=pub_questions
    )

@router.get("/{quiz_id}", response_model=QuizResponse)
def get_assessment(
    quiz_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == current_user.id).first()
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assessment not found")

    questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz.id).all()
    pub_questions = []
    for q in questions:
        topic = db.query(Topic).filter(Topic.id == q.topic_id).first()
        pub_questions.append(QuizQuestionPublicResponse(
            id=q.id,
            quiz_id=q.quiz_id,
            topic_id=q.topic_id,
            topic_name=topic.name if topic else "",
            unit_name=topic.unit_name if topic else "",
            question_type=q.question_type,
            question_text=q.question_text,
            options=q.options,
            difficulty=q.difficulty,
            concept_tested=q.concept_tested,
            source_citation=f"Section: {q.citation_metadata.get('section', '')}" if q.citation_metadata else ""
        ))

    return QuizResponse(
        id=quiz.id,
        title=quiz.title,
        scope_type=quiz.scope_type,
        target_id=quiz.target_id,
        question_count=quiz.question_count,
        time_limit_minutes=quiz.time_limit_minutes,
        status=quiz.status,
        created_at=quiz.created_at,
        questions=pub_questions
    )

@router.post("/{quiz_id}/submit", response_model=QuizResultResponse)
def submit_assessment(
    quiz_id: str,
    req: QuizSubmissionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sub_dicts = [a.model_dump() for a in req.answers]
    result = assessment_service.evaluate_submission(
        user_id=current_user.id,
        quiz_id=quiz_id,
        submitted_answers=sub_dicts,
        duration_seconds=req.duration_seconds,
        db=db
    )
    return result

@router.get("/attempts/history")
def get_assessment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    attempts = db.query(QuizAttempt).filter(
        QuizAttempt.user_id == current_user.id
    ).order_by(QuizAttempt.created_at.desc()).all()

    return [
        {
            "id": a.id,
            "quiz_id": a.quiz_id,
            "score": a.score,
            "total_possible_score": a.total_possible_score,
            "accuracy_percentage": a.accuracy_percentage,
            "duration_seconds": a.duration_seconds,
            "completed_at": a.completed_at
        }
        for a in attempts
    ]
