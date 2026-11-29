import re
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.models import (
    Topic, DocumentChunk, Quiz, QuizQuestion, QuizAttempt, QuizAnswer, TopicMastery
)
from app.services.retrieval_service import retrieval_service
from app.ai.rag_service import rag_service
from app.services.gap_analysis_service import gap_analysis_service
from app.services.revision_planner_service import revision_planner_service

class AssessmentService:
    @staticmethod
    def generate_quiz(
        user_id: str,
        scope_type: str = "full_syllabus",
        target_id: Optional[str] = None,
        question_count: int = 5,
        difficulty: str = "medium",
        db: Session = None
    ) -> Quiz:
        """Generates a grounded diagnostic assessment with answers securely masked."""
        # Determine candidate topics
        query = db.query(Topic).filter(Topic.user_id == user_id)
        if scope_type == "topic" and target_id:
            topics = query.filter(Topic.id == target_id).all()
        elif scope_type == "unit" and target_id:
            topics = query.filter(Topic.unit_name == target_id).all()
        elif scope_type == "weak_topics":
            topics = query.filter(Topic.mastery_status == "weak").all()
            if not topics:
                topics = query.order_by(Topic.order_index.asc()).limit(3).all()
        else:
            topics = query.order_by(Topic.order_index.asc()).all()

        if not topics:
            # Auto-extract from uploaded syllabus documents
            from app.services.syllabus_service import SyllabusService
            try:
                topics = SyllabusService.analyze_syllabus(user_id=user_id, db=db)
            except Exception as e:
                print(f"[AssessmentService] analyze_syllabus error: {e}")

        if not topics:
            # If still empty, check if documents exist or auto-seed standard curriculum
            from app.models.models import Document
            has_docs = db.query(Document).filter(Document.user_id == user_id, Document.status == "ready").count() > 0
            if has_docs:
                try:
                    from app.services.syllabus_service import SyllabusService
                    topics = SyllabusService.analyze_syllabus(user_id=user_id, db=db)
                except Exception as e:
                    print(f"[AssessmentService] Fallback syllabus error: {e}")
            if not topics:
                try:
                    from app.api.demo import seed_workspace_for_user
                    seed_workspace_for_user(user_id=user_id, db=db)
                    topics = db.query(Topic).filter(Topic.user_id == user_id).order_by(Topic.order_index.asc()).all()
                except Exception as e:
                    print(f"[AssessmentService] Seed error: {e}")

        if not topics:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No syllabus topics found. Please upload a syllabus or study material first."
            )

        title = f"Diagnostic Assessment ({scope_type.replace('_', ' ').title()})"
        quiz = Quiz(
            user_id=user_id,
            title=title,
            scope_type=scope_type,
            target_id=target_id,
            question_count=question_count,
            time_limit_minutes=max(5, question_count * 2),
            status="generated"
        )
        db.add(quiz)
        db.commit()
        db.refresh(quiz)

        questions_created = 0
        questions_per_topic = max(1, question_count // len(topics))

        for t in topics:
            if questions_created >= question_count:
                break

            # Retrieve grounded evidence for this topic
            evidence = retrieval_service.retrieve_evidence(
                user_id=user_id,
                query=f"{t.name} {t.description}",
                document_type="notes",
                top_k=3,
                threshold=0.20,
                db=db
            )

            chunks_for_q = evidence["chunks"]
            # Grounding fallback: ensure we inspect stored relational document chunks if vector threshold was too strict
            if not chunks_for_q:
                db_chunks = db.query(DocumentChunk).filter(
                    DocumentChunk.user_id == user_id
                ).limit(3).all()
                chunks_for_q = [
                    {
                        "chunk_id": dc.chroma_id or dc.id,
                        "text": dc.text,
                        "metadata": {
                            "section_heading": dc.section_heading,
                            "filename": "DBMS_Comprehensive_Notes.txt",
                            "page_number": dc.page_number
                        }
                    }
                    for dc in db_chunks
                ]

            # Generate questions strictly grounded in retrieved chunks
            q_list = rag_service.generate_diagnostic_questions(
                topic_name=t.name,
                unit_name=t.unit_name,
                retrieved_chunks=chunks_for_q,
                count=questions_per_topic,
                difficulty=difficulty
            )

            for q_data in q_list:
                if questions_created >= question_count:
                    break

                qq = QuizQuestion(
                    quiz_id=quiz.id,
                    topic_id=t.id,
                    question_type=q_data["question_type"],
                    question_text=q_data["question_text"],
                    options=q_data["options"],
                    correct_answer=q_data["correct_answer"],  # Stored securely on backend
                    difficulty=q_data["difficulty"],
                    concept_tested=q_data["concept_tested"],
                    grading_rubric=q_data["grading_rubric"],
                    explanation=q_data["explanation"],
                    source_chunk_ids=q_data["source_chunk_ids"],
                    citation_metadata=q_data["citation_metadata"]
                )
                db.add(qq)
                questions_created += 1

        db.commit()
        quiz.question_count = questions_created
        db.commit()
        db.refresh(quiz)
        return quiz

    @staticmethod
    def evaluate_submission(
        user_id: str,
        quiz_id: str,
        submitted_answers: List[Dict[str, str]],
        duration_seconds: int,
        db: Session
    ) -> Dict[str, Any]:
        """Evaluates student answers, detects misconceptions, updates mastery, and triggers adaptive plan."""
        quiz = db.query(Quiz).filter(Quiz.id == quiz_id, Quiz.user_id == user_id).first()
        if not quiz:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Quiz not found")

        questions = db.query(QuizQuestion).filter(QuizQuestion.quiz_id == quiz.id).all()
        q_map = {q.id: q for q in questions}

        attempt = QuizAttempt(
            quiz_id=quiz.id,
            user_id=user_id,
            score=0.0,
            total_possible_score=float(len(questions)),
            started_at=datetime.now(timezone.utc),
            completed_at=datetime.now(timezone.utc),
            duration_seconds=duration_seconds
        )
        db.add(attempt)
        db.commit()
        db.refresh(attempt)

        earned_score = 0.0
        evaluations = []
        topic_performance: Dict[str, Dict[str, float]] = {}

        sub_map = {item["question_id"]: item.get("student_response", "") for item in submitted_answers}

        for q in questions:
            student_resp = sub_map.get(q.id, "").strip()
            is_correct = False
            score = 0.0
            feedback = ""
            misconception = None
            misconception_cat = None

            if not student_resp:
                feedback = "Question was left unanswered."
            elif q.question_type == "mcq":
                # Deterministic MCQ comparison: check option letter or full text
                # Normalize e.g. "A" or "A. ..."
                expected = q.correct_answer.strip()
                student_letter = student_resp[:1].upper() if student_resp else ""
                expected_letter = expected[:1].upper()

                if student_letter == expected_letter or student_resp.lower() == expected.lower():
                    is_correct = True
                    score = 1.0
                    feedback = "Correct! Your selection is verified by the study notes."
                else:
                    is_correct = False
                    score = 0.0
                    feedback = f"Incorrect. You selected '{student_resp}'. The grounded source confirms '{expected}'."
                    misconception = f"Confused {q.concept_tested} with distractor option."
                    misconception_cat = "Conceptual misunderstanding"
            else:
                # Short answer grading
                expected = q.correct_answer.lower()
                resp_lower = student_resp.lower()

                # Keyword and concept overlap
                key_words = [w for w in expected.split() if len(w) > 4]
                matches = sum(1 for kw in key_words if kw in resp_lower)
                overlap_ratio = matches / max(1, len(key_words))

                if overlap_ratio >= 0.5:
                    is_correct = True
                    score = 1.0
                    feedback = "Accurate response meeting the core rubric criteria."
                elif overlap_ratio >= 0.25:
                    is_correct = False
                    score = 0.5
                    feedback = "Partially correct. Identified some core elements but missed key distinctions."
                    misconception = f"Incomplete formulation of {q.concept_tested}."
                    misconception_cat = "Definition confusion"
                else:
                    is_correct = False
                    score = 0.0
                    feedback = f"Incorrect. Rubric requires: {q.grading_rubric}"
                    misconception = f"Did not demonstrate grasp of {q.concept_tested}."
                    misconception_cat = "Conceptual misunderstanding"

            earned_score += score

            # Record answer
            answer_record = QuizAnswer(
                attempt_id=attempt.id,
                question_id=q.id,
                user_id=user_id,
                student_response=student_resp,
                is_correct=is_correct,
                awarded_score=score,
                feedback=feedback,
                misconception_detected=misconception,
                misconception_category=misconception_cat,
                source_citation=f"Section: {q.citation_metadata.get('section', 'General')}" if q.citation_metadata else ""
            )
            db.add(answer_record)

            # Accumulate topic-level performance
            if q.topic_id not in topic_performance:
                topic_performance[q.topic_id] = {"earned": 0.0, "total": 0.0}
            topic_performance[q.topic_id]["earned"] += score
            topic_performance[q.topic_id]["total"] += 1.0

            # Gather source chunks for explanation
            chunks_data = []
            if q.source_chunk_ids:
                found_chunks = db.query(DocumentChunk).filter(
                    DocumentChunk.chroma_id.in_(q.source_chunk_ids),
                    DocumentChunk.user_id == user_id
                ).all()
                for fc in found_chunks:
                    chunks_data.append({
                        "chunk_id": fc.chroma_id or fc.id,
                        "text": fc.text[:280] + "...",
                        "section": fc.section_heading,
                        "page": fc.page_number
                    })

            evaluations.append({
                "question_id": q.id,
                "student_response": student_resp,
                "correct_answer": q.correct_answer,
                "is_correct": is_correct,
                "awarded_score": score,
                "max_score": 1.0,
                "feedback": feedback,
                "explanation": q.explanation,
                "concept_tested": q.concept_tested,
                "misconception_detected": misconception,
                "misconception_category": misconception_cat,
                "source_citation": f"{q.citation_metadata.get('source', 'Notes')} (Page {q.citation_metadata.get('page', 1)})" if q.citation_metadata else "",
                "source_chunks": chunks_data
            })

        attempt.score = earned_score
        attempt.accuracy_percentage = round((earned_score / max(1.0, attempt.total_possible_score)) * 100, 1)
        quiz.status = "completed"
        db.commit()

        # Update TopicMastery for each assessed topic
        plan_adaptations = []
        for tid, perf in topic_performance.items():
            tm = db.query(TopicMastery).filter(
                TopicMastery.user_id == user_id,
                TopicMastery.topic_id == tid
            ).first()

            old_acc = tm.accuracy if tm else 0.0

            if not tm:
                tm = TopicMastery(
                    user_id=user_id,
                    topic_id=tid,
                    total_attempted=0,
                    correct_count=0,
                    earned_marks=0.0,
                    total_marks=0.0,
                    accuracy=0.0,
                    mastery_level="unassessed"
                )
                db.add(tm)

            tm.total_attempted += int(perf["total"])
            tm.earned_marks += perf["earned"]
            tm.total_marks += perf["total"]
            tm.correct_count += int(perf["earned"])
            tm.accuracy = round(tm.earned_marks / max(1.0, tm.total_marks), 3)

            if tm.accuracy < 0.50:
                tm.mastery_level = "weak"
            elif tm.accuracy < 0.80:
                tm.mastery_level = "medium"
            else:
                tm.mastery_level = "strong"

            tm.last_assessed_at = datetime.now(timezone.utc)
            db.commit()

            # Adapt revision plan automatically!
            adaptation_summary = revision_planner_service.adapt_plan_after_assessment(
                user_id=user_id,
                topic_id=tid,
                old_accuracy=old_acc,
                new_accuracy=tm.accuracy,
                db=db
            )
            if adaptation_summary:
                plan_adaptations.append(adaptation_summary)

        # Trigger refreshed Gap Report
        gap_analysis_service.calculate_gap_report(user_id=user_id, db=db)

        return {
            "attempt_id": attempt.id,
            "quiz_id": quiz.id,
            "score": earned_score,
            "total_possible_score": attempt.total_possible_score,
            "accuracy_percentage": attempt.accuracy_percentage,
            "duration_seconds": duration_seconds,
            "evaluations": evaluations,
            "plan_updated": len(plan_adaptations) > 0,
            "plan_update_summary": " | ".join(plan_adaptations) if plan_adaptations else None
        }

assessment_service = AssessmentService()
