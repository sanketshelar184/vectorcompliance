import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

os.environ.setdefault("ENVIRONMENT", "development")
os.environ.setdefault("USE_LOCAL_SQLITE", "true")
os.environ.setdefault("DATABASE_URL", "sqlite:///./test_vectorcompliance.db")

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.db.database import Base
from app.models.audit import Audit
from app.models.company import Company
from app.models.company_control import CompanyControl
from app.models.company_framework import CompanyFramework
from app.models.document import Document
from app.models.framework import Framework
from app.models.risk import Risk
from app.models.task import Task
from app.main import app
from app.dependencies.auth import get_current_owner_user
from app.db.database import get_db
from app.services.auth_service import create_user


class ApiIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db_fd, cls.db_path = tempfile.mkstemp(suffix=".db")
        os.close(cls.db_fd)
        cls.database_url = f"sqlite:///{cls.db_path}"
        cls.engine = create_engine(
            cls.database_url,
            connect_args={"check_same_thread": False},
        )
        cls.SessionLocal = sessionmaker(
            autocommit=False,
            autoflush=False,
            bind=cls.engine,
        )
        Base.metadata.create_all(bind=cls.engine)

        def override_get_db():
            db = cls.SessionLocal()
            try:
                yield db
            finally:
                db.close()

        app.dependency_overrides[get_db] = override_get_db

    @classmethod
    def tearDownClass(cls):
        app.dependency_overrides.clear()
        cls.engine.dispose()

    def setUp(self):
        self.db = self.SessionLocal()
        self.client = TestClient(app)

        email_local_part = self._testMethodName.replace("test_", "")
        test_email = f"{email_local_part}@example.com"

        self.user = create_user(
            self.db,
            full_name="Test Owner",
            email=test_email,
            password="Password123!",
            plan_tier="pro",
        )
        self.user.is_owner = True
        self.user.account_role = "OWNER"
        self.db.commit()
        self.db.refresh(self.user)

        self.company = Company(
            name="Acme Compliance",
            industry="Technology",
            country="India",
            owner_id=self.user.id,
            company_size="51-200",
            status="ACTIVE",
        )
        self.db.add(self.company)
        self.db.commit()
        self.db.refresh(self.company)

        framework_suffix = self._testMethodName.replace("test_", "")
        self.framework = Framework(
            name=f"ISO 27001 {framework_suffix}",
            code=f"ISO27001_{framework_suffix}",
            version="2022",
            is_active=True,
        )
        self.db.add(self.framework)
        self.db.commit()
        self.db.refresh(self.framework)

        self.company_framework = CompanyFramework(
            company_id=self.company.id,
            framework_id=self.framework.id,
            is_primary=True,
            status="ACTIVE",
        )
        self.db.add(self.company_framework)
        self.db.commit()
        self.db.refresh(self.company_framework)

        self.control = CompanyControl(
            company_framework_id=self.company_framework.id,
            control_id=1,
            status="COMPLIANT",
            score=95,
        )
        self.db.add(self.control)
        self.db.commit()
        self.db.refresh(self.control)

        self.document = Document(
            company_id=self.company.id,
            filename="policy.pdf",
            stored_filename="stored-policy.pdf",
            storage_path="/tmp/policy.pdf",
            file_type="pdf",
            file_size=1024,
            text_content=(
                "Acme Compliance requires annual access reviews "
                "and encrypts all production backups."
            ),
            status="UPLOADED",
            compliance_score=88,
        )
        self.db.add(self.document)
        self.db.commit()
        self.db.refresh(self.document)

        self.risk = Risk(
            company_id=self.company.id,
            title="Unencrypted backups",
            severity="HIGH",
            likelihood="HIGH",
            status="OPEN",
            owner_id=self.user.id,
        )
        self.db.add(self.risk)

        self.audit = Audit(
            company_id=self.company.id,
            framework_id=self.framework.id,
            title="Annual ISO Audit",
            status="PLANNED",
            audit_type="INTERNAL",
        )
        self.db.add(self.audit)

        self.task = Task(
            company_id=self.company.id,
            title="Review access policy",
            priority="HIGH",
            status="OPEN",
        )
        self.db.add(self.task)
        self.db.commit()

        app.dependency_overrides[get_current_owner_user] = lambda: self.user

    def tearDown(self):
        app.dependency_overrides.pop(get_current_owner_user, None)
        self.client.close()
        self.db.close()

    def test_login_accepts_valid_credentials(self):
        response = self.client.post(
            "/auth/login",
            json={
                "email": self.user.email,
                "password": "Password123!",
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertIn("access_token", payload)
        self.assertEqual(payload["token_type"], "bearer")

    def test_document_view_is_restricted_to_company_owner(self):
        other_user = create_user(
            self.db,
            full_name="Other User",
            email=f"other-{self._testMethodName}@example.com",
            password="Password123!",
            plan_tier="pro",
        )
        self.db.commit()

        token = self.client.post(
            "/auth/login",
            json={
                "email": other_user.email,
                "password": "Password123!",
            },
        ).json()["access_token"]

        response = self.client.get(
            f"/documents/view/{self.document.id}",
            headers={"Authorization": f"Bearer {token}"},
        )

        self.assertEqual(response.status_code, 404)

    def test_missing_document_file_requests_reupload(self):
        token = self.client.post(
            "/auth/login",
            json={
                "email": self.user.email,
                "password": "Password123!",
            },
        ).json()["access_token"]

        with patch(
            "app.api.document.open_document_object",
            side_effect=FileNotFoundError(self.document.storage_path),
        ):
            response = self.client.get(
                f"/documents/view/{self.document.id}",
                headers={"Authorization": f"Bearer {token}"},
            )

        self.assertEqual(response.status_code, 404)
        self.assertIn("upload it again", response.json()["detail"])

    def test_document_chat_falls_back_to_stored_text(self):
        token = self.client.post(
            "/auth/login",
            json={
                "email": self.user.email,
                "password": "Password123!",
            },
        ).json()["access_token"]

        with patch(
            "app.services.chat_service.search_document_chunks",
            side_effect=RuntimeError("Qdrant unavailable"),
        ), patch(
            "app.services.chat_service.ask_llm",
            return_value="The company performs annual access reviews.",
        ) as ask_llm:
            response = self.client.post(
                f"/chat/document/{self.document.id}",
                headers={"Authorization": f"Bearer {token}"},
                json={
                    "company_id": self.company.id,
                    "question": "How often are access reviews performed?",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["answer"],
            "The company performs annual access reviews.",
        )
        self.assertIn(
            "annual access reviews",
            ask_llm.call_args.kwargs["context"],
        )

    def test_company_chat_falls_back_to_stored_text(self):
        token = self.client.post(
            "/auth/login",
            json={
                "email": self.user.email,
                "password": "Password123!",
            },
        ).json()["access_token"]

        with patch(
            "app.services.chat_service.search_chunks",
            side_effect=RuntimeError("Qdrant unavailable"),
        ), patch(
            "app.services.chat_service.ask_llm",
            return_value="Production backups are encrypted.",
        ) as ask_llm:
            response = self.client.post(
                "/chat/ask",
                headers={"Authorization": f"Bearer {token}"},
                json={
                    "company_id": self.company.id,
                    "question": "Are backups encrypted?",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json()["answer"],
            "Production backups are encrypted.",
        )
        self.assertIn(
            "encrypts all production backups",
            ask_llm.call_args.kwargs["context"],
        )

    def test_owner_dashboard_insights_returns_real_data(self):
        token = self.client.post(
            "/auth/login",
            json={
                "email": self.user.email,
                "password": "Password123!",
            },
        ).json()["access_token"]

        response = self.client.get(
            "/owner/dashboard/insights",
            headers={"Authorization": f"Bearer {token}"},
        )

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["metrics"][0]["value"], "1")
        self.assertEqual(payload["companies"][0]["name"], "Acme Compliance")
        self.assertTrue(payload["recent_activity"])

    def test_company_creation_and_report_routes_work(self):
        token = self.client.post(
            "/auth/login",
            json={
                "email": self.user.email,
                "password": "Password123!",
            },
        ).json()["access_token"]

        create_response = self.client.post(
            "/companies",
            headers={"Authorization": f"Bearer {token}"},
            json={
                "name": "Beta Compliance",
                "industry": "Services",
                "country": "India",
                "company_size": "1-10",
            },
        )

        self.assertEqual(create_response.status_code, 200)
        created_company = create_response.json()
        self.assertEqual(created_company["name"], "Beta Compliance")

        report_health = self.client.get("/reports/health")
        self.assertEqual(report_health.status_code, 200)
        self.assertEqual(report_health.json()["status"], "healthy")

        with patch(
            "app.services.report_service.generate_executive_summary",
            return_value="Executive summary.",
        ):
            company_report = self.client.get(
                f"/reports/company/{self.company.id}",
                headers={"Authorization": f"Bearer {token}"},
            )

        self.assertEqual(company_report.status_code, 200)
        report_payload = company_report.json()
        self.assertEqual(report_payload["company"], "Acme Compliance")
        self.assertGreaterEqual(report_payload["overall_score"], 0)


if __name__ == "__main__":
    unittest.main()
