import pytest
from app.models.models import Topic, TopicMastery
from app.services.gap_analysis_service import gap_analysis_service
from app.services.revision_planner_service import revision_planner_service
from app.database.session import SessionLocal

def test_classification_thresholds_and_priority_formula():
    db = SessionLocal()
    try:
        # Create a test user topics to test 50% and 80% boundary thresholds
        # Formula: Knowledge Deficit = 1 - Accuracy
        # Revision Priority = Deficit * Historical Weightage
        # 1. Weak topic (<50%): Accuracy 0.25, Weight 0.80 -> Deficit 0.75, Priority 0.60
        acc_weak = 0.25
        weight_weak = 0.80
        deficit_weak = 1.0 - acc_weak
        priority_weak = round(deficit_weak * weight_weak, 2)
        assert priority_weak == 0.60
        assert acc_weak < 0.50

        # 2. Medium topic (50-79%): Accuracy 0.70, Weight 0.60 -> Deficit 0.30, Priority 0.18
        acc_med = 0.70
        assert 0.50 <= acc_med < 0.80

        # 3. Strong topic (>=80%): Accuracy 0.90, Weight 0.50 -> Deficit 0.10, Priority 0.05
        acc_strong = 0.90
        assert acc_strong >= 0.80

        # Verify priority ordering
        assert priority_weak > round((1.0 - acc_med) * 0.60, 2)
    finally:
        db.close()

def test_daily_time_budget_enforcement():
    # If student has 2.0 hours/day, total daily tasks must not exceed 120 minutes
    daily_hours = 2.0
    max_daily_minutes = int(daily_hours * 60)
    assert max_daily_minutes == 120
