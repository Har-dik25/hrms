from fastapi import APIRouter, HTTPException

from app.auth import Admin, User
from app.common import changes, first, scoped
from app.db import supabase
from app.models.employees import EmployeeCreate, EmployeeResponse, EmployeeUpdate, ProfileUpdate

router = APIRouter(prefix="/employees", tags=["Employees"])


@router.get("/", response_model=list[EmployeeResponse])
def employees(user: User):
    return scoped("employees", user, column="id").order("first_name").execute().data


@router.post("/", response_model=EmployeeResponse, status_code=201)
def create(employee: EmployeeCreate, user: Admin):
    return first(supabase.table("employees").insert(employee.model_dump(mode="json")).execute())


def own_id(user):
    if user.employee_id is None:
        raise HTTPException(404, "No employee profile linked")
    return user.employee_id


@router.get("/me", response_model=EmployeeResponse)
def profile(user: User):
    return get_employee(own_id(user), user)


@router.patch("/me", response_model=EmployeeResponse)
def update_profile(profile: ProfileUpdate, user: User):
    return first(supabase.table("employees").update(changes(profile)).eq("id", own_id(user)).execute())


@router.get("/{emp_id}", response_model=EmployeeResponse)
def get_employee(emp_id: int, user: User):
    return first(scoped("employees", user, emp_id, "id").limit(1).execute())


@router.put("/{emp_id}", response_model=EmployeeResponse)
def update(emp_id: int, employee: EmployeeUpdate, user: Admin):
    return first(supabase.table("employees").update(changes(employee)).eq("id", emp_id).execute())


@router.delete("/{emp_id}", status_code=204)
def remove(emp_id: int, user: Admin):
    first(supabase.table("employees").delete().eq("id", emp_id).execute())
