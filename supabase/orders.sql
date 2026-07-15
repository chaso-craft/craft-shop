-- Supabase Dashboard > SQL Editor で実行してください。
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_name text not null,
  email text not null,
  postal_code text not null,
  address text not null,
  phone text not null,
  payment_method text not null check (payment_method in ('bank', 'online')),
  note text not null default '',
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  subtotal integer not null check (subtotal >= 0),
  shipping integer not null check (shipping >= 0),
  total integer not null check (total = subtotal + shipping),
  status text not null default 'new'
    check (status in ('new', 'processing', 'shipped', 'completed', 'cancelled'))
);

-- ordersテーブルが先に作成済みの場合は、不足カラムだけを追加します。
alter table public.orders add column if not exists created_at timestamptz default now();
alter table public.orders add column if not exists updated_at timestamptz default now();
alter table public.orders add column if not exists customer_name text;
alter table public.orders add column if not exists email text;
alter table public.orders add column if not exists postal_code text;
alter table public.orders add column if not exists address text;
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists payment_method text;
alter table public.orders add column if not exists note text default '';
alter table public.orders add column if not exists items jsonb;
alter table public.orders add column if not exists subtotal integer;
alter table public.orders add column if not exists shipping integer;
alter table public.orders add column if not exists total integer;
alter table public.orders add column if not exists status text default 'new';

create index if not exists orders_created_at_idx
  on public.orders (created_at desc);

create or replace function public.set_orders_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_orders_updated_at();

alter table public.orders enable row level security;

create table if not exists public.order_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.order_admins enable row level security;
revoke all on table public.order_admins from anon, authenticated;

create or replace function public.is_order_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.order_admins
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_order_admin() from public, anon;
grant execute on function public.is_order_admin() to authenticated;

drop policy if exists "Anyone can create orders" on public.orders;
create policy "Anyone can create orders"
on public.orders
for insert
to anon
with check (status = 'new');

drop policy if exists "Authenticated admins can read orders" on public.orders;
create policy "Authenticated admins can read orders"
on public.orders
for select
to authenticated
using ((select public.is_order_admin()));

drop policy if exists "Authenticated admins can update orders" on public.orders;
create policy "Authenticated admins can update orders"
on public.orders
for update
to authenticated
using ((select public.is_order_admin()))
with check ((select public.is_order_admin()));

drop policy if exists "Authenticated admins can delete orders" on public.orders;
create policy "Authenticated admins can delete orders"
on public.orders
for delete
to authenticated
using ((select public.is_order_admin()));

revoke all on table public.orders from anon, authenticated;
grant insert on table public.orders to anon;
grant select, update, delete on table public.orders to authenticated;

alter table public.orders replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end
$$;
