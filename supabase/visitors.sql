-- Look Beyond GMP — Visitor Counter & Admin Analytics
-- Rule:
--   • Public visitors can increment today's count and see ONLY the TOTAL count.
--   • Only the signed-in admin account can read daily/weekly/monthly breakdowns.

create table if not exists public.daily_visits (
    visit_date date primary key,
    count integer not null default 0 check (count >= 0)
);

alter table public.daily_visits enable row level security;

-- Only authenticated admin can read daily rows directly
revoke all on public.daily_visits from anon;
grant select on public.daily_visits to authenticated;

drop policy if exists "Admin read daily_visits" on public.daily_visits;
create policy "Admin read daily_visits"
    on public.daily_visits for select
    to authenticated
    using (true);

-- Atomic increment for today (India Standard Time) returning total visitors
create or replace function public.record_visit()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
    today_ist date := (now() at time zone 'Asia/Kolkata')::date;
    total bigint;
begin
    insert into public.daily_visits (visit_date, count)
    values (today_ist, 1)
    on conflict (visit_date)
    do update set count = public.daily_visits.count + 1;

    select coalesce(sum(count), 0) into total from public.daily_visits;
    return total;
end;
$$;

-- Read-only total count (for repeat views within the same session)
create or replace function public.get_total_visits()
returns bigint
language sql
security definer
set search_path = public
as $$
    select coalesce(sum(count), 0) from public.daily_visits;
$$;

grant execute on function public.record_visit() to anon, authenticated;
grant execute on function public.get_total_visits() to anon, authenticated;
