from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.core.config import settings
from app.services.vector_store import vector_store
from app.models.models import RetrievalLog

class RetrievalService:
    """Stage A: Independent Retrieval Layer.
    Strictly responsible for semantic search, thresholding, and user-isolated evidence gathering.
    NEVER generates academic answers.
    """

    @staticmethod
    def retrieve_evidence(
        user_id: str,
        query: str,
        document_type: Optional[str] = "notes",
        top_k: int = 4,
        threshold: float = 0.4,
        db: Optional[Session] = None
    ) -> Dict[str, Any]:
        hits = vector_store.search(
            user_id=user_id,
            query=query,
            document_type=document_type,
            top_k=top_k,
            threshold=threshold
        )

        has_sufficient_context = len(hits) > 0 and hits[0]["relevance_score"] >= threshold
        top_score = hits[0]["relevance_score"] if hits else 0.0

        # Log retrieval operation for RAG Inspector
        if db:
            try:
                retrieval_log = RetrievalLog(
                    user_id=user_id,
                    query_text=query,
                    document_type=document_type or "all",
                    top_k=top_k,
                    retrieved_chunk_ids=[h["chunk_id"] for h in hits],
                    relevance_scores=[h["relevance_score"] for h in hits],
                )
                db.add(retrieval_log)
                db.commit()
            except Exception as e:
                print(f"[RetrievalService] Error logging retrieval: {e}")

        return {
            "query": query,
            "document_type": document_type,
            "chunks": hits,
            "has_sufficient_context": has_sufficient_context,
            "top_score": top_score,
            "count": len(hits)
        }

retrieval_service = RetrievalService()
