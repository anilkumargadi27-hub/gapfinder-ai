import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.services.retrieval_service import retrieval_service
from app.ai.rag_service import rag_service

client = TestClient(app)

def test_unauthorized_access_blocked():
    # Documents endpoint must reject unauthenticated requests
    res = client.get("/api/documents")
    assert res.status_code == 401

def test_insufficient_context_rejection():
    # Test Stage B handling when evidence is empty
    empty_evidence = {
        "query": "Quantum gravity in databases",
        "chunks": [],
        "has_sufficient_context": False,
        "top_score": 0.0
    }
    result = rag_service.generate_grounded_answer(
        query="Quantum gravity in databases",
        retrieved_evidence=empty_evidence
    )
    assert result["is_grounded"] is False
    assert result["grounding_status"] == "insufficient_context"
    assert "not sufficiently covered in your uploaded materials" in result["answer"]

def test_citation_validation():
    # Test that fabricated chunk IDs are rejected
    valid_chunks = [
        {"chunk_id": "chunk_real_1", "text": "Relational integrity rule."},
        {"chunk_id": "chunk_real_2", "text": "ACID properties."}
    ]
    fabricated_citations = ["chunk_real_1", "chunk_fake_999"]
    validated = rag_service.validate_citations(fabricated_citations, valid_chunks)

    assert "chunk_real_1" in validated
    assert "chunk_fake_999" not in validated
    assert len(validated) == 1
