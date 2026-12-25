-- Run in the Supabase SQL editor after a backup. No drops or demo employees.
begin;

do $$
begin
  if exists (select from information_schema.columns where table_schema='public'
             and table_name='employees' and column_name='employee_id')
     and not exists (select from information_schema.columns where table_schema='public'
                     and table_name='employees' and column_name='id') then
    alter table public.employees rename column employee_id to id;
  end if;
  if exists (select from information_schema.columns where table_schema='public'
             and ((table_name='employees' and column_name='id')
               or (table_name in ('expenses','payroll','goals','employee_training') and column_name='employee_id')
               or (table_name='assets' and column_name='assigned_to')
               or (table_name in ('attendance','leave_requests','leave_balances') and column_name='emp_id'))
             and data_type not in ('integer','bigint')) then
    raise exception 'Existing employee keys need a reviewed ID mapping before migration';
  end if;
end $$;

create table if not exists public.employees (
  id serial primary key, first_name text not null, last_name text not null,
  email text unique not null, designation text, department text, joining_date date,
  status text default 'Active', created_at timestamptz default now()
);
alter table public.employees add column if not exists phone text;
alter table public.employees add column if not exists auth_user_id uuid references auth.users(id) on delete set null;
create unique index if not exists employees_auth_idx on public.employees(auth_user_id);

-- Earlier seeds inserted ID 1 without advancing the serial sequence.
do $$
declare seq regclass := pg_get_serial_sequence('public.employees','id');
declare highest bigint := (select max(id) from public.employees);
begin
  if seq is not null and highest is not null and coalesce(pg_sequence_last_value(seq),0) < highest then
    perform setval(seq,highest);
  end if;
end $$;

create table if not exists public.attendance (
  attendance_id serial primary key, emp_id integer not null references public.employees(id),
  attendance_date date not null, check_in timestamptz, check_out timestamptz,
  status text, created_at timestamptz default now(), unique(emp_id,attendance_date)
);
create table if not exists public.leave_types (
  leave_type_id serial primary key, name text not null, description text
);
insert into public.leave_types(name)
select label from (values ('Annual Leave'),('Sick Leave'),('Casual Leave'),('Maternity Leave')) as types(label)
where not exists (select from public.leave_types where name=label);

create table if not exists public.leave_balances (
  balance_id serial primary key, emp_id integer not null references public.employees(id),
  leave_type_id integer not null references public.leave_types(leave_type_id),
  balance integer default 0, unique(emp_id,leave_type_id)
);
create table if not exists public.leave_requests (
  request_id serial primary key, emp_id integer not null references public.employees(id),
  leave_type_id integer not null references public.leave_types(leave_type_id),
  from_date date not null, to_date date not null check(to_date >= from_date),
  reason text, status text default 'Pending', created_at timestamptz default now()
);
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(), full_name text not null, email text unique not null,
  role text not null, status text default 'Applied', rating integer default 0, resume_url text,
  created_at timestamptz default now()
);
create table if not exists public.payroll (
  id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id),
  month text not null, basic_salary numeric not null, net_pay numeric not null,
  status text default 'Draft', created_at timestamptz default now()
);
alter table public.payroll add column if not exists allowances numeric not null default 0;
alter table public.payroll add column if not exists deductions numeric not null default 0;
alter table public.payroll add column if not exists payment_date date;
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id),
  category text not null, description text, amount numeric not null check(amount>0), receipt_url text,
  status text default 'Pending', claim_date date default current_date, created_at timestamptz default now()
);
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id),
  title text not null, description text, status text default 'Not Started',
  progress_percent integer default 0 check(progress_percent between 0 and 100),
  due_date date, created_at timestamptz default now()
);
alter table public.goals add column if not exists priority text;
create table if not exists public.assets (
  id uuid primary key default gen_random_uuid(), name text not null, category text not null,
  serial_number text unique, status text default 'Available', assigned_to integer references public.employees(id),
  assigned_date date, created_at timestamptz default now()
);
alter table public.assets add column if not exists purchase_date date;
create table if not exists public.training_courses (
  id uuid primary key default gen_random_uuid(), title text not null, description text,
  duration_hours numeric, thumbnail_url text, created_at timestamptz default now()
);
create table if not exists public.employee_training (
  id uuid primary key default gen_random_uuid(), employee_id integer not null references public.employees(id),
  course_id uuid not null references public.training_courses(id), status text default 'Not Started',
  progress_percent integer default 0 check(progress_percent between 0 and 100),
  assigned_date date default current_date, completion_date date
);

-- Only FastAPI may query these tables. Do not grant browser roles direct access.
do $$
declare t text;
begin
  foreach t in array array['employees','attendance','leave_types','leave_requests','leave_balances',
      'candidates','payroll','expenses','goals','assets','training_courses','employee_training'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select,insert,update,delete on public.%I to service_role', t);
  end loop;
end $$;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('payroll-proofs','payroll-proofs',false,5242880,array['application/pdf'])
on conflict(id) do update set public=false, file_size_limit=5242880, allowed_mime_types=array['application/pdf'];

commit;
