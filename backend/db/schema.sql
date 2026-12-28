-- Run in the Supabase SQL editor after a backup. No drops or demo employees.
begin;
set local lock_timeout = '5s';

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

create table if not exists public.attendance (
  attendance_id serial primary key, emp_id integer not null references public.employees(id),
  attendance_date date not null, check_in timestamptz, check_out timestamptz,
  status text, created_at timestamptz default now(), unique(emp_id,attendance_date)
);
create table if not exists public.leave_types (
  leave_type_id serial primary key, name text not null, description text
);
alter table public.leave_types add column if not exists description text;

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
alter table public.leave_requests
  add column if not exists reason text,
  add column if not exists created_at timestamptz default now();

-- Keep unmatched historical leave records, but enforce the employee link on new writes.
do $$
declare t regclass;
begin
  foreach t in array array['public.leave_requests'::regclass,'public.leave_balances'::regclass] loop
    if not exists (select from pg_constraint c join pg_attribute a
                   on a.attrelid=c.conrelid and c.conkey=array[a.attnum]
                   where c.conrelid=t and c.contype='f' and a.attname='emp_id'
                     and c.confrelid='public.employees'::regclass) then
      execute format('alter table %s add foreign key (emp_id) references public.employees(id) not valid',t);
    end if;
  end loop;
end $$;

-- Never reuse IDs belonging to imported rows, including orphaned leave balances.
do $$
declare seq regclass; highest bigint; t text; col text;
begin
  for t,col in select * from (values ('employees','id'), ('attendance','attendance_id'),
      ('leave_requests','request_id'), ('leave_balances','balance_id'), ('leave_types','leave_type_id')) s loop
    seq := pg_get_serial_sequence('public.' || t,col);
    execute format('select max(%I) from public.%I',col,t) into highest;
    if t='employees' then
      highest := greatest(highest, (select max(emp_id) from public.leave_balances),
                          (select max(emp_id) from public.leave_requests), (select max(emp_id) from public.attendance));
    end if;
    if seq is not null and highest is not null and coalesce(pg_sequence_last_value(seq),0) < highest then
      perform setval(seq,highest);
    end if;
  end loop;
end $$;

insert into public.leave_types(name)
select label from (values ('Annual Leave'),('Sick Leave'),('Casual Leave'),('Maternity Leave')) as types(label)
where not exists (select from public.leave_types where name=label);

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
alter table public.assets
  add column if not exists purchase_date date,
  add column if not exists category text not null default 'Other',
  add column if not exists serial_number text unique,
  add column if not exists status text default 'Available',
  add column if not exists assigned_to integer references public.employees(id),
  add column if not exists assigned_date date,
  add column if not exists created_at timestamptz default now();

-- Preserve asset_id and its allocation history. Import the current assignment only once.
do $$
declare seq regclass; highest bigint;
begin
  if not exists (select from information_schema.columns where table_schema='public'
                 and table_name='assets' and column_name='id') then
    alter table public.assets add column id bigint generated always as (asset_id) stored unique;
    seq := pg_get_serial_sequence('public.assets','asset_id');
    highest := (select max(asset_id) from public.assets);
    if seq is not null and highest is not null and coalesce(pg_sequence_last_value(seq),0) < highest then
      perform setval(seq,highest);
    end if;
    if to_regclass('public.asset_allocations') is not null then
      update public.assets a set assigned_to=x.emp_id, assigned_date=x.allocated_at::date, status='Assigned'
      from (select distinct on (asset_id) asset_id,emp_id,allocated_at from public.asset_allocations
            order by asset_id,allocated_at desc nulls last,allocation_id desc) x
      join public.employees e on e.id=x.emp_id
      where a.asset_id=x.asset_id and a.assigned_to is null;
    end if;
  end if;
end $$;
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
  for t in select pg_get_serial_sequence(format('public.%I',table_name),column_name)
           from information_schema.columns where table_schema='public'
           and table_name in ('employees','attendance','leave_types','leave_requests','leave_balances','assets')
           and (column_default like 'nextval(%' or is_identity='YES') loop
    if t is not null then
      execute format('grant usage on sequence %s to service_role',t);
    end if;
  end loop;
end $$;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('payroll-proofs','payroll-proofs',false,5242880,array['application/pdf'])
on conflict(id) do update set public=false, file_size_limit=5242880, allowed_mime_types=array['application/pdf'];

commit;
