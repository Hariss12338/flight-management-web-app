-- Supabase migration: complete production-grade schema for flight management
-- Tables: users, airlines, airports, destinations, flights, bookings, seats, passengers, reschedules

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  first_name text,
  last_name text,
  role text NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Airlines Table
CREATE TABLE IF NOT EXISTS airlines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  logo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Airports Table
CREATE TABLE IF NOT EXISTS airports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  iata char(3) NOT NULL UNIQUE,
  name text NOT NULL,
  city text,
  country text,
  lat double precision,
  lon double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Destinations Table
CREATE TABLE IF NOT EXISTS destinations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  city text,
  country text,
  description text,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Flights Table
CREATE TABLE IF NOT EXISTS flights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  airline_id uuid REFERENCES airlines(id) ON DELETE CASCADE,
  flight_number text NOT NULL,
  origin uuid REFERENCES airports(id),
  destination uuid REFERENCES airports(id),
  departure_time timestamptz NOT NULL,
  arrival_time timestamptz NOT NULL,
  duration int,
  capacity int DEFAULT 150,
  price_economy numeric(10,2) DEFAULT 199.00,
  price_business numeric(10,2) DEFAULT 499.00,
  price_first numeric(10,2) DEFAULT 999.00,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  flight_id uuid REFERENCES flights(id) ON DELETE SET NULL,
  pnr text UNIQUE,
  status text NOT NULL DEFAULT 'confirmed' CONSTRAINT chk_booking_status CHECK (status IN ('confirmed', 'pending', 'cancelled')),
  total_amount numeric(10,2) DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Seats Table
CREATE TABLE IF NOT EXISTS seats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flight_id uuid REFERENCES flights(id) ON DELETE CASCADE,
  row smallint NOT NULL,
  col text NOT NULL,
  class text NOT NULL CONSTRAINT chk_seat_class CHECK (class IN ('Economy', 'Business', 'First')),
  seat_number text NOT NULL,
  is_reserved boolean DEFAULT false,
  reserved_by uuid REFERENCES users(id) ON DELETE SET NULL,
  booking_id uuid REFERENCES bookings(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_flight_seat UNIQUE (flight_id, seat_number)
);

-- 8. Passengers Table
CREATE TABLE IF NOT EXISTS passengers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  passport_number text,
  nationality text,
  date_of_birth date,
  gender text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Reschedules Table
CREATE TABLE IF NOT EXISTS reschedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE,
  old_flight_id uuid REFERENCES flights(id) ON DELETE SET NULL,
  new_flight_id uuid REFERENCES flights(id) ON DELETE SET NULL,
  fee numeric(10,2) DEFAULT 50.00,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ======================================================
-- INDEXES & PERFORMANCE OPTIMIZATION
-- ======================================================
CREATE INDEX IF NOT EXISTS idx_flights_departure ON flights(departure_time);
CREATE INDEX IF NOT EXISTS idx_flights_route ON flights(origin, destination);
CREATE INDEX IF NOT EXISTS idx_seats_flight ON seats(flight_id);
CREATE INDEX IF NOT EXISTS idx_seats_booking ON seats(booking_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_pnr ON bookings(pnr);
CREATE INDEX IF NOT EXISTS idx_passengers_booking ON passengers(booking_id);

-- ======================================================
-- DATABASE TRIGGERS & PROCEDURES
-- ======================================================

-- A. Auto-Generated PNR Trigger
CREATE OR REPLACE FUNCTION generate_pnr() RETURNS trigger AS $$
DECLARE
  chars text := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result text := '';
  i integer;
BEGIN
  IF NEW.pnr IS NULL OR NEW.pnr = '' THEN
    LOOP
      result := '';
      FOR i IN 1..6 LOOP
        result := result || substr(chars, floor(random() * 36)::integer + 1, 1);
      END LOOP;
      IF NOT EXISTS (SELECT 1 FROM bookings WHERE pnr = result) THEN
        NEW.pnr := result;
        EXIT;
      END IF;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_generate_pnr
BEFORE INSERT ON bookings
FOR EACH ROW
EXECUTE FUNCTION generate_pnr();

-- B. 2-Hour Cancellation Buffer Trigger
CREATE OR REPLACE FUNCTION check_cancellation_buffer() RETURNS trigger AS $$
DECLARE
  v_departure_time timestamptz;
BEGIN
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    SELECT departure_time INTO v_departure_time
    FROM flights
    WHERE id = OLD.flight_id;

    IF v_departure_time - now() < interval '2 hours' THEN
      RAISE EXCEPTION 'Cancellation is not allowed within 2 hours of departure.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_check_cancellation_buffer
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION check_cancellation_buffer();

-- C. Atomic Seat Release Trigger
CREATE OR REPLACE FUNCTION release_seats_on_cancellation() RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'cancelled' AND OLD.status != 'cancelled' THEN
    UPDATE seats
    SET is_reserved = false,
        reserved_by = null,
        booking_id = null
    WHERE booking_id = OLD.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trigger_release_seats_on_cancellation
AFTER UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION release_seats_on_cancellation();

-- ======================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ======================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE passengers ENABLE ROW LEVEL SECURITY;
ALTER TABLE reschedules ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Bookings policies
CREATE POLICY "Users can view their own bookings" ON bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own bookings" ON bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookings" ON bookings
  FOR UPDATE USING (auth.uid() = user_id);

-- Passengers policies
CREATE POLICY "Users can view their own passenger details" ON passengers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = passengers.booking_id AND bookings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own passenger details" ON passengers
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = passengers.booking_id AND bookings.user_id = auth.uid()
    )
  );

-- Reschedules policies
CREATE POLICY "Users can view their own reschedules" ON reschedules
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = reschedules.booking_id AND bookings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own reschedules" ON reschedules
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM bookings 
      WHERE bookings.id = reschedules.booking_id AND bookings.user_id = auth.uid()
    )
  );

-- ======================================================
-- CONCURRENCY-SAFE SEAT RESERVATION RPC
-- ======================================================
CREATE OR REPLACE FUNCTION reserve_flight_seats(
  p_flight_id uuid,
  p_seat_numbers text[],
  p_user_id uuid,
  p_passengers jsonb,
  p_total_amount numeric
) RETURNS jsonb AS $$
DECLARE
  v_booking_id uuid;
  v_pnr text;
  v_passenger_record jsonb;
  v_seat_num text;
  v_seats_occupied_count integer;
BEGIN
  -- 1. Lock rows FOR UPDATE to prevent race conditions
  PERFORM id FROM seats 
  WHERE flight_id = p_flight_id 
    AND seat_number = ANY(p_seat_numbers)
  FOR UPDATE;

  -- 2. Check if any requested seats are already reserved
  SELECT count(*) INTO v_seats_occupied_count
  FROM seats
  WHERE flight_id = p_flight_id
    AND seat_number = ANY(p_seat_numbers)
    AND is_reserved = true;

  IF v_seats_occupied_count > 0 THEN
    RAISE EXCEPTION 'One or more of the selected seats are already reserved.';
  END IF;

  -- 3. Create the booking (unique PNR trigger auto-runs)
  INSERT INTO bookings (user_id, flight_id, status, total_amount)
  VALUES (p_user_id, p_flight_id, 'confirmed', p_total_amount)
  RETURNING id, pnr INTO v_booking_id, v_pnr;

  -- 4. Insert passengers
  FOR v_passenger_record IN SELECT * FROM jsonb_array_elements(p_passengers) LOOP
    INSERT INTO passengers (booking_id, full_name, passport_number, nationality, date_of_birth, gender)
    VALUES (
      v_booking_id,
      v_passenger_record->>'full_name',
      v_passenger_record->>'passport_number',
      v_passenger_record->>'nationality',
      (v_passenger_record->>'date_of_birth')::date,
      v_passenger_record->>'gender'
    );
  END LOOP;

  -- 5. Mark the seats as reserved
  UPDATE seats
  SET is_reserved = true,
      reserved_by = p_user_id,
      booking_id = v_booking_id
  WHERE flight_id = p_flight_id
    AND seat_number = ANY(p_seat_numbers);

  -- 6. Return success object
  RETURN jsonb_build_object(
    'success', true,
    'booking_id', v_booking_id,
    'pnr', v_pnr
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
