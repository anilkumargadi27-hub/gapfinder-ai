from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.models import (
    Topic, TopicMastery, GapReport, GapDetail, QuizAnswer, QuizQuestion, QuizAttempt
)

class GapAnalysisService:
    @staticmethod
    def calculate_gap_report(user_id: str, db: Session) -> GapReport:
        """Calculates deterministic gap scores, classifications, and priority rankings."""
        topics = db.query(Topic).filter(Topic.user_id == user_id).order_by(Topic.order_index.asc()).all()

        weak_count = 0
        medium_count = 0
        strong_count = 0
        unassessed_count = 0
        total_assessed_accuracy = 0.0
        assessed_topics_count = 0

        details_data = []

        for t in topics:
            # Query mastery
            mastery = db.query(TopicMastery).filter(
                TopicMastery.user_id == user_id,
                TopicMastery.topic_id == t.id
            ).first()

            if not mastery or mastery.total_attempted == 0:
                mastery_status = "unassessed"
                accuracy = 0.0
                unassessed_count += 1
                total_assessed = 0
                correct_cnt = 0
                deficit = 1.0
                # Unassessed topics retain their diagnostic priority based on exam weightage
                priority = round(deficit * t.historical_weightage, 3)
                diagnosis = f"Topic '{t.name}' has not been assessed yet. Given its historical exam weightage ({int(t.historical_weightage * 100)}%), completing a diagnostic test is recommended."
                treatment = f"Take an initial diagnostic quiz on {t.name} to establish baseline knowledge."
                observed = []
                misconceptions = []
            else:
                total_assessed = mastery.total_attempted
                correct_cnt = mastery.correct_count
                accuracy = mastery.accuracy
                total_assessed_accuracy += accuracy
                assessed_topics_count += 1

                # Classify thresholds: Weak < 50%, Medium 50-79%, Strong >= 80%
                if accuracy < 0.50:
                    mastery_status = "weak"
                    weak_count += 1
                elif accuracy < 0.80:
                    mastery_status = "medium"
                    medium_count += 1
                else:
                    mastery_status = "strong"
                    strong_count += 1

                # Update topic status in Topic table
                t.mastery_status = mastery_status
                t.current_accuracy = accuracy

                # Deterministic formula: Knowledge Deficit = 1 - Accuracy
                deficit = round(1.0 - accuracy, 3)
                # Revision Priority = Deficit * Historical Exam Weightage
                priority = round(deficit * t.historical_weightage, 3)

                # Fetch student incorrect answers for observed weaknesses
                wrong_answers = db.query(QuizAnswer).join(QuizQuestion).filter(
                    QuizAnswer.user_id == user_id,
                    QuizQuestion.topic_id == t.id,
                    QuizAnswer.is_correct == False
                ).limit(3).all()

                observed = []
                misconceptions = []
                for wa in wrong_answers:
                    q = db.query(QuizQuestion).filter(QuizQuestion.id == wa.question_id).first()
                    if q:
                        observed.append(f"Difficulty with: {q.concept_tested}")
                    if wa.misconception_detected:
                        misconceptions.append(wa.misconception_detected)

                if mastery_status == "weak":
                    diagnosis = f"Significant knowledge gap detected in {t.name} (accuracy {int(accuracy * 100)}%). Student failed {total_assessed - correct_cnt} out of {total_assessed} diagnostic questions."
                    treatment = f"Allocate high-priority revision session ({int(t.historical_weightage * 60)} mins) focusing on {observed[0] if observed else 'core principles'}."
                elif mastery_status == "medium":
                    diagnosis = f"Moderate grasp of {t.name} (accuracy {int(accuracy * 100)}%). Core principles understood, but inconsistencies noted in edge conditions."
                    treatment = f"Review targeted notes and complete a 3-question reassessment to solidify concept into Strong mastery."
                else:
                    diagnosis = f"Demonstrated strong mastery of {t.name} (accuracy {int(accuracy * 100)}%). Foundational and application questions answered accurately."
                    treatment = f"Maintain mastery with brief spaced repetition review prior to exam."

            details_data.append({
                "topic_id": t.id,
                "topic_name": t.name,
                "unit_name": t.unit_name,
                "mastery_status": mastery_status,
                "accuracy": round(accuracy, 3),
                "historical_weightage": t.historical_weightage,
                "knowledge_deficit": deficit,
                "revision_priority": priority,
                "total_assessed": total_assessed,
                "correct_count": correct_cnt,
                "diagnosis_summary": diagnosis,
                "recommended_action": treatment,
                "observed_weaknesses": list(set(observed)),
                "possible_misconceptions": list(set(misconceptions)),
                "citation_references": [t.source_citation] if t.source_citation else []
            })

        db.commit()

        overall_mastery = round((total_assessed_accuracy / max(1, assessed_topics_count)) * 100, 1) if assessed_topics_count > 0 else 0.0

        # Create GapReport record
        report = GapReport(
            user_id=user_id,
            overall_mastery_pct=overall_mastery,
            weak_topics_count=weak_count,
            medium_topics_count=medium_count,
            strong_topics_count=strong_count,
            unassessed_topics_count=unassessed_count
        )
        db.add(report)
        db.commit()
        db.refresh(report)

        # Create GapDetail records
        for dd in details_data:
            detail = GapDetail(
                gap_report_id=report.id,
                topic_id=dd["topic_id"],
                accuracy=dd["accuracy"],
                historical_weightage=dd["historical_weightage"],
                knowledge_deficit=dd["knowledge_deficit"],
                revision_priority=dd["revision_priority"],
                diagnosis_summary=dd["diagnosis_summary"],
                recommended_action=dd["recommended_action"],
                observed_weaknesses=dd["observed_weaknesses"],
                possible_misconceptions=dd["possible_misconceptions"],
                citation_references=dd["citation_references"]
            )
            db.add(detail)

        db.commit()
        return report

gap_analysis_service = GapAnalysisService()
