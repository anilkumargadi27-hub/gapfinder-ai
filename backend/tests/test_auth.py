import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.session import SessionLocal
from app.models.models import User

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "GapFinder AI"

def test_demo_login_credentials():
    # Demo credentials from problem statement: student@demo.com / demo123
    response = client.post("/api/auth/login", json={
        "email": "student@demo.com",
        "password": "demo123"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == "student@demo.com"
    assert data["user"]["is_demo"] is True

def test_user_registration_and_isolation():
    import uuid
    test_email = f"student_{uuid.uuid4().hex[:6]}@university.edu"
    response = client.post("/api/auth/register", json={
        "full_name": "Jordan Lee",
        "email": test_email,
        "password": "securepassword123"
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["user"]["email"] == test_email

    # Duplicate registration should be rejected
    dup_res = client.post("/api/auth/register", json={
        "full_name": "Jordan Lee",
        "email": test_email,
        "password": "securepassword123"
    })
    assert dup_res.status_code == 400

def test_authenticated_me_endpoint():
    # Login as demo
    login_res = client.post("/api/auth/login", json={
        "email": "student@demo.com",
        "password": "demo123"
    })
    token = login_res.json()["access_token"]

    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["email"] == "student@demo.com"
