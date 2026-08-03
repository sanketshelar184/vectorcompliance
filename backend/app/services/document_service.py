import json
import os
import logging
import uuid
import tempfile
from typing import Any

from fastapi import HTTPException, UploadFile
from sqlalchemy.orm import Session
from app.services.vector_service import (
    store_chunk,
    delete_document_vectors,
)
from app.models.company import Company
from app.models.company_framework import CompanyFramework
from app.models.document import Document
from app.models.document_chunk import DocumentChunk

from app.services.ai_service import analyze_document
from app.services.chunk_service import chunk_pages
from app.services.company_control_sync_service import (
    sync_company_controls,
)
from app.services.embedding_service import generate_embedding
from app.services.pdf_service import extract_pages
from app.services.plan_service import enforce_document_limit
from app.services.storage_service import (
    build_storage_key,
    delete_document_object,
    upload_document_bytes,
)


UPLOAD_FOLDER = "uploads"
logger = logging.getLogger(__name__)


async def upload_document(
    db: Session,
    current_user,
    company_id: int,
    file: UploadFile,
):
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="File name is required",
        )

    extension = os.path.splitext(
        file.filename
    )[1].lower()

    if extension != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported",
        )

    enforce_document_limit(
        db=db,
        current_user=current_user,
    )

    unique_name = (
        f"{uuid.uuid4()}{extension}"
    )

    path = build_storage_key(UPLOAD_FOLDER, unique_name)
    temp_path = None
    stored_object_uploaded = False

    try:
        contents = await file.read()

        if not contents:
            raise HTTPException(
                status_code=400,
                detail="Uploaded PDF is empty",
            )

        try:
            upload_document_bytes(
                key=path,
                body=contents,
                content_type=file.content_type or "application/pdf",
            )
            stored_object_uploaded = True
        except ValueError as error:
            raise HTTPException(
                status_code=500,
                detail=(
                    "Document storage is not configured correctly: "
                    f"{error}"
                ),
            ) from error

        try:
            with tempfile.NamedTemporaryFile(
                suffix=extension,
                delete=False,
            ) as temp_file:
                temp_file.write(contents)
                temp_path = temp_file.name

            pages = extract_pages(temp_path)
        finally:
            if temp_path:
                remove_local_file_if_exists(temp_path)

        if not pages:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Unable to extract pages "
                    "from the PDF"
                ),
            )

        text = "\n".join(
            str(page.get("text", ""))
            for page in pages
        ).strip()

        if not text:
            raise HTTPException(
                status_code=400,
                detail=(
                    "No readable text was found "
                    "in the PDF"
                ),
            )

        analysis = get_document_analysis(text)

        summary = normalize_text_list(
            analysis.get("summary")
        )

        keywords = normalize_text_list(
            analysis.get("keywords")
        )

        document_type = str(
            analysis.get(
                "document_type",
                "Unknown",
            )
            or "Unknown"
        )

        compliance = analysis.get(
            "compliance",
            {},
        )

        if not isinstance(compliance, dict):
            compliance = {}

        score = normalize_score(
            compliance.get("score", 0)
        )

        document = Document(
            company_id=company.id,
            filename=file.filename,
            stored_filename=unique_name,
            storage_path=path,
            file_type=(
                file.content_type
                or "application/pdf"
            ),
            file_size=len(contents),
            text_content=text,
            summary="\n".join(summary),
            keywords=", ".join(keywords),
            document_type=document_type,
            compliance_score=score,
            compliance_analysis=json.dumps(
                compliance
            ),
            status="UPLOADED",
        )

        db.add(document)
        db.flush()
        db.refresh(document)

        sync_active_framework(
            db=db,
            company_id=company.id,
            compliance=compliance,
        )

        create_document_chunks(
            db=db,
            document=document,
            company=company,
            pages=pages,
        )

        db.commit()
        db.refresh(document)

        return {
            "id": document.id,
            "filename": document.filename,
            "summary": document.summary,
            "keywords": document.keywords,
            "document_type": (
                document.document_type
            ),
            "compliance_score": (
                document.compliance_score
            ),
            "compliance_analysis": (
                document.compliance_analysis
            ),
            "status": document.status,
            "company_id": company.id,
        }

    except HTTPException:
        if stored_object_uploaded:
            cleanup_uploaded_document(path)
        db.rollback()
        raise

    except Exception as error:
        if stored_object_uploaded:
            cleanup_uploaded_document(path)
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Document upload failed. "
                "Please try again."
            ),
        ) from error


def get_document_analysis(
    text: str,
) -> dict[str, Any]:
    try:
        result = analyze_document(text)

        if not isinstance(result, dict):
            raise ValueError(
                "AI analysis returned invalid data"
            )

        return result

    except Exception as error:
        return {
            "summary": [
                (
                    "Document uploaded successfully. "
                    "AI analysis is temporarily "
                    "unavailable because the API "
                    "quota or service limit was reached."
                )
            ],
            "keywords": [],
            "document_type": (
                "Compliance Document"
            ),
            "compliance": {
                "score": 0,
                "risk_level": "NOT_ASSESSED",
                "passed_controls": [],
                "missing_controls": [],
                "recommendations": [
                    (
                        "Retry AI analysis after "
                        "the API quota resets."
                    )
                ],
            },
        }


def sync_active_framework(
    db: Session,
    company_id: int,
    compliance: dict[str, Any],
) -> None:
    company_framework = (
        db.query(CompanyFramework)
        .filter(
            CompanyFramework.company_id
            == company_id,
            CompanyFramework.status
            == "ACTIVE",
        )
        .first()
    )

    if company_framework is None:
        return

    try:
        sync_company_controls(
            db=db,
            company_framework_id=(
                company_framework.id
            ),
            compliance_result=compliance,
        )

    except Exception as error:
        db.rollback()


def create_document_chunks(
    db: Session,
    document: Document,
    company: Company,
    pages: list[dict[str, Any]],
) -> None:
    chunks = chunk_pages(pages)

    for index, chunk in enumerate(chunks):
        chunk_text = str(
            chunk.get("text", "")
        ).strip()

        if not chunk_text:
            continue

        page_number = int(
            chunk.get("page", 0)
        )

        embedding_status = "PENDING"

        try:
            embedding = generate_embedding(
                chunk_text
            )

            store_chunk(
                chunk_text=chunk_text,
                embedding=embedding,
                document_id=document.id,
                company_id=company.id,
                chunk_index=index,
                page_number=page_number,
            )

            embedding_status = "COMPLETED"

        except Exception as error:
            embedding_status = "FAILED"

        db_chunk = DocumentChunk(
            document_id=document.id,
            chunk_index=index,
            page_number=page_number,
            content=chunk_text,
            embedding_status=(
                embedding_status
            ),
        )

        db.add(db_chunk)


def normalize_text_list(
    value: Any,
) -> list[str]:
    if value is None:
        return []

    if isinstance(value, list):
        return [
            str(item).strip()
            for item in value
            if str(item).strip()
        ]

    if isinstance(value, str):
        return [
            item.strip()
            for item in value.splitlines()
            if item.strip()
        ]

    return [str(value).strip()]


def normalize_score(
    value: Any,
) -> int:
    try:
        score = int(float(value))
    except (TypeError, ValueError):
        score = 0

    return max(0, min(100, score))


def remove_local_file_if_exists(
    path: str | None,
) -> None:
    if not path:
        return

    if os.path.exists(path):
        os.remove(path)


def cleanup_uploaded_document(
    path: str,
) -> None:
    try:
        delete_document_object(path)
    except Exception as error:
        logger.warning(
            "Failed to clean up uploaded document %s: %s",
            path,
            error,
        )


def get_company_documents(
    db: Session,
    current_user,
    company_id: int,
):
    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        raise HTTPException(
            status_code=404,
            detail="Company not found",
        )

    return (
        db.query(Document)
        .filter(
            Document.company_id == company_id
        )
        .order_by(
            Document.uploaded_at.desc()
        )
        .all()
    )


def delete_document(
    db: Session,
    current_user,
    document_id: int,
):
    document = (
        db.query(Document)
        .join(Company)
        .filter(
            Document.id == document_id,
            Company.owner_id
            == current_user.id,
        )
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    try:
        delete_document_object(
            document.storage_path
        )

        delete_document_vectors(
            document.id
        )

        (
            db.query(DocumentChunk)
            .filter(
                DocumentChunk.document_id
                == document.id
            )
            .delete(
                synchronize_session=False
            )
        )

        db.delete(document)
        db.commit()

        return {
            "message": (
                "Document deleted successfully"
            )
        }

    except Exception as error:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Document deletion failed",
        ) from error
