from sqlalchemy.orm import Session
from app.services.ai_service import ask_llm
from app.models.company import Company
from app.models.document import Document
from app.models.risk import Risk
from app.models.evidence import Evidence
from app.models.company_framework import CompanyFramework
from app.models.company_control import CompanyControl


def build_company_context(
    db: Session,
    company_id: int,
):
    """
    Collects all company information for AI.
    """

    company = (
        db.query(Company)
        .filter(Company.id == company_id)
        .first()
    )

    documents = (
        db.query(Document)
        .filter(Document.company_id == company_id)
        .all()
    )

    risks = (
        db.query(Risk)
        .filter(Risk.company_id == company_id)
        .all()
    )

    frameworks = (
        db.query(CompanyFramework)
        .filter(
            CompanyFramework.company_id == company_id
        )
        .all()
    )

    controls = (
        db.query(CompanyControl)
        .join(
            CompanyFramework,
            CompanyFramework.id
            == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company_id
        )
        .all()
    )

    evidence = (
        db.query(Evidence)
        .join(
            CompanyControl,
            CompanyControl.id
            == Evidence.company_control_id,
        )
        .join(
            CompanyFramework,
            CompanyFramework.id
            == CompanyControl.company_framework_id,
        )
        .filter(
            CompanyFramework.company_id == company_id
        )
        .all()
    )

    return {
        "company": company,
        "documents": documents,
        "risks": risks,
        "frameworks": frameworks,
        "controls": controls,
        "evidence": evidence,
    }
    



def generate_compliance_assessment(
    db: Session,
    company_id: int,
):
    """
    Generates an executive AI compliance assessment.
    """

    context = build_company_context(
        db=db,
        company_id=company_id,
    )

    company = context["company"]
    documents = context["documents"]
    risks = context["risks"]
    frameworks = context["frameworks"]
    controls = context["controls"]
    evidence = context["evidence"]

    high = len([r for r in risks if r.severity == "HIGH"])
    medium = len([r for r in risks if r.severity == "MEDIUM"])
    low = len([r for r in risks if r.severity == "LOW"])

    verified = len(
        [e for e in evidence if e.status == "VERIFIED"]
    )

    pending = len(
        [e for e in evidence if e.status == "PENDING"]
    )

    prompt = f"""
You are a Senior Compliance Consultant.

Company:
{company.name}

Industry:
{company.industry}

Country:
{company.country}

Statistics

Documents: {len(documents)}

Frameworks: {len(frameworks)}

Controls: {len(controls)}

Verified Evidence: {verified}

Pending Evidence: {pending}

High Risks: {high}

Medium Risks: {medium}

Low Risks: {low}

Prepare a professional executive compliance report.

Include:

1. Executive Summary

2. Compliance Strengths

3. Compliance Gaps

4. Business Risks

5. Priority Actions

6. Estimated Compliance Improvement

7. Next 30-Day Roadmap

Respond in Markdown.
"""

    return ask_llm(
        context="",
        question=prompt,
    )    