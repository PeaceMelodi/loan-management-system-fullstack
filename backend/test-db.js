const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

async function testConnection() {
  try {
    console.log('🔌 Testing database connection...')
    
    const client = await pool.connect()
    console.log('✅ Connected to PostgreSQL successfully!')
    
    const result = await client.query('SELECT NOW() as current_time')
    console.log('📅 Database server time:', result.rows[0].current_time)
    
    client.release()
    console.log('🎉 Connection test passed!')
    process.exit(0)
  } catch (err) {
    console.error('❌ Connection failed:', err.message)
    process.exit(1)
  }
}

testConnection()