import logging

from fastapi import APIRouter, UploadFile, File, Form
from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session
from io import BytesIO
from fastapi.responses import StreamingResponse

from app.db.database import get_db
from app.dependencies.auth import get_current_user

from app.models.user import User
from app.models.company import Company

from app.services.document_service import (
    upload_document,
    get_company_documents,
    delete_document,
)
from app.models.document import Document
from app.services.storage_service import open_document_object


logger = logging.getLogger(__name__)


router = APIRouter(
    prefix="/documents",
    tags=["Documents"],
)


@router.post("/upload")
async def upload(
    company_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):

    return await upload_document(
        db,
        current_user,
        company_id,
        file,
    )
  
@router.get("/company/{company_id}")
def list_documents(
    company_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    return get_company_documents(
        db,
        current_user,
        company_id,
    )


@router.get("/view/{document_id}")
def view_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = (
        db.query(Document)
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id,
        )
        .filter(Document.id == document_id)
        .first()
    )

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found",
        )

    try:
        content = open_document_object(document.storage_path)
    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=(
                "The original PDF is no longer available. "
                "Please delete this document and upload it again."
            ),
        ) from error
    except Exception as error:
        logger.exception(
            "Unable to open stored PDF for document %s",
            document_id,
        )
        raise HTTPException(
            status_code=503,
            detail=(
                "Document storage is temporarily unavailable. "
                "Please try again shortly."
            ),
        ) from error

    headers = {
        "Content-Disposition": (
            f'inline; filename="{document.filename}"'
        )
    }

    return StreamingResponse(
        BytesIO(content),
        media_type="application/pdf",
        headers=headers,
    )
    
@router.delete("/{document_id}")
def remove_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return delete_document(
        db,
        current_user,
        document_id,
    )    
