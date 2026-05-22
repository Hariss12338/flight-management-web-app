const { ensureDatabaseEnv, getDatabaseConnectionString } = require('./ensureDbEnv')
try {
  ensureDatabaseEnv()
  const connStr = getDatabaseConnectionString()
  console.log('Derived Database Connection String:', connStr ? 'PRESENT' : 'MISSING')
  if (connStr) {
    console.log('Connection String starts with:', connStr.substring(0, 20) + '...')
  }
} catch (err) {
  console.error('Error testing DB config:', err)
}
