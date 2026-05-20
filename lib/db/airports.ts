import { supabase } from '../supabaseClient'

export interface Airport {
  id: string
  iata: string
  name: string
  city: string | null
  country: string | null
  lat: number | null
  lon: number | null
}

export async function fetchAirports(): Promise<Airport[]> {
  const { data, error } = await supabase
    .from('airports')
    .select('*')
    .order('city', { ascending: true })

  if (error) {
    console.error('Error fetching airports:', error)
    return []
  }

  return data || []
}

export async function fetchAirportById(id: string): Promise<Airport | null> {
  const { data, error } = await supabase
    .from('airports')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching airport:', error)
    return null
  }

  return data
}

export async function fetchAirportsByIata(iata: string[]): Promise<Airport[]> {
  const { data, error } = await supabase
    .from('airports')
    .select('*')
    .in('iata', iata)

  if (error) {
    console.error('Error fetching airports by IATA:', error)
    return []
  }

  return data || []
}

export async function searchAirports(query: string): Promise<Airport[]> {
  const { data, error } = await supabase
    .from('airports')
    .select('*')
    .or(`iata.ilike.%${query}%,name.ilike.%${query}%,city.ilike.%${query}%`)
    .limit(10)

  if (error) {
    console.error('Error searching airports:', error)
    return []
  }

  return data || []
}

export async function createAirport(airport: Omit<Airport, 'id'>) {
  const { data, error } = await supabase
    .from('airports')
    .insert([airport])
    .select()
    .single()

  if (error) {
    console.error('Error creating airport:', error)
    return null
  }

  return data
}
