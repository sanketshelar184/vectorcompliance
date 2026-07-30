from pydantic import BaseModel


class RiskSummary(BaseModel):
    high: int
    medium: int
    low: int


class ReportResponse(BaseModel):
    company: str

    overall_score: int

    total_documents: int

    total_controls: int

    verified_evidence: int

    pending_evidence: int

    risks: RiskSummary

    top_missing_controls: list[str]

    ai_summary: str

    recommendations: list[str]