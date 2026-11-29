from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Topic, Subtopic
from app.schemas.schemas import TopicResponse, SyllabusHierarchyResponse
from app.api.deps import get_current_user
from app.services.syllabus_service import SyllabusService

router = APIRouter(prefix="/syllabus", tags=["Syllabus Explorer"])

@router.post("/analyze", response_model=List[TopicResponse])
def analyze_syllabus(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    topics = SyllabusService.analyze_syllabus(user_id=current_user.id, db=db)
    return topics

@router.get("/topics", response_model=List[TopicResponse])
def get_topics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    topics = db.query(Topic).filter(Topic.user_id == current_user.id).order_by(Topic.order_index.asc()).all()
    if not topics:
        # Auto-analyze if user has documents
        topics = SyllabusService.analyze_syllabus(user_id=current_user.id, db=db)
    return topics

@router.get("/topics/{topic_id}", response_model=TopicResponse)
def get_topic(
    topic_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    topic = db.query(Topic).filter(
        Topic.id == topic_id,
        Topic.user_id == current_user.id
    ).first()
    if not topic:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Topic not found")
    return topic
