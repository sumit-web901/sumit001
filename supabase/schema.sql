-- Prava Farms PostgreSQL Schema (Supabase)
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  mobile text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  tagline text,
  sort_order int not null default 0
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category_id uuid references public.categories(id) on delete set null,
  short_description text not null,
  description text not null,
  ingredients text not null,
  storage_instructions text not null,
  images text[] not null default '{}',
  is_bestseller boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  weight_label text not null,
  mrp_paise int not null check (mrp_paise > 0),
  price_paise int not null check (price_paise > 0 and price_paise <= mrp_paise),
  stock int not null default 0 check (stock >= 0),
  unique (product_id, weight_label)
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percentage', 'fixed')),
  discount_value int not null check (discount_value > 0),
  min_order_paise int not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_mobile text not null,
  shipping_address jsonb not null,
  subtotal_paise int not null,
  discount_paise int not null default 0,
  coupon_code text,
  coupon_discount_paise int not null default 0,
  shipping_paise int not null default 0,
  total_paise int not null,
  payment_method text not null,
  payment_status text not null default 'pending',
  razorpay_order_id text unique,
  razorpay_payment_id text,
  razorpay_signature text,
  order_status text not null default 'Order Placed',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  weight_label text not null,
  quantity int not null check (quantity > 0),
  unit_price_paise int not null,
  unit_mrp_paise int not null
);

create or replace function public.decrement_variant_stock(p_variant_id uuid, p_qty int)
returns void language plpgsql security definer as $$
begin
  update public.product_variants set stock = stock - p_qty where id = p_variant_id and stock >= p_qty;
  if not found then raise exception 'Insufficient stock'; end if;
end;
$$;
