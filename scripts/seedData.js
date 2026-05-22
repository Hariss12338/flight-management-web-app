const { Client } = require('pg')
const { createClient } = require('@supabase/supabase-js')
const {
  ensureDatabaseEnv,
  getDatabaseConnectionString,
  getSupabaseUrl,
  getSupabaseServiceRoleKey,
} = require('./ensureDbEnv')

const ADMIN_EMAIL = 'admin@aerosuite.com'
const ADMIN_PASSWORD = 'Aerosuite@2026'
const ADMIN_FIRST_NAME = 'Aero'
const ADMIN_LAST_NAME = 'Suite'
const airlineId = '11111111-1111-1111-1111-111111111111'
const airportIds = {
  DXB: '22222222-2222-2222-2222-222222222222',
  LHR: '33333333-3333-3333-3333-333333333333',
  SIN: '44444444-4444-4444-4444-444444444444',
  JFK: '55555555-5555-5555-5555-555555555555',
}

const flights = [
  {
    id: '66666666-6666-6666-6666-666666666666',
    airline_id: airlineId,
    flight_number: 'SK101',
    origin: airportIds.DXB,
    destination: airportIds.LHR,
    departure_time: '2026-07-01T09:00:00Z',
    arrival_time: '2026-07-01T14:30:00Z',
    duration: 330,
    capacity: 80,
    price_economy: 299.00,
    price_business: 699.00,
    price_first: 1499.00
  },
  {
    id: '77777777-7777-7777-7777-777777777777',
    airline_id: airlineId,
    flight_number: 'SK102',
    origin: airportIds.LHR,
    destination: airportIds.DXB,
    departure_time: '2026-07-01T16:30:00Z',
    arrival_time: '2026-07-01T23:30:00Z',
    duration: 300,
    capacity: 80,
    price_economy: 299.00,
    price_business: 699.00,
    price_first: 1499.00
  },
  {
    id: '88888888-8888-8888-8888-888888888888',
    airline_id: airlineId,
    flight_number: 'SK205',
    origin: airportIds.LHR,
    destination: airportIds.JFK,
    departure_time: '2026-07-02T12:30:00Z',
    arrival_time: '2026-07-02T20:30:00Z',
    duration: 480,
    capacity: 80,
    price_economy: 399.00,
    price_business: 899.00,
    price_first: 1999.00
  },
  {
    id: '99999999-8888-8888-8888-999999999999',
    airline_id: airlineId,
    flight_number: 'SK206',
    origin: airportIds.JFK,
    destination: airportIds.LHR,
    departure_time: '2026-07-03T08:00:00Z',
    arrival_time: '2026-07-03T15:30:00Z',
    duration: 450,
    capacity: 80,
    price_economy: 399.00,
    price_business: 899.00,
    price_first: 1999.00
  },
  {
    id: 'aaaaaaaa-8888-8888-8888-aaaaaaaaaaaa',
    airline_id: airlineId,
    flight_number: 'SK303',
    origin: airportIds.SIN,
    destination: airportIds.DXB,
    departure_time: '2026-07-04T03:00:00Z',
    arrival_time: '2026-07-04T10:30:00Z',
    duration: 450,
    capacity: 80,
    price_economy: 279.00,
    price_business: 599.00,
    price_first: 1299.00
  },
  {
    id: 'bbbbbbbb-8888-8888-8888-bbbbbbbbbbbb',
    airline_id: airlineId,
    flight_number: 'SK304',
    origin: airportIds.DXB,
    destination: airportIds.SIN,
    departure_time: '2026-07-05T22:00:00Z',
    arrival_time: '2026-07-06T05:30:00Z',
    duration: 450,
    capacity: 80,
    price_economy: 279.00,
    price_business: 599.00,
    price_first: 1299.00
  },
  {
    id: 'cccccccc-8888-8888-8888-cccccccccccc',
    airline_id: airlineId,
    flight_number: 'SK401',
    origin: airportIds.SIN,
    destination: airportIds.JFK,
    departure_time: '2026-07-06T14:00:00Z',
    arrival_time: '2026-07-06T23:30:00Z',
    duration: 570,
    capacity: 80,
    price_economy: 499.00,
    price_business: 1199.00,
    price_first: 2499.00
  },
  {
    id: 'dddddddd-8888-8888-8888-dddddddddddd',
    airline_id: airlineId,
    flight_number: 'SK402',
    origin: airportIds.JFK,
    destination: airportIds.SIN,
    departure_time: '2026-07-07T23:30:00Z',
    arrival_time: '2026-07-08T09:00:00Z',
    duration: 570,
    capacity: 80,
    price_economy: 499.00,
    price_business: 1199.00,
    price_first: 2499.00
  }
]

const destinations = [
  {
    id: '99999999-9999-9999-9999-999999999999',
    name: 'Dubai',
    code: 'DXB',
    city: 'Dubai',
    country: 'United Arab Emirates',
    description: 'Luxury travel gateways and desert escapes.',
    image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c',
  },
  {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    name: 'London',
    code: 'LHR',
    city: 'London',
    country: 'United Kingdom',
    description: 'Historic hubs, refined lounges, and premium service.',
    image_url: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad',
  },
  {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    name: 'Singapore',
    code: 'SIN',
    city: 'Singapore',
    country: 'Singapore',
    description: 'Ionic skyline arrival points and first-class hospitality.',
    image_url: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd',
  },
  {
    id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    name: 'New York',
    code: 'JFK',
    city: 'New York',
    country: 'United States',
    description: 'Bustling metropolis, soaring skyscrapers, and world-class flight corridors.',
    image_url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9',
  }
]

async function getAuthUserIdByEmail(client, email) {
  const result = await client.query('select id from auth.users where email = $1 limit 1', [email])
  return result.rows?.[0]?.id || null
}

async function createAdminAuthUser() {
  const supabaseUrl = getSupabaseUrl()
  const supabaseServiceRoleKey = getSupabaseServiceRoleKey()

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.warn('SUPABASE_SERVICE_ROLE_KEY is not configured. Admin auth user will not be created automatically.')
    return null
  }

  const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey)
  const { data, error } = await adminClient.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: {
      first_name: ADMIN_FIRST_NAME,
      last_name: ADMIN_LAST_NAME,
    },
  })

  if (error) {
    if (error.message && error.message.includes('already exists')) {
      console.log('Admin auth account already exists.')
    } else {
      console.error('Unable to create admin auth user:', error)
      return null
    }
  }

  return data?.user?.id || null
}

async function upsertAdminProfile(client, authUserId) {
  await client.query(
    `
      insert into users (id, email, first_name, last_name, role)
      values ($1, $2, $3, $4, 'admin')
      on conflict (id) do update set
        email = excluded.email,
        first_name = excluded.first_name,
        last_name = excluded.last_name,
        role = 'admin'
    `,
    [authUserId, ADMIN_EMAIL, ADMIN_FIRST_NAME, ADMIN_LAST_NAME],
  )
}

async function seedSeats(client, flightId) {
  // First Class: rows 1-2, cols A-D (4 seats/row) = 8 seats
  // Business Class: rows 3-5, cols A-D (4 seats/row) = 12 seats
  // Economy Class: rows 6-15, cols A-F (6 seats/row) = 60 seats
  const inserts = []

  // First class
  for (let r = 1; r <= 2; r++) {
    for (const c of ['A', 'B', 'C', 'D']) {
      inserts.push([flightId, r, c, 'First', `${r}${c}`])
    }
  }

  // Business class
  for (let r = 3; r <= 5; r++) {
    for (const c of ['A', 'B', 'C', 'D']) {
      inserts.push([flightId, r, c, 'Business', `${r}${c}`])
    }
  }

  // Economy class
  for (let r = 6; r <= 15; r++) {
    for (const c of ['A', 'B', 'C', 'D', 'E', 'F']) {
      inserts.push([flightId, r, c, 'Economy', `${r}${c}`])
    }
  }

  for (const seat of inserts) {
    await client.query(
      `
        insert into seats (flight_id, row, col, class, seat_number)
        values ($1, $2, $3, $4, $5)
        on conflict (flight_id, seat_number) do nothing
      `,
      seat,
    )
  }
}

async function run() {
  ensureDatabaseEnv()
  const connectionString = getDatabaseConnectionString()
  if (!connectionString) {
    console.error('DATABASE_URL or SUPABASE_DB_URL must be configured correctly in .env.local before running seed scripts.')
    process.exit(1)
  }

  const client = new Client({ connectionString })

  try {
    await client.connect()
    console.log('Connected to database, seeding demo data...')

    await client.query(`
      insert into airlines (id, name, code, logo_url)
      values ($1, $2, $3, $4)
      on conflict (id) do nothing
    `, [airlineId, 'Skyward Airways', 'SK', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05'])

    await client.query(`
      insert into airports (id, iata, name, city, country, lat, lon)
      values
        ($1, 'DXB', 'Dubai International Airport', 'Dubai', 'United Arab Emirates', 25.2532, 55.3657),
        ($2, 'LHR', 'Heathrow Airport', 'London', 'United Kingdom', 51.4700, -0.4543),
        ($3, 'SIN', 'Changi Airport', 'Singapore', 'Singapore', 1.3644, 103.9915),
        ($4, 'JFK', 'John F. Kennedy International Airport', 'New York', 'United States', 40.6413, -73.7781)
      on conflict (id) do nothing
    `, [airportIds.DXB, airportIds.LHR, airportIds.SIN, airportIds.JFK])

    for (const destination of destinations) {
      await client.query(
        `
          insert into destinations (id, name, code, city, country, description, image_url)
          values ($1, $2, $3, $4, $5, $6, $7)
          on conflict (id) do nothing
        `,
        [destination.id, destination.name, destination.code, destination.city, destination.country, destination.description, destination.image_url],
      )
    }

    for (const flight of flights) {
      await client.query(`
        insert into flights (id, airline_id, flight_number, origin, destination, departure_time, arrival_time, duration, capacity, price_economy, price_business, price_first)
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        on conflict (id) do nothing
      `, [
        flight.id,
        flight.airline_id,
        flight.flight_number,
        flight.origin,
        flight.destination,
        flight.departure_time,
        flight.arrival_time,
        flight.duration,
        flight.capacity,
        flight.price_economy,
        flight.price_business,
        flight.price_first,
      ])

      await seedSeats(client, flight.id)
    }

    let adminUserId = await getAuthUserIdByEmail(client, ADMIN_EMAIL)
    if (!adminUserId) {
      adminUserId = await createAdminAuthUser()
    }

    if (adminUserId) {
      await upsertAdminProfile(client, adminUserId)
      console.log('Admin profile created or updated successfully.')
    } else {
      console.warn('Admin profile could not be created automatically because auth user was not available. Please set SUPABASE_SERVICE_ROLE_KEY in .env.local and run the seed script again, or create the auth user manually in Supabase.')
    }

    console.log('Demo data seeded successfully.')
  } catch (error) {
    console.error('Failed to seed demo data:', error)
    process.exit(1)
  } finally {
    await client.end()
  }
}

run()
