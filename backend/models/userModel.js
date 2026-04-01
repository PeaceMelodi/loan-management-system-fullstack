const db = require('../db')

exports.findByEmail = async (email) => {
  
  const result = await db.query(
    'SELECT * FROM users WHERE email = $1',
    [email]
  )
  
  return result.rows[0]
}

exports.findById = async (id) => {
  const result = await db.query(
    'SELECT id, email, name, role, created_at FROM users WHERE id = $1',
    [id]
  )
  return result.rows[0]
}

exports.create = async (name, email, hashedPassword) => {
  const result = await db.query(
    `INSERT INTO users (name, email, password) 
     VALUES ($1, $2, $3) 
     RETURNING id, name, email, role, created_at`,
    [name, email, hashedPassword]
  )

   return result.rows[0]
}