-- Supabase migration: initial schema for flight management
-- Tables: users, airlines, airports, destinations, flights, seats, bookings, passengers, reschedules

create extension if not exists pgcrypto;

create table if not exists users (
  id uuid primary key,
  email text not null unique,
  first_name text,
  last_name text,
  role text not null default 'customer',
  created_at timestamptz not null default now()
);

create table if not exists airlines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null,
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists airports (
  id uuid primary key default gen_random_uuid(),
  iata char(3) not null,
  name text not null,
  city text,
  country text,
  lat double precision,
  lon double precision,
  created_at timestamptz not null default now()
);

create table if not exists destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null,
  city text,
  country text,
  description text,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists flights (
  id uuid primary key default gen_random_uuid(),
  airline_id uuid references airlines(id) on delete cascade,
  flight_number text not null,
  origin uuid references airports(id),
  destination uuid references airports(id),
  departure_time timestamptz not null,
  arrival_time timestamptz not null,
  duration int,
  capacity int default 150,
  created_at timestamptz not null default now()
);

create table if not exists seats (
  id uuid primary key default gen_random_uuid(),
  flight_id uuid references flights(id) on delete cascade,
  row smallint not null,
  col text not null,
  class text not null,
  seat_number text not null,
  is_reserved boolean default false,
  reserved_by uuid,
  created_at timestamptz not null default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  flight_id uuid references flights(id),
  pnr text unique,
  status text not null default 'confirmed',
  total_amount numeric(10,2) default 0,
  created_at timestamptz not null default now()
);

create table if not exists passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  full_name text not null,
  passport_number text,
  nationality text,
  date_of_birth date,
  gender text,
  created_at timestamptz not null default now()
);

create table if not exists reschedules (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  old_flight_id uuid,
  new_flight_id uuid,
  fee numeric(10,2) default 0,
  created_at timestamptz not null default now()
);
