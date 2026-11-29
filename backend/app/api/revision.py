from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, RevisionPlan, RevisionTask, Topic
from app.schemas.schemas import RevisionPlanResponse, RevisionTaskResponse, TaskUpdateRequest
from app.api.deps import get_current_user
from app.services.revision_planner_service import revision_planner_service

router = APIRouter(prefix="/revision", tags=["Adaptive Revision Planner"])

@router.post("/generate", response_model=RevisionPlanResponse, status_code=status.HTTP_201_CREATED)
def generate_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = revision_planner_service.generate_revision_plan(user_id=current_user.id, db=db)
    return _format_plan_response(plan, db)

@router.get("/current", response_model=RevisionPlanResponse)
def get_current_plan(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    plan = db.query(RevisionPlan).filter(
        RevisionPlan.user_id == current_user.id,
        RevisionPlan.is_active == True
    ).order_by(RevisionPlan.created_at.desc()).first()

    if not plan:
        plan = revision_planner_service.generate_revision_plan(user_id=current_user.id, db=db)

    return _format_plan_response(plan, db)

@router.patch("/tasks/{task_id}", response_model=RevisionTaskResponse)
def update_task_status(
    task_id: str,
    req: TaskUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(RevisionTask).join(RevisionPlan).filter(
        RevisionTask.id == task_id,
        RevisionPlan.user_id == current_user.id
    ).first()

    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Revision task not found")

    task.status = req.status
    db.commit()
    db.refresh(task)

    topic = db.query(Topic).filter(Topic.id == task.topic_id).first()
    return RevisionTaskResponse(
        id=task.id,
        topic_id=task.topic_id,
        topic_name=topic.name if topic else "",
        unit_name=topic.unit_name if topic else "",
        scheduled_date=task.scheduled_date,
        duration_minutes=task.duration_minutes,
        priority_score=task.priority_score,
        priority_rank=task.priority_rank,
        learning_objective=task.learning_objective,
        source_section=task.source_section,
        reason_for_recommendation=task.reason_for_recommendation,
        status=task.status,
        completed_at=task.completed_at,
        reassessment_recommended=task.reassessment_recommended
    )

def _format_plan_response(plan: RevisionPlan, db: Session) -> RevisionPlanResponse:
    tasks = db.query(RevisionTask).filter(RevisionTask.revision_plan_id == plan.id).order_by(RevisionTask.priority_rank.asc()).all()
    task_resps = []
    for t in tasks:
        topic = db.query(Topic).filter(Topic.id == t.topic_id).first()
        task_resps.append(RevisionTaskResponse(
            id=t.id,
            topic_id=t.topic_id,
            topic_name=topic.name if topic else "Topic",
            unit_name=topic.unit_name if topic else "Unit",
            scheduled_date=t.scheduled_date,
            duration_minutes=t.duration_minutes,
            priority_score=t.priority_score,
            priority_rank=t.priority_rank,
            learning_objective=t.learning_objective,
            source_section=t.source_section,
            reason_for_recommendation=t.reason_for_recommendation,
            status=t.status,
            completed_at=t.completed_at,
            reassessment_recommended=t.reassessment_recommended
        ))

    return RevisionPlanResponse(
        id=plan.id,
        title=plan.title,
        target_exam_date=plan.target_exam_date,
        total_hours_allocated=plan.total_hours_allocated,
        is_active=plan.is_active,
        version=plan.version,
        adaptation_reason=plan.adaptation_reason,
        created_at=plan.created_at,
        tasks=task_resps
    )
