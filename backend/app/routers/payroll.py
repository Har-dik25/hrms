import csv
from io import StringIO
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Response, UploadFile

from app.auth import User
from app.common import scoped
from app.db import supabase
from app.models.payroll import PayrollResponse

router = APIRouter(prefix="/payroll", tags=["Payroll"])


@router.get("/", response_model=list[PayrollResponse])
def payroll(user: User, employee_id: int | None = None):
    query = scoped("payroll", user, employee_id)
    if not user.admin:
        query = query.neq("status", "Draft")
    return query.order("created_at", desc=True).execute().data


@router.post("/generate-report")
def report(user: User, employee_id: int):
    rows = payroll(user, employee_id)
    if not rows:
        raise HTTPException(404, "No payslips available")
    output = StringIO()
    writer = csv.writer(output)
    fields = ["employee_id", "month", "basic_salary", "allowances", "deductions",
              "net_pay", "status", "payment_date"]
    writer.writerow(fields)
    for row in rows:
        values = []
        for field in fields:
            value = row.get(field)
            if isinstance(value, str) and value.lstrip().startswith(("=", "+", "-", "@")):
                value = "'" + value
            values.append(value)
        writer.writerow(values)
    return Response(output.getvalue(), media_type="text/csv",
                    headers={"Content-Disposition": f"attachment; filename=payroll-{employee_id}.csv",
                             "Cache-Control": "no-store"})


@router.post("/submit-proofs", status_code=201)
def submit(user: User, employee_id: int, file: UploadFile):
    user.scope(employee_id)
    limit = 5 * 1024 * 1024
    data = file.file.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(413, "Maximum file size is 5 MB")
    if file.content_type != "application/pdf" or not data.startswith(b"%PDF-"):
        raise HTTPException(415, "Select a PDF file")
    name = f"{employee_id}/{uuid4()}.pdf"
    supabase.storage.from_("payroll-proofs").upload(name, data, {"content-type": "application/pdf"})
    return {"receipt": name}
