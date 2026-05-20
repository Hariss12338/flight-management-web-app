const fs = require('fs')
const path = require('path')
const { Client } = require('pg')
const { ensureDatabaseEnv, getDatabaseConnectionString } = require('./ensureDbEnv')

ensureDatabaseEnv()
const connectionString = getDatabaseConnectionString()
if (!connectionString) {
  console.error('DATABASE_URL or SUPABASE_DB_URL must be configured correctly in .env.local before running migrations.')
  process.exit(1)
}

async function run() {
  const sqlPath = path.resolve(process.cwd(), 'supabase', 'migrations', '001_create_schema.sql')
  const sql = fs.readFileSync(sqlPath, 'utf8')
  const client = new Client({ connectionString })

  try {
    await client.connect()
    console.log('Connected to database, applying schema...')
    await client.query(sql)
    console.log('Migration applied successfully.')
  } catch (error) {
    console.error('Failed to apply migration:', error)
    process.exit(1)
  } finally {
    await client.end()
  }
}

run()
