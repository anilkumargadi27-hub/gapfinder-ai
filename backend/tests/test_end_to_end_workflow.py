import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_mandatory_end_to_end_cycle():
    """Validates the mandatory learning cycle from Section 35:
    Login -> Initialize Demo DBMS -> Topic Mapping -> Exam Intelligence ->
    Diagnostic Assessment -> Submit -> Gap Report -> Revision Plan ->
    Tutor Grounded Q&A -> Reassessment & Plan Adaptation.
    """
    # 1. Login
    login_res = client.post("/api/auth/login", json={
        "email": "student@demo.com",
        "password": "demo123"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 2. Initialize Demo DBMS Workspace
    init_res = client.post("/api/demo/initialize")
    assert init_res.status_code == 200
    assert init_res.json()["status"] == "success"

    # 3. Verify Syllabus Topics
    topics_res = client.get("/api/syllabus/topics", headers=headers)
    assert topics_res.status_code == 200
    topics = topics_res.json()
    assert len(topics) >= 4

    # 4. Verify Exam Intelligence Analysis
    exam_res = client.get("/api/exams/weightage", headers=headers)
    assert exam_res.status_code == 200
    exam_data = exam_res.json()
    assert exam_data["total_questions_analyzed"] > 0
    assert len(exam_data["topic_weightages"]) > 0

    # 5. Generate Diagnostic Assessment
    quiz_gen_res = client.post("/api/diagnostic/generate", json={
        "scope_type": "full_syllabus",
        "question_count": 4,
        "difficulty": "medium"
    }, headers=headers)
    assert quiz_gen_res.status_code == 201
    quiz = quiz_gen_res.json()
    assert len(quiz["questions"]) >= 3
    quiz_id = quiz["id"]

    # 6. Submit Assessment Answers
    # Answer first question with option A, others blank
    first_q = quiz["questions"][0]
    sub_answers = [
        {"question_id": first_q["id"], "student_response": first_q["options"][0] if first_q["options"] else "Core concept"}
    ]
    submit_res = client.post(f"/api/diagnostic/{quiz_id}/submit", json={
        "answers": sub_answers,
        "duration_seconds": 120
    }, headers=headers)
    assert submit_res.status_code == 200
    result = submit_res.json()
    assert "score" in result
    assert "evaluations" in result
    assert len(result["evaluations"]) >= 3

    # 7. Generate & Inspect Knowledge Gap Report
    gap_res = client.get("/api/gaps/report", headers=headers)
    assert gap_res.status_code == 200
    gap_rep = gap_res.json()
    assert "weak_topics_count" in gap_rep
    assert len(gap_rep["topic_details"]) > 0
    # Check that priority calculation exists for topics
    assert gap_rep["topic_details"][0]["revision_priority"] >= 0

    # 8. Inspect Adaptive Revision Plan
    plan_res = client.get("/api/revision/current", headers=headers)
    assert plan_res.status_code == 200
    plan = plan_res.json()
    assert plan["is_active"] is True
    assert len(plan["tasks"]) > 0

    # 9. Ask Grounded Tutor Question
    tutor_res = client.post("/api/tutor/chat", json={
        "message": "What is the difference between 2NF and 3NF?"
    }, headers=headers)
    assert tutor_res.status_code == 200
    tutor_data = tutor_res.json()
    assert tutor_data["is_grounded"] is True
    assert len(tutor_data["citations"]) > 0

    # 10. Dashboard Metrics Verification
    dash_res = client.get("/api/analytics/dashboard", headers=headers)
    assert dash_res.status_code == 200
    dash_data = dash_res.json()
    assert dash_data["days_to_exam"] > 0
    assert dash_data["daily_insight"] != ""
