from app.models.company_framework import CompanyFramework
from app.models.company_control import CompanyControl

from app.core.config import QDRANT_COLLECTION_NAME
from app.services.embedding_service import generate_embedding
from app.core.qdrant import get_client
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.document import Document
from app.models.framework import Framework
from app.models.control import Control
from app.models.risk import Risk
from app.models.audit import Audit

from app.schemas.search import SearchItem, SearchResponse


COLLECTION_NAME = QDRANT_COLLECTION_NAME


def search_chunks(query: str, company_id: int, limit: int = 5):

    embedding = generate_embedding(
        query,
        task_type="RETRIEVAL_QUERY",
    )
    client = get_client()

    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=embedding,
        limit=limit,
        with_payload=True,
        query_filter={
            "must": [
                {
                    "key": "company_id",
                    "match": {
                        "value": company_id
                    }
                }
            ]
        }
    )

    return results.points



def search_document_chunks(
    query: str,
    document_id: int,
    limit: int = 5,
):
    embedding = generate_embedding(
        query,
        task_type="QUESTION_ANSWERING",
    )
    client = get_client()

    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=embedding,
        limit=limit,
        with_payload=True,
        query_filter={
            "must": [
                {
                    "key": "document_id",
                    "match": {
                        "value": document_id
                    }
                }
            ]
        },
    )

    return results.points



def global_search(db: Session, company_id: int, query: str):
    results = {
        "documents": [],
        "frameworks": [],
        "controls": [],
        "risks": [],
        "audits": [],
    }

    q = f"%{query}%"

    # 1. Documents (Change 'filename' to your actual column if different)
    try:
        docs = db.query(Document).filter(
            Document.company_id == company_id,
            Document.filename.ilike(q) # <-- Make sure 'filename' exists in your Document model
        ).limit(5).all()
        results["documents"] = [{"id": d.id, "title": d.filename, "type": "Document"} for d in docs]
    except Exception as e:
        print(f"Search docs error: {e}")

    # 2. Frameworks
    try:
        fws = db.query(CompanyFramework).filter(
            CompanyFramework.company_id == company_id
        ).join(Framework).filter(
            Framework.name.ilike(q) # <-- Make sure 'name' exists in Framework model
        ).limit(5).all()
        results["frameworks"] = [{"id": f.id, "title": f.framework.name, "type": "Framework"} for f in fws]
    except Exception as e:
        print(f"Search frameworks error: {e}")

    # 3. Controls
    try:
        ctrls = db.query(CompanyControl).filter(
            CompanyControl.company_id == company_id
        ).join(Control).filter(
            Control.name.ilike(q) # <-- Change 'name' to 'title' or 'code' if that's what your model uses
        ).limit(5).all()
        results["controls"] = [{"id": c.id, "title": c.control.name, "type": "Control"} for c in ctrls]
    except Exception as e:
        print(f"Search controls error: {e}")

    # 4. Risks (Comment out or fix if you don't have a Risk model yet)
    """
    try:
        risks = db.query(Risk).filter(
            Risk.company_id == company_id,
            Risk.title.ilike(q)
        ).limit(5).all()
        results["risks"] = [{"id": r.id, "title": r.title, "type": "Risk"} for r in risks]
    except Exception as e:
        print(f"Search risks error: {e}")
    """

    # 5. Audits (Comment out or fix if you don't have an Audit model yet)
    """
    try:
        audits = db.query(Audit).filter(
            Audit.company_id == company_id,
            Audit.title.ilike(q)
        ).limit(5).all()
        results["audits"] = [{"id": a.id, "title": a.title, "type": "Audit"} for a in audits]
    except Exception as e:
        print(f"Search audits error: {e}")
    """

    return results
