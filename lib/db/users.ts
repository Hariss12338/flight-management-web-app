import { supabase } from '../supabaseClient'

export interface UserProfile {
  id: string
  email: string
  first_name?: string | null
  last_name?: string | null
  role: string
  created_at: string
}

export async function createUserProfile(
  id: string,
  email: string,
  firstName?: string,
  lastName?: string,
) {
  const { data, error } = await supabase
    .from('users')
    .upsert(
      {
        id,
        email,
        first_name: firstName || null,
        last_name: lastName || null,
      },
      { onConflict: 'id' },
    )
    .select()
    .single()

  if (error) {
    console.error('Error creating user profile:', error)
    return null
  }

  return data as UserProfile
}

export async function fetchUserProfile(id: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching user profile:', error)
    return null
  }

  return data as UserProfile
}

export async function fetchAllUsers(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching users:', error)
    return []
  }

  return data || []
}

export async function updateUserRole(id: string, role: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('users')
    .update({ role })
    .eq('id', id)
    .select('*')
    .single()

  if (error) {
    console.error('Error updating user role:', error)
    return null
  }

  return data as UserProfile
}

export async function deleteUserProfile(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', id)

  if (error) {
    console.error('Error deleting user profile:', error)
    return false
  }

  return true
}
