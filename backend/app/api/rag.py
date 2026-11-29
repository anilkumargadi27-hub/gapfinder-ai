from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, RetrievalLog, DocumentChunk, Document
from app.schemas.schemas import RAGInspectorDetail, CitationItem
from app.api.deps import get_current_user
from app.core.config import settings

router = APIRouter(prefix="/rag", tags=["RAG Transparency & Inspector"])

@router.get("/evidence/{chunk_id}")
def get_chunk_evidence(
    chunk_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Retrieves full document evidence context for a cited chunk ID."""
    chunk = db.query(DocumentChunk).filter(
        DocumentChunk.chroma_id == chunk_id,
        DocumentChunk.user_id == current_user.id
    ).first()

    if not chunk:
        # Try finding by primary key
        chunk = db.query(DocumentChunk).filter(
            DocumentChunk.id == chunk_id,
            DocumentChunk.user_id == current_user.id
        ).first()

    if not chunk:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Evidence chunk not found")

    doc = db.query(Document).filter(Document.id == chunk.document_id).first()
    return {
        "chunk_id": chunk.chroma_id or chunk.id,
        "document_name": doc.original_name if doc else "Document",
        "document_type": doc.document_type if doc else "notes",
        "page_number": chunk.page_number,
        "section_heading": chunk.section_heading,
        "paragraph_number": chunk.paragraph_number,
        "text": chunk.text,
        "content_hash": chunk.content_hash,
        "is_grounded": True
    }

@router.get("/logs")
def get_retrieval_logs(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Returns recent Stage A retrieval traces for RAG Inspector."""
    logs = db.query(RetrievalLog).filter(
        RetrievalLog.user_id == current_user.id
    ).order_by(RetrievalLog.timestamp.desc()).limit(15).all()

    return logs
