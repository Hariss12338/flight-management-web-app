import { supabase } from '../supabaseClient'

export interface Passenger {
  id: string
  booking_id: string
  full_name: string
  passport_number: string | null
  nationality: string | null
  date_of_birth: string | null
  gender: string | null
}

export interface Booking {
  id: string
  user_id: string | null
  flight_id: string
  pnr: string
  status: 'confirmed' | 'pending' | 'cancelled'
  total_amount: number
  created_at: string
  passengers?: Passenger[]
  flight?: any
  user?: {
    id: string
    email: string
    first_name?: string | null
    last_name?: string | null
    role?: string | null
  }
}

export async function createBooking(
  flightId: string,
  userId: string | null,
  totalAmount: number,
  passengers: Omit<Passenger, 'id' | 'booking_id'>[]
): Promise<Booking | null> {
  try {
    // Generate PNR (Booking Reference)
    const pnr = 'AES' + Math.random().toString(36).substring(2, 9).toUpperCase()

    // Create booking
    const { data: bookingData, error: bookingError } = await supabase
      .from('bookings')
      .insert([
        {
          user_id: userId,
          flight_id: flightId,
          pnr,
          status: 'confirmed',
          total_amount: totalAmount,
        },
      ])
      .select()
      .single()

    if (bookingError) {
      console.error('Error creating booking:', bookingError)
      return null
    }

    // Add passengers
    const passengersWithBookingId = passengers.map(p => ({
      ...p,
      booking_id: bookingData.id,
    }))

    const { error: passengerError } = await supabase
      .from('passengers')
      .insert(passengersWithBookingId)

    if (passengerError) {
      console.error('Error adding passengers:', passengerError)
    }

    return bookingData
  } catch (err) {
    console.error('Error in createBooking:', err)
    return null
  }
}

export async function fetchUserBookings(userId: string): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      passengers(*),
      flight:flights(
        *,
        airline:airlines(*),
        originAirport:airports!flights_origin_fkey(*),
        destinationAirport:airports!flights_destination_fkey(*)
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching user bookings:', error)
    return []
  }

  return data || []
}

export async function fetchAllBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      passengers(*),
      user:users(id, email, first_name, last_name, role),
      flight:flights(
        *,
        airline:airlines(*),
        originAirport:airports!flights_origin_fkey(*),
        destinationAirport:airports!flights_destination_fkey(*)
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching bookings:', error)
    return []
  }

  return data || []
}

export async function fetchBookingByPnr(pnr: string): Promise<Booking | null> {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      passengers(*),
      flight:flights(
        *,
        airline:airlines(*),
        originAirport:airports!flights_origin_fkey(*),
        destinationAirport:airports!flights_destination_fkey(*)
      )
    `)
    .eq('pnr', pnr)
    .single()

  if (error) {
    console.error('Error fetching booking by PNR:', error)
    return null
  }

  return data
}

export async function updateBookingStatus(bookingId: string, status: string): Promise<boolean> {
  const { error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId)

  if (error) {
    console.error('Error updating booking status:', error)
    return false
  }

  return true
}

export async function cancelBooking(bookingId: string): Promise<boolean> {
  return updateBookingStatus(bookingId, 'cancelled')
}
