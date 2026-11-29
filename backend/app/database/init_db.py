from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from app.database.session import Base, engine, SessionLocal
from app.models.models import User, StudentProfile
from app.core.security import hash_password

def init_db(db: Session) -> None:
    # Create all tables
    Base.metadata.create_all(bind=engine)

    # Check if demo user exists
    demo_email = "student@demo.com"
    demo_user = db.query(User).filter(User.email == demo_email).first()

    if not demo_user:
        hashed_pw = hash_password("demo123")
        demo_user = User(
            email=demo_email,
            full_name="Alex Rivers (Judge Demo)",
            hashed_password=hashed_pw,
            is_active=True,
            is_demo=True
        )
        db.add(demo_user)
        db.commit()
        db.refresh(demo_user)

        # Create demo profile
        target_date = datetime.now(timezone.utc) + timedelta(days=14)
        demo_profile = StudentProfile(
            user_id=demo_user.id,
            education_level="Undergraduate (Computer Science)",
            target_exam_name="Database Management Systems Final Exam",
            exam_date=target_date,
            available_study_days=14,
            daily_study_hours=2.5,
            onboarding_completed=True
        )
        db.add(demo_profile)
        db.commit()
        print(f"Demo user initialized: {demo_email}")
    else:
        print(f"Demo user already exists: {demo_email}")

    from app.models.models import Topic
    if db.query(Topic).filter(Topic.user_id == demo_user.id).count() == 0:
        try:
            from app.api.demo import seed_workspace_for_user
            seed_workspace_for_user(demo_user.id, db)
            print("Demo user workspace seeded successfully.")
        except Exception as e:
            print(f"Error seeding demo user workspace: {e}")

if __name__ == "__main__":
    db = SessionLocal()
    init_db(db)
    db.close()
