-- Look Beyond GMP — Supabase Schema & Row Level Security (RLS)
-- Rule: Visitors can READ only. Only the signed-in admin account can INSERT / UPDATE / DELETE.

create table if not exists public.ipos (
    name text primary key,
    open_date date not null,
    close_date date not null,
    points jsonb not null default '{}'::jsonb,
    total integer,
    red_flag text not null default '',
    inputs jsonb not null default '{}'::jsonb,
    calc jsonb not null default '{}'::jsonb,
    updated_at timestamptz not null default now(),
    constraint valid_dates check (close_date >= open_date),
    constraint valid_total check (total is null or (total >= 0 and total <= 100))
);

create table if not exists public.approved_ipos (
    name text primary key,
    approval_date text not null,
    created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.ipos enable row level security;
alter table public.approved_ipos enable row level security;

-- Explicit table grants (required when "Grant API access to new tables automatically" is off)
grant select on public.ipos, public.approved_ipos to anon, authenticated;
grant insert, update, delete on public.ipos, public.approved_ipos to authenticated;

-- Public read-only access
drop policy if exists "Public read ipos" on public.ipos;
create policy "Public read ipos"
    on public.ipos for select
    to anon, authenticated
    using (true);

drop policy if exists "Public read approved_ipos" on public.approved_ipos;
create policy "Public read approved_ipos"
    on public.approved_ipos for select
    to anon, authenticated
    using (true);

-- Admin-only write access (authenticated users only; disable public signups in Supabase Auth!)
drop policy if exists "Admin insert ipos" on public.ipos;
create policy "Admin insert ipos"
    on public.ipos for insert
    to authenticated
    with check (true);

drop policy if exists "Admin update ipos" on public.ipos;
create policy "Admin update ipos"
    on public.ipos for update
    to authenticated
    using (true)
    with check (true);

drop policy if exists "Admin delete ipos" on public.ipos;
create policy "Admin delete ipos"
    on public.ipos for delete
    to authenticated
    using (true);

drop policy if exists "Admin insert approved_ipos" on public.approved_ipos;
create policy "Admin insert approved_ipos"
    on public.approved_ipos for insert
    to authenticated
    with check (true);

drop policy if exists "Admin update approved_ipos" on public.approved_ipos;
create policy "Admin update approved_ipos"
    on public.approved_ipos for update
    to authenticated
    using (true)
    with check (true);

drop policy if exists "Admin delete approved_ipos" on public.approved_ipos;
create policy "Admin delete approved_ipos"
    on public.approved_ipos for delete
    to authenticated
    using (true);
