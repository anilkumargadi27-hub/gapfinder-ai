from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, GapReport, GapDetail, Topic
from app.schemas.schemas import GapReportResponse, GapDetailResponse
from app.api.deps import get_current_user
from app.services.gap_analysis_service import gap_analysis_service

router = APIRouter(prefix="/gaps", tags=["Knowledge Gap Report"])

@router.get("/report", response_model=GapReportResponse)
def get_gap_report(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Fetch most recent report or calculate fresh
    latest = db.query(GapReport).filter(
        GapReport.user_id == current_user.id
    ).order_by(GapReport.generated_at.desc()).first()

    if not latest:
        latest = gap_analysis_service.calculate_gap_report(user_id=current_user.id, db=db)

    details = db.query(GapDetail).filter(GapDetail.gap_report_id == latest.id).all()
    detail_responses = []

    for d in details:
        t = db.query(Topic).filter(Topic.id == d.topic_id).first()
        detail_responses.append(GapDetailResponse(
            topic_id=d.topic_id,
            topic_name=t.name if t else "Topic",
            unit_name=t.unit_name if t else "Unit",
            mastery_status=t.mastery_status if t else "unassessed",
            accuracy=d.accuracy,
            historical_weightage=d.historical_weightage,
            knowledge_deficit=d.knowledge_deficit,
            revision_priority=d.revision_priority,
            total_assessed=0,
            correct_count=0,
            diagnosis_summary=d.diagnosis_summary,
            recommended_action=d.recommended_action,
            observed_weaknesses=d.observed_weaknesses or [],
            possible_misconceptions=d.possible_misconceptions or [],
            citation_references=d.citation_references or []
        ))

    # Sort descending by revision priority: Deficit * Historical Weightage
    detail_responses.sort(key=lambda x: x.revision_priority, reverse=True)

    return GapReportResponse(
        id=latest.id,
        overall_mastery_pct=latest.overall_mastery_pct,
        weak_topics_count=latest.weak_topics_count,
        medium_topics_count=latest.medium_topics_count,
        strong_topics_count=latest.strong_topics_count,
        unassessed_topics_count=latest.unassessed_topics_count,
        generated_at=latest.generated_at,
        topic_details=detail_responses
    )

@router.get("/topic/{topic_id}", response_model=GapDetailResponse)
def get_topic_gap_detail(
    topic_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    detail = db.query(GapDetail).join(GapReport).filter(
        GapReport.user_id == current_user.id,
        GapDetail.topic_id == topic_id
    ).order_by(GapReport.generated_at.desc()).first()

    if not detail:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gap detail not found for this topic")

    t = db.query(Topic).filter(Topic.id == detail.topic_id).first()
    return GapDetailResponse(
        topic_id=detail.topic_id,
        topic_name=t.name if t else "Topic",
        unit_name=t.unit_name if t else "Unit",
        mastery_status=t.mastery_status if t else "unassessed",
        accuracy=detail.accuracy,
        historical_weightage=detail.historical_weightage,
        knowledge_deficit=detail.knowledge_deficit,
        revision_priority=detail.revision_priority,
        total_assessed=0,
        correct_count=0,
        diagnosis_summary=detail.diagnosis_summary,
        recommended_action=detail.recommended_action,
        observed_weaknesses=detail.observed_weaknesses or [],
        possible_misconceptions=detail.possible_misconceptions or [],
        citation_references=detail.citation_references or []
    )
