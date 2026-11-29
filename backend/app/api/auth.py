from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, StudentProfile
from app.schemas.schemas import UserCreate, UserLogin, UserResponse, Token, ProfileUpdate, ProfileResponse
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists"
        )
    
    hashed_pw = hash_password(user_in.password)
    user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=hashed_pw,
        is_active=True,
        is_demo=False
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Initialize default student profile
    target_date = datetime.now(timezone.utc) + timedelta(days=14)
    profile = StudentProfile(
        user_id=user.id,
        education_level="Undergraduate",
        target_exam_name="Final Examination",
        exam_date=target_date,
        available_study_days=14,
        daily_study_hours=2.0,
        onboarding_completed=False
    )
    db.add(profile)
    db.commit()
    db.refresh(user)

    token = create_access_token(subject=user.id)
    # Auto-seed initial syllabus & diagnostic baseline for rich first-time experience
    try:
        from app.api.demo import seed_workspace_for_user
        seed_workspace_for_user(user.id, db)
    except Exception as e:
        print(f"Registration auto-seeding warning: {e}")
    return Token(access_token=token, token_type="bearer", user=user)

@router.post("/login", response_model=Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email).first()
    if not user and login_in.email == "student@demo.com" and login_in.password == "demo123":
        user = User(
            email="student@demo.com",
            full_name="Alex Rivers (Judge Demo)",
            hashed_password=hash_password("demo123"),
            is_active=True,
            is_demo=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        try:
            from app.api.demo import seed_workspace_for_user
            seed_workspace_for_user(user.id, db)
        except Exception as e:
            print(f"Demo auto-seeding warning: {e}")
    elif not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is inactive"
        )
    
    token = create_access_token(subject=user.id)
    return Token(access_token=token, token_type="bearer", user=user)

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/profile", response_model=ProfileResponse)
def update_profile(
    profile_in: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    for field, value in profile_in.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    
    db.commit()
    db.refresh(profile)
    return profile
