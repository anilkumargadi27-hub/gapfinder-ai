import chromadb
from chromadb.config import Settings as ChromaSettings
from typing import List, Dict, Any, Optional
from app.core.config import settings
from app.services.embeddings import embedding_service

class VectorStoreService:
    def __init__(self):
        self.client = chromadb.PersistentClient(
            path=settings.CHROMA_DB_PATH,
            settings=ChromaSettings(anonymized_telemetry=False)
        )
        self.collection = self.client.get_or_create_collection(
            name="gapfinder_knowledge_chunks",
            metadata={"description": "Study materials and syllabus chunks for GapFinder AI"}
        )

    def add_chunks(
        self,
        user_id: str,
        document_id: str,
        document_type: str,
        filename: str,
        chunks: List[Dict[str, Any]]
    ):
        """Adds text chunks with embeddings and metadata to ChromaDB."""
        if not chunks:
            return

        texts = [c["text"] for c in chunks]
        embeddings = embedding_service.embed_batch(texts)

        ids = [c["chunk_id"] for c in chunks]
        metadatas = [
            {
                "user_id": user_id,
                "document_id": document_id,
                "document_type": document_type,
                "filename": filename,
                "page_number": int(c.get("page_number", 1)),
                "section_heading": str(c.get("section_heading", "General")),
                "paragraph_number": int(c.get("paragraph_number", 1)),
                "chunk_id": c["chunk_id"]
            }
            for c in chunks
        ]

        self.collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas
        )

    def search(
        self,
        user_id: str,
        query: str,
        document_type: Optional[str] = None,
        top_k: int = 4,
        threshold: float = 0.4
    ) -> List[Dict[str, Any]]:
        """Strict authenticated user-filtered semantic search with relevance scoring."""
        query_embedding = embedding_service.embed_text(query)

        # Build user isolation filter
        where_filter: Dict[str, Any] = {"user_id": user_id}
        if document_type:
            where_filter = {
                "$and": [
                    {"user_id": user_id},
                    {"document_type": document_type}
                ]
            }

        try:
            results = self.collection.query(
                query_embeddings=[query_embedding],
                n_results=min(top_k * 2, 20),
                where=where_filter,
                include=["documents", "metadatas", "distances"]
            )
        except Exception as e:
            print(f"[VectorStore] Query failed or empty collection: {e}")
            return []

        hits: List[Dict[str, Any]] = []
        if not results or not results["ids"] or not results["ids"][0]:
            return hits

        ids = results["ids"][0]
        documents = results["documents"][0]
        metadatas = results["metadatas"][0]
        distances = results["distances"][0]

        for i in range(len(ids)):
            # In Chroma, distance is cosine distance (0 to 2)
            # Relevance score = 1 - (distance / 2) or standard similarity
            dist = distances[i] if distances else 0.5
            relevance = max(0.0, min(1.0, 1.0 - (dist / 2.0)))

            if relevance >= threshold:
                hits.append({
                    "chunk_id": ids[i],
                    "text": documents[i],
                    "metadata": metadatas[i],
                    "relevance_score": round(float(relevance), 4)
                })

        # Sort descending by relevance score
        hits.sort(key=lambda x: x["relevance_score"], reverse=True)
        return hits[:top_k]

    def delete_document_chunks(self, user_id: str, document_id: str):
        """Removes all chunks belonging to a deleted document for a specific user."""
        try:
            self.collection.delete(
                where={
                    "$and": [
                        {"user_id": user_id},
                        {"document_id": document_id}
                    ]
                }
            )
        except Exception as e:
            print(f"[VectorStore] Error deleting chunks for doc {document_id}: {e}")

    def reset_user_chunks(self, user_id: str):
        """Deletes all chunks for a specific user."""
        try:
            self.collection.delete(where={"user_id": user_id})
        except Exception as e:
            print(f"[VectorStore] Error resetting user chunks: {e}")

vector_store = VectorStoreService()
