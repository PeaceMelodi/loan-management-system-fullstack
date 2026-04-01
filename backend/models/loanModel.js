const db = require('../db')

exports.getByUserId = async (userId) => {
  const result = await db.query(
    `SELECT l.*, 
            u.name as borrower_name
     FROM loans l
     JOIN users u ON l.user_id = u.id
     WHERE l.user_id = $1
     ORDER BY l.created_at DESC`,
    [userId]
  )
  return result.rows
}


exports.getAllLoans = async () => {
  const result = await db.query(
    `SELECT l.*, 
            u.name as borrower_name,
            u.email as borrower_email
     FROM loans l
     JOIN users u ON l.user_id = u.id
     ORDER BY l.created_at DESC`
  )
  return result.rows
}


exports.getById = async (id) => {
  const result = await db.query(
    `SELECT l.*, 
            u.name as borrower_name,
            u.email as borrower_email
     FROM loans l
     JOIN users u ON l.user_id = u.id
     WHERE l.id = $1`,
    [id]
  )
  return result.rows[0]
}


exports.create = async (userId, amount, interestRate, termMonths, purpose) => {
  const result = await db.query(
    `INSERT INTO loans (user_id, amount, interest_rate, term_months, purpose, status)
     VALUES ($1, $2, $3, $4, $5, 'pending')
     RETURNING *`,
    [userId, amount, interestRate, termMonths, purpose]
  )
  return result.rows[0]
}


exports.updateStatus = async (loanId, status, approvedBy = null) => {
  // If status is 'approved', set approved_at timestamp
  let query = `UPDATE loans SET status = $1`
  const params = [status]
  
  if (status === 'approved' && approvedBy) {
    query += `, approved_by = $2, approved_at = NOW()`
    params.push(approvedBy)
  }
  
  if (status === 'disbursed') {
    query += `, disbursed_at = NOW()`
  }
  
  if (status === 'repaid') {
    query += `, repaid_at = NOW()`
  }
  
  query += ` WHERE id = $${params.length + 1} RETURNING *`
  params.push(loanId)
  
  const result = await db.query(query, params)
  return result.rows[0]
}


exports.getByStatus = async (status) => {
  const result = await db.query(
    `SELECT l.*, 
            u.name as borrower_name,
            u.email as borrower_email
     FROM loans l
     JOIN users u ON l.user_id = u.id
     WHERE l.status = $1
     ORDER BY l.created_at DESC`,
    [status]
  )
  return result.rows
}

exports.getStats = async () => {
  const result = await db.query(
    `SELECT 
       COUNT(*) as total_loans,
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_count,
       SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved_count,
       SUM(CASE WHEN status = 'disbursed' THEN 1 ELSE 0 END) as disbursed_count,
       SUM(CASE WHEN status = 'repaid' THEN 1 ELSE 0 END) as repaid_count,
       COALESCE(SUM(amount), 0) as total_amount,
       COALESCE(AVG(amount), 0) as avg_loan_amount
     FROM loans`
  )
  return result.rows[0]
}