import { supabase } from '../supabaseClient'
import { Airline } from './airlines'
import { Airport } from './airports'

export interface Flight {
  id: string
  airline_id: string
  flight_number: string
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  duration: number | null
  capacity: number
  created_at: string
  price_economy?: number
  price_business?: number
  price_first?: number
  airline?: Airline
  originAirport?: Airport
  destinationAirport?: Airport
  availableSeats?: number
}

export interface FlightSearchParams {
  origin: string
  destination: string
  departureDate: string
  returnDate?: string | null
  tripType: 'oneway' | 'round' | 'multi'
  passengers: number
}

export async function searchFlights(params: FlightSearchParams): Promise<Flight[]> {
  try {
    // Parse date to get the start and end of day
    const departDate = new Date(params.departureDate)
    const dayStart = departDate.toISOString().split('T')[0] + 'T00:00:00'
    const dayEnd = departDate.toISOString().split('T')[0] + 'T23:59:59'

    let query = supabase
      .from('flights')
      .select(`
        *,
        airline:airlines(*),
        originAirport:airports!flights_origin_fkey(*),
        destinationAirport:airports!flights_destination_fkey(*)
      `)
      .eq('origin', params.origin)
      .eq('destination', params.destination)
      .gte('departure_time', dayStart)
      .lte('departure_time', dayEnd)
      .order('departure_time', { ascending: true })

    const { data, error } = await query

    if (error) {
      console.error('Error searching flights:', error)
      return []
    }

    return data || []
  } catch (err) {
    console.error('Error in searchFlights:', err)
    return []
  }
}

export async function fetchFlightById(id: string): Promise<Flight | null> {
  const { data, error } = await supabase
    .from('flights')
    .select(`
      *,
      airline:airlines(*),
      originAirport:airports!flights_origin_fkey(*),
      destinationAirport:airports!flights_destination_fkey(*)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching flight:', error)
    return null
  }

  return data
}

export async function fetchAllFlights(): Promise<Flight[]> {
  const { data, error } = await supabase
    .from('flights')
    .select(`
      *,
      airline:airlines(*),
      originAirport:airports!flights_origin_fkey(*),
      destinationAirport:airports!flights_destination_fkey(*)
    `)
    .gte('departure_time', new Date().toISOString())
    .order('departure_time', { ascending: true })
    .limit(50)

  if (error) {
    console.error('Error fetching flights:', error)
    return []
  }

  return data || []
}

export async function createFlight(flight: Omit<Flight, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('flights')
    .insert([flight])
    .select()
    .single()

  if (error) {
    console.error('Error creating flight:', error)
    return null
  }

  return data
}

export async function getAvailableSeatsCount(flightId: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('seats')
      .select('id', { count: 'exact' })
      .eq('flight_id', flightId)
      .eq('is_reserved', false)

    if (error) {
      console.error('Error getting available seats:', error)
      return 0
    }

    return data?.length || 0
  } catch (err) {
    console.error('Error in getAvailableSeatsCount:', err)
    return 0
  }
}

export async function fetchAllFlightsAdmin(): Promise<Flight[]> {
  const { data, error } = await supabase
    .from('flights')
    .select(`
      *,
      airline:airlines(*),
      originAirport:airports!flights_origin_fkey(*),
      destinationAirport:airports!flights_destination_fkey(*)
    `)
    .order('departure_time', { ascending: true })

  if (error) {
    console.error('Error fetching admin flights:', error)
    return []
  }

  return data || []
}

export async function updateFlight(flightId: string, flight: Partial<Omit<Flight, 'id' | 'created_at'>>): Promise<Flight | null> {
  const { data, error } = await supabase
    .from('flights')
    .update(flight)
    .eq('id', flightId)
    .select(`
      *,
      airline:airlines(*),
      originAirport:airports!flights_origin_fkey(*),
      destinationAirport:airports!flights_destination_fkey(*)
    `)
    .single()

  if (error) {
    console.error('Error updating flight:', error)
    return null
  }

  return data
}

export async function deleteFlight(flightId: string): Promise<boolean> {
  const { error } = await supabase
    .from('flights')
    .delete()
    .eq('id', flightId)

  if (error) {
    console.error('Error deleting flight:', error)
    return false
  }

  return true
}
