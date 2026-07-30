from pydantic import BaseModel


class ComplianceDashboard(BaseModel):
    total_controls: int
    compliant_controls: int
    non_compliant_controls: int
    partially_compliant_controls: int
    not_assessed_controls: int

    compliance_percentage: float
    average_score: float