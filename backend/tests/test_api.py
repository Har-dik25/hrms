import os
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch
from uuid import uuid4

os.environ.update(SUPABASE_URL="https://test.supabase.co", SUPABASE_SERVICE_KEY="test-only")

from fastapi.testclient import TestClient
from app.main import app
from app.db import supabase
from app.auth import current_user, Principal

auth = {"Authorization": "Bearer test"}
employee = {"id": 7, "first_name": "Pat", "last_name": "Test", "email": "pat@example.org",
            "created_at": "2026-01-01T12:00:00Z", "status": "Active"}


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app, raise_server_exceptions=False)
        self.addCleanup(self.client.close)
        self.addCleanup(app.dependency_overrides.clear)
        self.table = self.enterContext(patch.object(supabase, "table"))
        self.query = self.table.return_value
        for method in ("select", "eq", "neq", "limit", "order", "insert", "update", "delete", "is_", "gte", "lte"):
            getattr(self.query, method).return_value = self.query
        self.query.not_ = self.query
        self.rows()

    def rows(self, *values):
        self.query.execute.return_value = SimpleNamespace(data=list(values))

    def login(self, admin=False):
        app.dependency_overrides[current_user] = lambda: Principal(admin, 7)

    def test_readiness_checks_schema_without_returning_records(self):
        self.rows(employee)
        self.assertEqual(self.client.get("/api/ready").json(), {"status": "ready"})
        self.table.assert_called_once_with("employees")
        self.query.select.assert_called_once_with("id,auth_user_id", head=True)
        self.query.execute.side_effect = RuntimeError("sensitive information")
        response = self.client.get("/api/ready")
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {"detail": "Database unavailable"})
        self.assertEqual(self.client.get("/health").status_code, 200)

    def test_protected(self):
        for path in ("employees/", "dashboard/stats", "recruitment/candidates", "attendance/7",
                     "leave/", "finance/expenses", "performance/goals", "payroll/", "assets/", "training/"):
            self.assertEqual(self.client.get("/api/" + path).status_code, 401, path)
        self.table.assert_not_called()

    def test_real_sdk_wrapper_ignores_user_editable_roles(self):
        self.rows(employee)
        user = SimpleNamespace(id=str(uuid4()), user_metadata={"role": "admin"}, app_metadata={})
        with patch.object(supabase.auth, "get_user", return_value=SimpleNamespace(user=user)):
            result = self.client.get("/api/session", headers=auth)
            self.assertEqual(result.json()["employee_id"], 7)
            self.assertFalse(result.json()["admin"])
            self.query.eq.assert_any_call("auth_user_id", user.id)
            self.rows()
            self.assertEqual(self.client.get("/api/session", headers=auth).status_code, 403)
            user.app_metadata["role"] = "admin"
            self.assertTrue(self.client.get("/api/session", headers=auth).json()["admin"])

    def test_profile_route_and_missing_profile(self):
        self.login()
        self.assertEqual(self.client.get("/api/employees/me").status_code, 404)
        self.rows(employee)
        self.assertEqual(self.client.get("/api/employees/me").json()["id"], 7)
        self.assertEqual(self.client.patch("/api/employees/me", json={"status": "Active"}).status_code, 422)

    def test_employee_isolation(self):
        self.login()
        for path in ("employees/3", "attendance/3", "leave/3", "payroll/?employee_id=3",
                     "recruitment/candidates", "finance/expenses?employee_id=3", "training/?employee_id=3"):
            self.assertEqual(self.client.get("/api/" + path).status_code, 403, path)
        self.assertEqual(self.client.delete("/api/employees/7").status_code, 403)
        self.table.assert_not_called()
        self.client.get("/api/assets/")
        self.query.eq.assert_called_with("assigned_to", 7)

    def test_attendance(self):
        self.login()
        self.assertEqual(self.client.post("/api/attendance/check-out?emp_id=7").status_code, 409)
        self.query.is_.assert_any_call("check_out", "null")
        self.assertEqual(self.client.post("/api/attendance/check-in", json={"emp_id": 7, "check_in":"bad"}).status_code, 422)
        self.rows({"emp_id": 7, "attendance_id": 1, "attendance_date": "2026-02-03"})
        self.assertEqual(self.client.post("/api/attendance/check-in", json={"emp_id": 7}).status_code, 200)
        self.assertIn("check_in", self.query.insert.call_args.args[0])

    def test_leave_validation_and_review(self):
        self.login()
        values = {"emp_id": 7, "leave_type_id": 2, "from_date": "2026-01-10", "to_date": "2026-01-08"}
        self.assertEqual(self.client.post("/api/leave/apply", json=values).status_code, 422)
        values["to_date"] = "2026-01-11"
        self.assertEqual(self.client.post("/api/leave/apply", json={**values, "status": "Approved"}).status_code, 422)
        self.assertEqual(self.client.put("/api/leave/2/status", json={"status": "Approved"}).status_code, 403)
        self.login(admin=True)
        self.assertEqual(self.client.put("/api/leave/2/status", json={"status": "Approved"}).status_code, 409)
        self.query.eq.assert_any_call("status", "Pending")

    def test_reject_negative_claim(self):
        self.login()
        values = {"employee_id": 7, "category": "Travel", "amount": -1, "claim_date": "2026-01-10"}
        self.assertEqual(self.client.post("/api/finance/expenses", json=values).status_code, 422)

    def test_failures_do_not_leak(self):
        self.login()
        self.query.execute.side_effect = RuntimeError("sensitive information")
        response = self.client.get("/api/employees/")
        self.assertEqual(response.status_code, 500)
        self.assertNotIn("sensitive", response.text)

    def test_payroll(self):
        self.login()
        path = "/api/payroll/generate-report?employee_id="
        self.assertEqual(self.client.post(path + "2").status_code, 403)
        self.rows({"employee_id": 7, "month": "=unsafe", "net_pay": 4500})
        response = self.client.post(path + "7")
        self.assertIn("'=unsafe", response.text)
        self.assertIn("4500", response.text)
        self.query.neq.assert_called_with("status", "Draft")
        self.query.eq.assert_called_with("employee_id", 7)

    def test_proofs(self):
        self.login()
        path = "/api/payroll/submit-proofs?employee_id=7"
        files = {"file": ("untrusted.pdf", b"invalid", "application/pdf")}
        self.assertEqual(self.client.post(path, files=files).status_code, 415)
        files["file"] = ("untrusted.pdf", b"%PDF-1.5", "application/pdf")
        with patch("app.routers.payroll.supabase", MagicMock()) as db:
            response = self.client.post(path, files=files)
            self.assertEqual(response.status_code, 201)
            self.assertNotIn("untrusted", response.text)
            db.storage.from_.assert_called_once_with("payroll-proofs")

    def test_candidate_uuid(self):
        self.login(admin=True)
        key = str(uuid4())
        self.assertEqual(self.client.delete("/api/recruitment/candidates/" + key).status_code, 404)
        self.query.eq.assert_called_with("id", key)

    def test_routing(self):
        self.assertEqual(self.client.get("/health").status_code, 200)
        self.assertEqual(self.client.get("/api/nonexistent").status_code, 404)
        from app.main import dist
        if (dist / "index.html").exists():
            self.assertIn('id="root"', self.client.get("/dashboard").text)
