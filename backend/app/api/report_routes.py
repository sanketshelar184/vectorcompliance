from fastapi import APIRouter, HTTPException, status

from app.services.report_service import ReportService
from app.services.report_service import generate_company_report
from fastapi import Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from fastapi.responses import StreamingResponse
from io import BytesIO

from app.services.plan_service import (
    enforce_export_limit,
    record_export,
)
from app.schemas.report_schema import (
    AuditReport,
    CompanyReport,
    ComplianceReport,
    ExecutiveReport,
    RiskReport,
)

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)

report_service = ReportService()


@router.get("/health")
async def report_service_health():
    """
    Health check endpoint for the reporting module.
    """

    return {
        "status": "healthy",
        "service": "Report Service",
    }


@router.get("/executive", response_model=ExecutiveReport)
async def get_executive_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate Executive Report.
    """

    try:
        return report_service.generate_executive_report(
            db=db,
            current_user=current_user,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )


@router.get("/compliance", response_model=ComplianceReport)
async def get_compliance_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate Compliance Report.
    """

    try:
        return report_service.generate_compliance_report(
            db=db,
            current_user=current_user,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )


@router.get("/risk", response_model=RiskReport)
async def get_risk_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate Risk Report.
    """

    try:
        return report_service.generate_risk_report(
            db=db,
            current_user=current_user,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )
@router.get("/company/{company_id}/pdf")
def download_company_report(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.services.pdf_report_service import generate_company_pdf

    enforce_export_limit(
        db=db,
        current_user=current_user,
    )

    report = generate_company_report(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )

    pdf = generate_company_pdf(report)

    record_export(
        db=db,
        current_user=current_user,
        company_id=company_id,
        report_type="company",
    )

    return StreamingResponse(
        BytesIO(pdf),
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="company_{company_id}_report.pdf"',
        },
    )

@router.get("/audit", response_model=AuditReport)
async def get_audit_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Generate Audit Report.
    """

    try:
        return report_service.generate_audit_report(
            db=db,
            current_user=current_user,
        )

    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        )
        
@router.get("/company/{company_id}", response_model=CompanyReport)
def company_report(
    company_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return generate_company_report(
        db=db,
        current_user=current_user,
        company_id=company_id,
    )        
