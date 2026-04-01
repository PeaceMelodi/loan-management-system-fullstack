const express = require('express')
const cors = require('cors')
require('dotenv').config()

// Import the database connection
const pool = require('./db')

const app = express()

app.use(cors())
app.use(express.json())

// Store pool in app for other files to use
app.set('db', pool)

// Routes
app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/loans', require('./routes/loanRoutes'))

app.get('/', (req, res) => {
  res.send('Loan Management System API is running')
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})