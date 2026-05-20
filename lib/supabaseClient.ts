import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
const hasValidEnv = Boolean(
  url &&
  key &&
  !url.includes('your_') &&
  key.startsWith('sb_publishable_') &&
  !key.includes('your_')
)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let supabase: any

if (!hasValidEnv) {
  // Minimal mock Supabase client to prevent build-time prerender errors when envs are not configured.
  const mockResult = { data: null, error: null }
  const mockQuery = {
    select() {
      return mockQuery
    },
    insert() {
      return mockQuery
    },
    update() {
      return mockQuery
    },
    upsert() {
      return mockQuery
    },
    delete() {
      return mockQuery
    },
    eq() {
      return mockQuery
    },
    gte() {
      return mockQuery
    },
    lte() {
      return mockQuery
    },
    order() {
      return mockQuery
    },
    limit() {
      return mockQuery
    },
    match() {
      return mockQuery
    },
    single: async () => mockResult,
    maybeSingle: async () => mockResult,
  }

  const mockTable = () => mockQuery

  supabase = {
    from: mockTable,
    auth: {
      signUp: async () => ({ data: { user: null }, error: null }),
      signInWithPassword: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({ error: null }),
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: (_cb: any) => ({ data: { subscription: { unsubscribe: () => {} } } }),
    },
    rpc: async () => ({ data: null, error: null }),
  }
} else {
  supabase = createClient(url, key, {
    auth: { persistSession: true },
  })
}

export { supabase }
