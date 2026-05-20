import { supabase } from '../supabaseClient'

export interface Airline {
  id: string
  name: string
  code: string
  logo_url: string | null
  created_at: string
}

export async function fetchAirlines(): Promise<Airline[]> {
  const { data, error } = await supabase
    .from('airlines')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching airlines:', error)
    return []
  }

  return data || []
}

export async function fetchAirlineById(id: string): Promise<Airline | null> {
  const { data, error } = await supabase
    .from('airlines')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching airline:', error)
    return null
  }

  return data
}

export async function createAirline(airline: Omit<Airline, 'id' | 'created_at'>) {
  const { data, error } = await supabase
    .from('airlines')
    .insert([airline])
    .select()
    .single()

  if (error) {
    console.error('Error creating airline:', error)
    return null
  }

  return data
}
