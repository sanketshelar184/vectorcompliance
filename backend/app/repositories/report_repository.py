from __future__ import annotations

from typing import Any, Dict, List


class ReportRepository:
    """
    Legacy repository retained for compatibility.

    New report flows use the database-backed ReportService.
    """

    def get_organization(self) -> Dict[str, Any]:
        return {
            "name": "VectorCompliance AI",
            "industry": "Technology",
            "employees": 240,
            "primary_framework": "ISO 27001",
        }

    def get_dashboard_metrics(self) -> Dict[str, Any]:
        return {
            "compliance_score": 92,
            "risk_score": 18,
            "active_audits": 3,
            "open_findings": 7,
            "completed_controls": 184,
            "pending_controls": 16,
        }

    def get_compliance_summary(self) -> Dict[str, Any]:
        return {
            "overall_status": "Compliant",
            "frameworks": [
                {
                    "name": "ISO 27001",
                    "score": 94,
                    "status": "Healthy",
                },
                {
                    "name": "SOC 2",
                    "score": 89,
                    "status": "Needs Attention",
                },
            ],
            "gaps": 5,
            "recommendation": (
                "Prioritize evidence collection "
                "for remaining high-priority controls."
            ),
        }

    def get_risk_summary(self) -> Dict[str, Any]:
        return {
            "critical": 2,
            "high": 5,
            "medium": 11,
            "low": 18,
            "highest_risk": {
                "title": "Third-party vendor access",
                "score": 9.2,
                "owner": "Security Team",
            },
        }

    def get_audit_summary(self) -> Dict[str, Any]:
        return {
            "active": 3,
            "scheduled": 2,
            "completed": 14,
            "last_audit": "2026-07-01",
            "next_audit": "2026-08-15",
        }

    def get_recent_activity(self) -> List[Dict[str, Any]]:
        return [
            {
                "time": "2 hours ago",
                "event": "Risk assessment updated",
            },
            {
                "time": "Yesterday",
                "event": "ISO 27001 evidence uploaded",
            },
            {
                "time": "2 days ago",
                "event": "Quarterly audit completed",
            },
            {
                "time": "4 days ago",
                "event": "Compliance score recalculated",
            },
        ]
