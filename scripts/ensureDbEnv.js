const fs = require('fs')
const path = require('path')
const dotenv = require('dotenv')

const ENV_PATH = path.resolve(process.cwd(), '.env.local')
const EXAMPLE_PATH = path.resolve(process.cwd(), '.env.local.example')

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {}
  return dotenv.parse(fs.readFileSync(filePath, 'utf-8'))
}

function isPlaceholder(value) {
  if (!value) return true
  const normalized = value.trim().toLowerCase()
  return (
    normalized === '' ||
    normalized.includes('your_') ||
    normalized.includes('replace') ||
    normalized.startsWith('postgres://username') ||
    normalized.startsWith('postgres://password') ||
    normalized.startsWith('https://your-') ||
    normalized.startsWith('https://example')
  )
}

function deriveDatabaseUrlFromSupabaseUrl(supabaseUrl) {
  try {
    const url = new URL(supabaseUrl.trim())
    const hostname = url.hostname
    if (!hostname.endsWith('.supabase.co')) return null
    const projectRef = hostname.replace('.supabase.co', '')
    return `postgres://postgres:postgres@db.${projectRef}.supabase.co:5432/postgres`
  } catch {
    return null
  }
}

function normalizeEnvValue(value) {
  if (typeof value !== 'string') return ''
  return value.trim()
}

function writeEnv(filePath, values) {
  const lines = []
  for (const [key, value] of Object.entries(values)) {
    lines.push(`${key}=${value || ''}`)
  }
  fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf-8')
}

function ensureDatabaseEnv() {
  const env = parseEnvFile(ENV_PATH)
  const example = parseEnvFile(EXAMPLE_PATH)

  let changed = false

  const nexUrl = normalizeEnvValue(env.NEXT_PUBLIC_SUPABASE_URL)
  const dbUrl = normalizeEnvValue(env.DATABASE_URL)
  const supabaseDbUrl = normalizeEnvValue(env.SUPABASE_DB_URL)
  const serviceRoleKey = normalizeEnvValue(env.SUPABASE_SERVICE_ROLE_KEY)

  if (!nexUrl && example.NEXT_PUBLIC_SUPABASE_URL) {
    env.NEXT_PUBLIC_SUPABASE_URL = normalizeEnvValue(example.NEXT_PUBLIC_SUPABASE_URL)
    changed = true
  }

  if (!env.NEXT_PUBLIC_SUPABASE_ANON_KEY && example.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY = normalizeEnvValue(example.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    changed = true
  }

  if (!serviceRoleKey && example.SUPABASE_SERVICE_ROLE_KEY) {
    env.SUPABASE_SERVICE_ROLE_KEY = normalizeEnvValue(example.SUPABASE_SERVICE_ROLE_KEY)
    changed = true
  }

  if ((!dbUrl || isPlaceholder(dbUrl)) && supabaseDbUrl && !isPlaceholder(supabaseDbUrl)) {
    env.DATABASE_URL = supabaseDbUrl
    changed = true
  }

  if ((!dbUrl || isPlaceholder(dbUrl)) && nexUrl && !isPlaceholder(nexUrl)) {
    const derived = deriveDatabaseUrlFromSupabaseUrl(nexUrl)
    if (derived) {
      env.DATABASE_URL = derived
      changed = true
    }
  }

  if ((!supabaseDbUrl || isPlaceholder(supabaseDbUrl)) && dbUrl && !isPlaceholder(dbUrl)) {
    env.SUPABASE_DB_URL = dbUrl
    changed = true
  }

  if (changed) {
    writeEnv(ENV_PATH, {
      NEXT_PUBLIC_SUPABASE_URL: normalizeEnvValue(env.NEXT_PUBLIC_SUPABASE_URL),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: normalizeEnvValue(env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
      SUPABASE_SERVICE_ROLE_KEY: normalizeEnvValue(env.SUPABASE_SERVICE_ROLE_KEY),
      DATABASE_URL: normalizeEnvValue(env.DATABASE_URL),
      SUPABASE_DB_URL: normalizeEnvValue(env.SUPABASE_DB_URL),
    })
    console.log(`Updated ${path.basename(ENV_PATH)} with derived database configuration.`)
  }

  return {
    NEXT_PUBLIC_SUPABASE_URL: normalizeEnvValue(env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: normalizeEnvValue(env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    SUPABASE_SERVICE_ROLE_KEY: normalizeEnvValue(env.SUPABASE_SERVICE_ROLE_KEY),
    DATABASE_URL: normalizeEnvValue(env.DATABASE_URL),
    SUPABASE_DB_URL: normalizeEnvValue(env.SUPABASE_DB_URL),
  }
}

function getDatabaseConnectionString() {
  const env = ensureDatabaseEnv()
  if (env.DATABASE_URL && !isPlaceholder(env.DATABASE_URL)) return env.DATABASE_URL
  if (env.SUPABASE_DB_URL && !isPlaceholder(env.SUPABASE_DB_URL)) return env.SUPABASE_DB_URL
  return null
}

function getSupabaseUrl() {
  const env = ensureDatabaseEnv()
  return env.NEXT_PUBLIC_SUPABASE_URL || ''
}

function getSupabaseServiceRoleKey() {
  const env = ensureDatabaseEnv()
  return env.SUPABASE_SERVICE_ROLE_KEY || ''
}

module.exports = {
  ensureDatabaseEnv,
  getDatabaseConnectionString,
  getSupabaseUrl,
  getSupabaseServiceRoleKey,
  isPlaceholder,
}
