from typing import List

from pydantic import BaseModel


class RiskDistribution(BaseModel):
    high: int
    medium: int
    low: int


class HealthBreakdown(BaseModel):
    documents: int
    controls: int
    evidence: int
    risk: int
    framework: int


class FrameworkCoverageItem(BaseModel):
    framework: str
    coverage: int


class TrendPoint(BaseModel):
    month: str
    score: int


class Prediction(BaseModel):
    current: int | None = None
    potential: int | None = None
    confidence: int | None = None


class CompanyAnalyticsResponse(BaseModel):
    company: str
    overall_score: int
    total_documents: int
    total_controls: int
    verified_evidence: int
    pending_evidence: int
    risk_distribution: RiskDistribution
    health_breakdown: HealthBreakdown
    framework_coverage: List[FrameworkCoverageItem]
    compliance_trend: List[TrendPoint]
    prediction: Prediction
