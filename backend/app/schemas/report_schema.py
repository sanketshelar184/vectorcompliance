from __future__ import annotations

from typing import List

from pydantic import BaseModel


# ------------------------------------------------------------------
# Shared Models
# ------------------------------------------------------------------


class OrganizationSummary(BaseModel):
    name: str
    industry: str
    employees: int
    primary_framework: str


class DashboardSummary(BaseModel):
    compliance_score: int
    risk_score: int
    active_audits: int
    open_findings: int
    completed_controls: int
    pending_controls: int


class ComplianceFramework(BaseModel):
    name: str
    score: int
    status: str


class ComplianceSummary(BaseModel):
    overall_status: str
    frameworks: List[ComplianceFramework]
    gaps: int
    recommendation: str


class HighestRisk(BaseModel):
    title: str
    score: float
    owner: str


class RiskSummary(BaseModel):
    critical: int
    high: int
    medium: int
    low: int
    highest_risk: HighestRisk


class AuditSummary(BaseModel):
    active: int
    scheduled: int
    completed: int
    last_audit: str
    next_audit: str


class RecentActivity(BaseModel):
    time: str
    event: str


# ------------------------------------------------------------------
# Report Models
# ------------------------------------------------------------------


class ExecutiveReport(BaseModel):
    report_type: str
    generated_at: str
    organization: OrganizationSummary
    summary: DashboardSummary
    compliance: ComplianceSummary
    risks: RiskSummary
    audits: AuditSummary
    recent_activity: List[RecentActivity]


class ComplianceReport(BaseModel):
    report_type: str
    generated_at: str
    organization: OrganizationSummary
    compliance: ComplianceSummary
    recent_activity: List[RecentActivity]


class RiskReport(BaseModel):
    report_type: str
    generated_at: str
    organization: OrganizationSummary
    risks: RiskSummary
    recent_activity: List[RecentActivity]


class AuditReport(BaseModel):
    report_type: str
    generated_at: str
    organization: OrganizationSummary
    audits: AuditSummary
    recent_activity: List[RecentActivity]


class CompanyReport(BaseModel):
    company: str
    overall_score: int
    grade: str
    total_documents: int
    total_controls: int
    verified_evidence: int
    pending_evidence: int
    risks: dict[str, int]
    score_breakdown: dict[str, int]
    recommendations: List[str]
    executive_summary: str
