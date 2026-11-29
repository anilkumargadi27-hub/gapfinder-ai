from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, PastPaperQuestion
from app.schemas.schemas import ExamIntelligenceResponse, PastPaperQuestionResponse
from app.api.deps import get_current_user
from app.services.exam_intelligence_service import ExamIntelligenceService

router = APIRouter(prefix="/exams", tags=["Exam Intelligence"])

@router.post("/analyze", response_model=ExamIntelligenceResponse)
def analyze_exams(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    result = ExamIntelligenceService.analyze_past_papers(user_id=current_user.id, db=db)
    return result

@router.get("/weightage", response_model=ExamIntelligenceResponse)
def get_exam_weightage(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    result = ExamIntelligenceService.analyze_past_papers(user_id=current_user.id, db=db)
    return result

@router.get("/questions", response_model=List[PastPaperQuestionResponse])
def get_past_paper_questions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    questions = db.query(PastPaperQuestion).filter(
        PastPaperQuestion.user_id == current_user.id
    ).all()
    return questions
