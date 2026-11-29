import os
import re
import hashlib
import uuid
from typing import List, Dict, Any, Tuple
from sqlalchemy.orm import Session
from fastapi import UploadFile, HTTPException, status
from app.core.config import settings
from app.models.models import Document, DocumentChunk
from app.services.vector_store import vector_store

ALLOWED_EXTENSIONS = {".pdf", ".txt"}
MAX_FILE_SIZE = 35 * 1024 * 1024  # 35 MB

class DocumentService:
    @staticmethod
    def calculate_file_hash(content: bytes) -> str:
        return hashlib.sha256(content).hexdigest()

    @staticmethod
    def chunk_text(
        text: str,
        page_num: int = 1,
        chunk_size: int = 700,
        chunk_overlap: int = 120
    ) -> List[Dict[str, Any]]:
        """Sentence- and paragraph-aware boundary chunking with overlap."""
        chunks = []
        if not text or not text.strip():
            return chunks

        # Detect potential headings (lines ending with colon or short capitalized lines)
        paragraphs = [p.strip() for p in text.split("\n\n") if p.strip()]
        current_chunk = ""
        current_heading = "General Overview"
        paragraph_index = 1

        for p in paragraphs:
            lines = p.split("\n")
            if len(lines) == 1 and len(p) < 80 and (p.isupper() or p.endswith(":") or p.startswith("Unit") or p.startswith("Chapter") or p.startswith("Section")):
                current_heading = p.rstrip(":")

            sentences = re.split(r'(?<=[.?!])\s+', p)
            for s in sentences:
                s_clean = s.strip()
                if not s_clean:
                    continue

                if len(current_chunk) + len(s_clean) + 1 <= chunk_size:
                    current_chunk += (" " if current_chunk else "") + s_clean
                else:
                    if current_chunk:
                        chunk_id = str(uuid.uuid4())
                        chunks.append({
                            "chunk_id": chunk_id,
                            "text": current_chunk,
                            "page_number": page_num,
                            "section_heading": current_heading,
                            "paragraph_number": paragraph_index,
                            "content_hash": hashlib.sha256(current_chunk.encode('utf-8')).hexdigest()
                        })
                        paragraph_index += 1
                        overlap_start = max(0, len(current_chunk) - chunk_overlap)
                        current_chunk = current_chunk[overlap_start:].strip() + " " + s_clean
                    else:
                        current_chunk = s_clean

        if current_chunk.strip():
            chunk_id = str(uuid.uuid4())
            chunks.append({
                "chunk_id": chunk_id,
                "text": current_chunk.strip(),
                "page_number": page_num,
                "section_heading": current_heading,
                "paragraph_number": paragraph_index,
                "content_hash": hashlib.sha256(current_chunk.encode('utf-8')).hexdigest()
            })

        return chunks

    @staticmethod
    def extract_and_chunk_pdf(file_path: str) -> Tuple[int, List[Dict[str, Any]]]:
        """Extracts text page by page and returns chunks using pypdf/pymupdf."""
        all_chunks = []
        total_text_length = 0
        page_count = 0

        # Try pypdf first (pure Python, completely immune to Windows DLL AppLocker policies)
        try:
            import pypdf
            reader = pypdf.PdfReader(file_path)
            page_count = len(reader.pages)
            for page_idx, page in enumerate(reader.pages):
                page_text = page.extract_text() or ""
                total_text_length += len(page_text.strip())
                page_chunks = DocumentService.chunk_text(
                    page_text,
                    page_num=page_idx + 1,
                    chunk_size=settings.CHUNK_SIZE,
                    chunk_overlap=settings.CHUNK_OVERLAP
                )
                all_chunks.extend(page_chunks)
        except Exception as pypdf_err:
            # Fallback to PyMuPDF if pypdf encounters issues
            try:
                import fitz
                doc = fitz.open(file_path)
                page_count = len(doc)
                for page_idx in range(page_count):
                    page = doc[page_idx]
                    page_text = page.get_text("text") or ""
                    total_text_length += len(page_text.strip())
                    page_chunks = DocumentService.chunk_text(
                        page_text,
                        page_num=page_idx + 1,
                        chunk_size=settings.CHUNK_SIZE,
                        chunk_overlap=settings.CHUNK_OVERLAP
                    )
                    all_chunks.extend(page_chunks)
                doc.close()
            except Exception as fitz_err:
                raise ValueError(f"PDF extraction failed: {pypdf_err}; fallback: {fitz_err}")

        if total_text_length < 20:
            raise ValueError(
                "Uploaded PDF does not contain extractable digital text. It may be a scanned image. Please upload a searchable PDF or text document."
            )

        return page_count, all_chunks

    @staticmethod
    def extract_and_chunk_txt(file_path: str) -> Tuple[int, List[Dict[str, Any]]]:
        """Reads plain text file and returns chunks."""
        with open(file_path, "r", encoding="utf-8", errors="replace") as f:
            text = f.read()

        if len(text.strip()) < 10:
            raise ValueError("Uploaded text file is empty or contains insufficient content.")

        chunks = DocumentService.chunk_text(
            text,
            page_num=1,
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP
        )
        return 1, chunks

    @classmethod
    async def process_document_upload(
        cls,
        user_id: str,
        document_type: str,
        file: UploadFile,
        db: Session
    ) -> Document:
        filename = file.filename or "uploaded_file"
        _, ext = os.path.splitext(filename.lower())

        if ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format '{ext}'. Only PDF and TXT files are accepted."
            )

        content = await file.read()
        file_size = len(content)

        if file_size > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File exceeds maximum allowed size of {MAX_FILE_SIZE // (1024 * 1024)} MB."
            )

        content_hash = cls.calculate_file_hash(content)

        # Check duplicate
        existing = db.query(Document).filter(
            Document.user_id == user_id,
            Document.content_hash == content_hash
        ).first()

        if existing:
            return existing

        unique_name = f"{uuid.uuid4()}_{filename}"
        saved_path = os.path.join(settings.UPLOAD_DIR, unique_name)

        with open(saved_path, "wb") as f:
            f.write(content)

        doc_record = Document(
            user_id=user_id,
            filename=unique_name,
            original_name=filename,
            document_type=document_type,
            file_size=file_size,
            mime_type=file.content_type or "application/octet-stream",
            file_path=saved_path,
            status="processing",
            content_hash=content_hash
        )
        db.add(doc_record)
        db.commit()
        db.refresh(doc_record)

        try:
            if ext == ".pdf":
                page_count, chunks = cls.extract_and_chunk_pdf(saved_path)
            else:
                page_count, chunks = cls.extract_and_chunk_txt(saved_path)

            doc_record.page_count = page_count
            doc_record.chunk_count = len(chunks)

            # Store chunks in relational DB
            db_chunks = []
            for i, c in enumerate(chunks):
                db_chunk = DocumentChunk(
                    user_id=user_id,
                    document_id=doc_record.id,
                    chunk_index=i,
                    page_number=c["page_number"],
                    section_heading=c["section_heading"],
                    paragraph_number=c["paragraph_number"],
                    text=c["text"],
                    content_hash=c["content_hash"],
                    chroma_id=c["chunk_id"]
                )
                db_chunks.append(db_chunk)

            db.bulk_save_objects(db_chunks)

            # Store in ChromaDB
            vector_store.add_chunks(
                user_id=user_id,
                document_id=doc_record.id,
                document_type=document_type,
                filename=filename,
                chunks=chunks
            )

            doc_record.status = "ready"
            db.commit()
            db.refresh(doc_record)

            # Automatically extract syllabus topics after upload
            if document_type == "syllabus":
                try:
                    from app.services.syllabus_service import SyllabusService
                    SyllabusService.analyze_syllabus(user_id=user_id, db=db)
                except Exception as syl_err:
                    print(f"[DocumentService] Syllabus topic extraction error: {syl_err}")
            elif document_type == "notes":
                from app.models.models import Topic
                if db.query(Topic).filter(Topic.user_id == user_id).count() == 0:
                    try:
                        from app.services.syllabus_service import SyllabusService
                        SyllabusService.analyze_syllabus(user_id=user_id, db=db)
                    except Exception as syl_err:
                        print(f"[DocumentService] Notes fallback topic extraction error: {syl_err}")

        except Exception as e:
            doc_record.status = "failed"
            doc_record.error_message = str(e)
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Document extraction failed: {str(e)}"
            )

        return doc_record

    @classmethod
    def delete_document(cls, user_id: str, document_id: str, db: Session):
        doc = db.query(Document).filter(
            Document.id == document_id,
            Document.user_id == user_id
        ).first()

        if not doc:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

        # Remove from vector store
        vector_store.delete_document_chunks(user_id=user_id, document_id=document_id)

        # Remove file from disk
        if os.path.exists(doc.file_path):
            try:
                os.remove(doc.file_path)
            except Exception as e:
                print(f"[DocumentService] Failed to remove file {doc.file_path}: {e}")

        # Delete from DB
        db.delete(doc)
        db.commit()
        return True
