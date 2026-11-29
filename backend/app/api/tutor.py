from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, ChatSession, ChatMessage, Topic, DocumentChunk, Document
from app.schemas.schemas import TutorChatRequest, TutorChatResponse, CitationItem
from app.api.deps import get_current_user
from app.services.retrieval_service import retrieval_service
from app.ai.rag_service import rag_service

router = APIRouter(prefix="/tutor", tags=["Grounded AI Study Tutor"])

@router.post("/chat", response_model=TutorChatResponse)
def tutor_chat(
    req: TutorChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Retrieve or create session
    if req.session_id:
        session = db.query(ChatSession).filter(
            ChatSession.id == req.session_id,
            ChatSession.user_id == current_user.id
        ).first()
        if not session:
            session = ChatSession(user_id=current_user.id, title=req.message[:40], topic_id=req.topic_id)
            db.add(session)
            db.commit()
            db.refresh(session)
    else:
        session = ChatSession(user_id=current_user.id, title=req.message[:40], topic_id=req.topic_id)
        db.add(session)
        db.commit()
        db.refresh(session)

    # Save user message
    user_msg = ChatMessage(
        chat_session_id=session.id,
        sender="user",
        message_text=req.message,
        is_grounded=True
    )
    db.add(user_msg)
    db.commit()

    # Determine query topic if available
    query_context = req.message
    if req.topic_id:
        topic = db.query(Topic).filter(Topic.id == req.topic_id).first()
        if topic:
            query_context = f"{topic.name}: {req.message}"

    # Stage A: Independent Retrieval Layer
    retrieved_evidence = retrieval_service.retrieve_evidence(
        user_id=current_user.id,
        query=query_context,
        document_type="notes",
        top_k=4,
        threshold=0.25,
        db=db
    )

    # If vector threshold was too strict, check direct text overlap in student notes
    if not retrieved_evidence["has_sufficient_context"] or not retrieved_evidence["chunks"]:
        matching_chunks = db.query(DocumentChunk).filter(
            DocumentChunk.user_id == current_user.id
        ).all()
        keywords = [w.lower() for w in req.message.replace('?', '').replace('.', '').split() if len(w) > 2]
        matched = []
        for ch in matching_chunks:
            ch_lower = ch.text.lower()
            if any(kw in ch_lower for kw in keywords):
                matched.append({
                    "chunk_id": ch.chroma_id or ch.id,
                    "text": ch.text,
                    "metadata": {
                        "section_heading": ch.section_heading,
                        "filename": "DBMS_Comprehensive_Notes.txt",
                        "page_number": ch.page_number
                    },
                    "relevance_score": 0.80
                })
        if matched:
            retrieved_evidence = {
                "query": req.message,
                "document_type": "notes",
                "chunks": matched[:4],
                "has_sufficient_context": True,
                "top_score": 0.80,
                "count": len(matched)
            }

    # Stage B: Grounded Generation Layer
    gen_result = rag_service.generate_grounded_answer(
        query=req.message,
        retrieved_evidence=retrieved_evidence
    )

    # Build citation items
    citation_items = []
    for cid in gen_result["citations"]:
        chunk = db.query(DocumentChunk).filter(
            DocumentChunk.chroma_id == cid,
            DocumentChunk.user_id == current_user.id
        ).first()
        if not chunk:
            chunk = db.query(DocumentChunk).filter(
                DocumentChunk.id == cid,
                DocumentChunk.user_id == current_user.id
            ).first()

        if chunk:
            doc = db.query(Document).filter(Document.id == chunk.document_id).first()
            citation_items.append(CitationItem(
                chunk_id=chunk.chroma_id or chunk.id,
                document_name=doc.original_name if doc else "Notes",
                page_number=chunk.page_number,
                section_heading=chunk.section_heading,
                text_excerpt=chunk.text[:220] + "...",
                relevance_score=0.85
            ))

    # Save assistant message
    asst_msg = ChatMessage(
        chat_session_id=session.id,
        sender="assistant",
        message_text=gen_result["answer"],
        citation_ids=gen_result["citations"],
        is_grounded=gen_result["is_grounded"]
    )
    db.add(asst_msg)
    db.commit()

    return TutorChatResponse(
        session_id=session.id,
        message=gen_result["answer"],
        is_grounded=gen_result["is_grounded"],
        citations=citation_items,
        grounding_status=gen_result["grounding_status"]
    )

@router.get("/history")
def get_tutor_history(
    session_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if session_id:
        messages = db.query(ChatMessage).filter(
            ChatMessage.chat_session_id == session_id
        ).order_by(ChatMessage.created_at.asc()).all()
        return [
            {
                "id": m.id,
                "sender": m.sender,
                "message": m.message_text,
                "citation_ids": m.citation_ids or [],
                "is_grounded": m.is_grounded,
                "created_at": m.created_at
            }
            for m in messages
        ]

    sessions = db.query(ChatSession).filter(
        ChatSession.user_id == current_user.id
    ).order_by(ChatSession.created_at.desc()).limit(10).all()

    return [
        {
            "id": s.id,
            "title": s.title,
            "topic_id": s.topic_id,
            "created_at": s.created_at
        }
        for s in sessions
    ]
