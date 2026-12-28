-- Only for the original HRMS database. Review the table list before applying to a shared project.
-- Run alongside schema.sql after restoring a legacy snapshot. No row data is changed.
begin;
set local lock_timeout = '5s';
do $$
declare t text;
begin
  foreach t in array array[
    'applications','asset_allocations','assets','attendance','attendance_logs','bonuses',
    'branches','candidates','certifications','companies','departments','designations',
    'employee_addresses','employee_bank_details','employee_contacts','employee_documents',
    'employee_personal_details','employee_salary_structure','employee_status_history',
    'employees','employment_types','enrollments','expenses','feedback','goals','holidays',
    'interviews','job_openings','leave_approvals','leave_balances','leave_requests','leave_types',
    'offers','payroll','payroll_cycles','payroll_details','payroll_runs','payslips',
    'performance_cycles','permissions','ratings','reimbursements','reviews','role_permissions',
    'salary_components','shifts','system_roles','tax_declarations','tax_deductions',
    'training_programs','user_accounts','work_locations'
  ] loop
    if to_regclass(format('public.%I',t)) is not null then
      execute format('alter table public.%I enable row level security',t);
      execute format('revoke all on public.%I from public, anon, authenticated',t);
    end if;
  end loop;
end $$;
commit;
