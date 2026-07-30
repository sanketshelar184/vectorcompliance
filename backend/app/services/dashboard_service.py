from sqlalchemy.orm import Session
from sqlalchemy import func
from collections import Counter
import json
from app.models.company import Company
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.company_control import CompanyControl
from app.schemas.dashboard import ComplianceDashboard



def get_dashboard_stats(
    db: Session,
    current_user,
):
    """
    Return dashboard statistics for the current user.
    """

    # Total companies
    companies = (
        db.query(Company)
        .filter(
            Company.owner_id == current_user.id
        )
        .count()
    )

    # Total documents
    documents = (
        db.query(Document)
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id
        )
        .count()
    )

    # Total chunks (temporary AI usage metric)
    questions = (
        db.query(DocumentChunk)
        .join(
            Document,
            Document.id == DocumentChunk.document_id,
        )
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id
        )
        .count()
    )

    # Total storage used
    storage = (
        db.query(
            func.coalesce(
                func.sum(Document.file_size),
                0,
            )
        )
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id
        )
        .scalar()
    )
    average_score = (
    db.query(
        func.avg(Document.compliance_score)
    )
    .join(
        Company,
        Company.id == Document.company_id,
    )
    .filter(
        Company.owner_id == current_user.id
    )
    .scalar()
)

    high_risk = (
        db.query(Document)
        .join(Company)
        .filter(
            Company.owner_id == current_user.id,
            Document.compliance_score < 60,
        )
        .count()
    )

    medium_risk = (
        db.query(Document)
        .join(Company)
        .filter(
            Company.owner_id == current_user.id,
            Document.compliance_score >= 60,
            Document.compliance_score < 80,
        )
        .count()
    )

    low_risk = (
        db.query(Document)
        .join(Company)
        .filter(
            Company.owner_id == current_user.id,
            Document.compliance_score >= 80,
        )
        .count()
    )
    recent_documents = (
        db.query(Document)
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id,
        )
        .order_by(
            Document.uploaded_at.desc()
        )
        .limit(5)
        .all()
    )
    
    top_risk_documents = (
        db.query(Document)
        .join(
            Company,
            Company.id == Document.company_id,
        )
        .filter(
            Company.owner_id == current_user.id,
        )
        .order_by(
            Document.compliance_score.asc()
        )
        .limit(5)
        .all()
    )
    return {
        "companies": companies,
        "documents": documents,
        "questions": questions,
        "storage": storage,

        "average_score": round(average_score or 0),

        "high_risk": high_risk,
        "medium_risk": medium_risk,
        "low_risk": low_risk,
        "recent_documents": [
            {
                "id": doc.id,
                "filename": doc.filename,
                "uploaded_at": doc.uploaded_at,
                "score": doc.compliance_score,
            }
            for doc in recent_documents
        ],
        "top_risk_documents": [
            {
                "id": doc.id,
                "filename": doc.filename,
                "score": doc.compliance_score,
            }
            for doc in top_risk_documents
        ],  
    }
    
def get_company_dashboard(
    db: Session,
    current_user,
    company_id: int,
):
    """
    Returns AI Compliance Dashboard for one company.
    """

    company = (
        db.query(Company)
        .filter(
            Company.id == company_id,
            Company.owner_id == current_user.id,
        )
        .first()
    )

    if company is None:
        return None

    documents = (
        db.query(Document)
        .filter(Document.company_id == company_id)
        .all()
    )

    if len(documents) == 0:
        return {
            "overall_score": 0,
            "average_score": 0,
            "total_documents": 0,
            "high_risk": 0,
            "medium_risk": 0,
            "low_risk": 0,
            "documents": [],
            "top_missing": [],
        }

    total_score = 0

    high = 0
    medium = 0
    low = 0

    missing_counter = Counter()

    document_scores = []

    for document in documents:

        score = document.compliance_score or 0

        total_score += score

        if score >= 80:
            low += 1
        elif score >= 60:
            medium += 1
        else:
            high += 1

        document_scores.append(
            {
                "id": document.id,
                "filename": document.filename,
                "score": score,
            }
        )

        if document.compliance_analysis:

            try:

                analysis = json.loads(
                    document.compliance_analysis
                )

                for item in analysis.get(
                    "missing",
                    [],
                ):
                    missing_counter[item] += 1

            except Exception:
                pass

    average = round(total_score / len(documents))

    return {
        "overall_score": average,
        "average_score": average,
        "total_documents": len(documents),
        "high_risk": high,
        "medium_risk": medium,
        "low_risk": low,
        "documents": document_scores,
        "top_missing": [
            item
            for item, _ in missing_counter.most_common(5)
        ],
    }   
    
def get_framework_dashboard(
    db: Session,
    company_framework_id: int,
):
    controls = (
        db.query(CompanyControl)
        .filter(
            CompanyControl.company_framework_id == company_framework_id,
        )
        .all()
    )

    total = len(controls)

    compliant = sum(c.status == "COMPLIANT" for c in controls)
    partial = sum(c.status == "PARTIALLY_COMPLIANT" for c in controls)
    non_compliant = sum(c.status == "NON_COMPLIANT" for c in controls)
    not_assessed = sum(c.status == "NOT_ASSESSED" for c in controls)

    average_score = (
        db.query(func.avg(CompanyControl.score))
        .filter(
            CompanyControl.company_framework_id == company_framework_id,
        )
        .scalar()
        or 0
    )

    compliance_percentage = (
        (compliant / total) * 100
        if total > 0
        else 0
    )

    return ComplianceDashboard(
        total_controls=total,
        compliant_controls=compliant,
        non_compliant_controls=non_compliant,
        partially_compliant_controls=partial,
        not_assessed_controls=not_assessed,
        compliance_percentage=round(compliance_percentage, 2),
        average_score=round(float(average_score), 2),
    )    
    