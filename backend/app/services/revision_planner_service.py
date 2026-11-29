from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.models import (
    Topic, StudentProfile, RevisionPlan, RevisionTask, GapReport, GapDetail
)
from app.services.gap_analysis_service import gap_analysis_service

class RevisionPlannerService:
    @staticmethod
    def generate_revision_plan(user_id: str, db: Session) -> RevisionPlan:
        """Generates a personalized, time-budgeted study schedule ranked by revision priority."""
        profile = db.query(StudentProfile).filter(StudentProfile.user_id == user_id).first()
        available_days = profile.available_study_days if profile else 14
        daily_hours = profile.daily_study_hours if profile else 2.5
        total_time_budget_minutes = int(available_days * daily_hours * 60)

        # Deactivate old plans
        old_plans = db.query(RevisionPlan).filter(
            RevisionPlan.user_id == user_id,
            RevisionPlan.is_active == True
        ).all()
        for op in old_plans:
            op.is_active = False
        db.commit()

        # Run latest gap report to get fresh priorities
        report = gap_analysis_service.calculate_gap_report(user_id=user_id, db=db)
        details = db.query(GapDetail).filter(GapDetail.gap_report_id == report.id).all()

        # Sort topics descending by revision priority: Deficit * Historical Weightage
        sorted_details = sorted(details, key=lambda d: d.revision_priority, reverse=True)

        new_plan = RevisionPlan(
            user_id=user_id,
            title="Personalized Adaptive Revision Plan",
            target_exam_date=profile.exam_date if profile else datetime.now(timezone.utc) + timedelta(days=available_days),
            total_hours_allocated=0.0,
            is_active=True,
            version=len(old_plans) + 1,
            adaptation_reason="Initial balanced allocation based on diagnostic gap analysis and exam weightage."
        )
        db.add(new_plan)
        db.commit()
        db.refresh(new_plan)

        allocated_minutes = 0
        rank = 1
        current_date = datetime.now(timezone.utc) + timedelta(days=1)
        day_minutes_used = 0
        max_daily_minutes = int(daily_hours * 60)

        tasks = []
        for det in sorted_details:
            t = db.query(Topic).filter(Topic.id == det.topic_id).first()
            if not t:
                continue

            # Allocate duration based on priority: Weak = 60-90 min, Medium = 45 min, Strong = 20 min
            if det.accuracy < 0.50:
                duration = 60 if det.historical_weightage < 0.7 else 75
                reason = f"High priority knowledge deficit ({int(det.knowledge_deficit * 100)}%) with {int(det.historical_weightage * 100)}% historical examination weightage."
            elif det.accuracy < 0.80:
                duration = 45
                reason = f"Medium knowledge gap. Focused review and reassessment to achieve full mastery."
            else:
                duration = 20
                reason = f"Strong mastery established ({int(det.accuracy * 100)}%). Spaced repetition review."

            # Check daily budget limit
            if day_minutes_used + duration > max_daily_minutes:
                current_date += timedelta(days=1)
                day_minutes_used = 0

            task = RevisionTask(
                revision_plan_id=new_plan.id,
                topic_id=t.id,
                scheduled_date=current_date,
                duration_minutes=duration,
                priority_score=det.revision_priority,
                priority_rank=rank,
                learning_objective=f"Master {t.name} and resolve observed gaps in {det.observed_weaknesses[0] if det.observed_weaknesses else t.unit_name}.",
                source_section=t.unit_name,
                reason_for_recommendation=reason,
                status="pending",
                reassessment_recommended=(det.accuracy < 0.80)
            )
            tasks.append(task)
            day_minutes_used += duration
            allocated_minutes += duration
            rank += 1

        db.bulk_save_objects(tasks)
        new_plan.total_hours_allocated = round(allocated_minutes / 60.0, 1)
        db.commit()
        db.refresh(new_plan)
        return new_plan

    @staticmethod
    def adapt_plan_after_assessment(
        user_id: str,
        topic_id: str,
        old_accuracy: float,
        new_accuracy: float,
        db: Session
    ) -> Optional[str]:
        """Dynamically rebalances future uncompleted tasks when student performance changes."""
        plan = db.query(RevisionPlan).filter(
            RevisionPlan.user_id == user_id,
            RevisionPlan.is_active == True
        ).first()

        if not plan:
            return None

        topic = db.query(Topic).filter(Topic.id == topic_id).first()
        topic_name = topic.name if topic else "Topic"

        # Find future incomplete tasks for this topic
        topic_task = db.query(RevisionTask).filter(
            RevisionTask.revision_plan_id == plan.id,
            RevisionTask.topic_id == topic_id,
            RevisionTask.status == "pending"
        ).first()

        summary = ""
        if new_accuracy >= 0.80 and old_accuracy < 0.80:
            # Significant improvement: reduce revision time for this topic and reallocate to weakest topic
            if topic_task:
                reduced_by = max(15, topic_task.duration_minutes - 15)
                topic_task.duration_minutes = 15
                topic_task.reason_for_recommendation = f"Mastery increased to {int(new_accuracy * 100)}%. Intensive study reduced to a 15-minute maintenance review."
                topic_task.reassessment_recommended = False

                # Give spared minutes to the highest-priority weak topic
                weakest_task = db.query(RevisionTask).filter(
                    RevisionTask.revision_plan_id == plan.id,
                    RevisionTask.topic_id != topic_id,
                    RevisionTask.status == "pending"
                ).order_by(RevisionTask.priority_score.desc()).first()

                if weakest_task:
                    weakest_task.duration_minutes += reduced_by
                    weakest_topic = db.query(Topic).filter(Topic.id == weakest_task.topic_id).first()
                    w_name = weakest_topic.name if weakest_topic else "upcoming weak topic"
                    summary = f"'{topic_name}' improved from {int(old_accuracy * 100)}% to {int(new_accuracy * 100)}%. Revision time was reduced to 15 mins. Spared time was reallocated to '{w_name}'."
                else:
                    summary = f"'{topic_name}' improved from {int(old_accuracy * 100)}% to {int(new_accuracy * 100)}%. Revision duration reduced to 15 mins."

        elif new_accuracy < 0.50:
            # Persistent or discovered weakness: increase time
            if topic_task:
                topic_task.duration_minutes = min(90, topic_task.duration_minutes + 25)
                topic_task.reason_for_recommendation = f"Accuracy is {int(new_accuracy * 100)}%. Allocated +25 mins for deep concept reinforcement."
                summary = f"'{topic_name}' scored {int(new_accuracy * 100)}%. Revision time was increased by 25 minutes for remediation."

        if summary:
            plan.adaptation_reason = summary
            plan.version += 1
            db.commit()

        return summary

revision_planner_service = RevisionPlannerService()
