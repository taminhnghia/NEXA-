-- ============================================================================
-- NEXA LIFE — Migration 003: Complete RLS Coverage & Cost Price (COGS) Isolation
-- Hardens tables introduced in Migration 001 without altering historical SQL.
-- Ensures public/customer clients can NEVER read cost_vnd, payment_events,
-- feature_flags, supplier terms, or other users' referrals/orders.
-- ============================================================================

-- 1. Enable RLS deny-by-default on remaining tables from Migration 001
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.skus enable row level security;
alter table public.payment_events enable row level security;
alter table public.referral_edges enable row level security;
alter table public.feature_flags enable row level security;

-- 2. Strictly hide cost_vnd (COGS) from anon & authenticated roles
revoke select on public.skus from anon, authenticated;
grant select (
  id,
  product_id,
  sku_code,
  label,
  price_vnd,
  unit_type,
  unit_quantity,
  stock_qty,
  reserved_qty
) on public.skus to anon, authenticated;

-- 3. Safe public SKU view (zero cost_vnd exposure)
create or replace view public.public_skus
with (security_invoker = true) as
select
  s.id,
  s.product_id,
  s.sku_code,
  s.label,
  s.price_vnd,
  s.unit_type,
  s.unit_quantity,
  greatest(0, s.stock_qty - s.reserved_qty) as available_qty
from public.skus s
join public.products p on p.id = s.product_id
where p.is_active = true;

grant select on public.public_skus to anon, authenticated;

-- 4. Explicit read policies (deny-by-default for everything else)
drop policy if exists "public_select_categories" on public.categories;
create policy "public_select_categories" on public.categories
  for select using (true);

drop policy if exists "public_select_brands" on public.brands;
create policy "public_select_brands" on public.brands
  for select using (true);

drop policy if exists "public_select_active_products" on public.products;
create policy "public_select_active_products" on public.products
  for select using (is_active = true);

drop policy if exists "public_select_active_skus" on public.skus;
create policy "public_select_active_skus" on public.skus
  for select using (
    exists (
      select 1 from public.products p
      where p.id = skus.product_id and p.is_active = true
    )
  );

drop policy if exists "users_select_own_referral_edges" on public.referral_edges;
create policy "users_select_own_referral_edges" on public.referral_edges
  for select using (auth.uid() = child_user_id or auth.uid() = parent_user_id);

-- 5. Lock sensitive operational/financial tables to service_role only
revoke all on public.suppliers from anon, authenticated;
revoke all on public.payment_events from anon, authenticated;
revoke all on public.feature_flags from anon, authenticated;
revoke all on public.audit_events from anon, authenticated;
revoke all on public.token_lab_ledger from anon, authenticated;
revoke all on public.fund_ledger from anon, authenticated;

-- 6. Prevent clients from self-assigning privileged roles or altering orders
revoke insert, update, delete on public.user_roles from anon, authenticated;
revoke insert, update, delete on public.orders from anon, authenticated;
revoke insert, update, delete on public.point_ledger from anon, authenticated;
